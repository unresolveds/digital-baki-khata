import { Contact, Transaction, ShopSettings, DashboardStats } from '../src/types';
import { sendWhatsAppNotification, WhatsAppSendResult } from './whatsapp';
import { query, withTransaction, ensureReady } from './pg';
import { NotFoundError } from './errors';

function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapContact(row: any): Contact {
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    phone: row.phone,
    address: row.address || '',
    note: row.note || '',
    currentBalance: Number(row.current_balance) || 0,
    createdAt: toIso(row.created_at),
    updatedAt: row.updated_at ? toIso(row.updated_at) : undefined,
  };
}

function mapTransaction(row: any): Transaction {
  return {
    _id: row.id,
    id: row.id,
    contactId: row.contact_id,
    contactName: row.contact_name || '',
    contactPhone: row.contact_phone || '',
    type: row.type,
    flow: row.flow,
    amount: Number(row.amount) || 0,
    description: row.description || '',
    imageUrl: row.image_url || '',
    date: toIso(row.date),
    createdAt: toIso(row.created_at),
    whatsAppStatus: row.whatsapp_status || undefined,
    whatsAppMessage: row.whatsapp_message || undefined,
  };
}

function mapSettings(row: any): ShopSettings {
  return {
    shopName: row.shop_name,
    ownerName: row.owner_name,
    phone: row.phone,
    address: row.address,
    twilioConfigured: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
    twilioWhatsAppNumber: row.twilio_whatsapp_number,
  };
}

function newId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
}

export const db = {
  async getContacts(): Promise<Contact[]> {
    await ensureReady();
    const rows = await query('SELECT * FROM contacts ORDER BY created_at DESC');
    return rows.map(mapContact);
  },

  async getContactById(id: string): Promise<Contact | undefined> {
    await ensureReady();
    const rows = await query('SELECT * FROM contacts WHERE id = $1', [id]);
    return rows[0] ? mapContact(rows[0]) : undefined;
  },

  async createContact(input: { name: string; phone: string; address?: string; note?: string; initialBalance?: number }): Promise<Contact> {
    await ensureReady();
    const id = newId('c');
    const rows = await query(
      `INSERT INTO contacts (id, name, phone, address, note, current_balance, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, now())
       RETURNING *`,
      [id, input.name.trim(), input.phone.trim(), input.address?.trim() || '', input.note?.trim() || '', Number(input.initialBalance) || 0]
    );
    return mapContact(rows[0]);
  },

  async updateContact(id: string, updates: Partial<Contact>): Promise<Contact | undefined> {
    await ensureReady();

    // Build the SET clause from only the fields that were actually passed,
    // so a partial update doesn't clobber unrelated columns with undefined.
    // currentBalance is deliberately NOT settable here: createTransaction
    // and deleteTransaction are the only places that may change it, always
    // as an atomic delta paired with the transaction row that justifies it.
    // Allowing a direct overwrite here would let the balance silently
    // desync from the actual transaction history with no audit trail.
    const columns: Record<string, string> = {
      name: 'name',
      phone: 'phone',
      address: 'address',
      note: 'note',
    };
    const sets: string[] = [];
    const values: any[] = [];
    for (const [key, column] of Object.entries(columns)) {
      if (key in updates) {
        values.push((updates as any)[key]);
        sets.push(`${column} = $${values.length}`);
      }
    }
    sets.push('updated_at = now()');

    values.push(id);
    const rows = await query(
      `UPDATE contacts SET ${sets.join(', ')} WHERE id = $${values.length} RETURNING *`,
      values
    );
    return rows[0] ? mapContact(rows[0]) : undefined;
  },

  async deleteContact(id: string): Promise<boolean> {
    await ensureReady();
    // ON DELETE CASCADE on transactions.contact_id removes that
    // customer's ledger history in the same statement.
    const rows = await query('DELETE FROM contacts WHERE id = $1 RETURNING id', [id]);
    return rows.length > 0;
  },

  async getTransactions(filter?: { contactId?: string; type?: string; flow?: string; search?: string }): Promise<Transaction[]> {
    await ensureReady();

    const conditions: string[] = [];
    const values: any[] = [];

    if (filter?.contactId) {
      values.push(filter.contactId);
      conditions.push(`contact_id = $${values.length}`);
    }
    if (filter?.type && filter.type !== 'all') {
      values.push(filter.type);
      conditions.push(`type = $${values.length}`);
    }
    if (filter?.flow && filter.flow !== 'all') {
      values.push(filter.flow);
      conditions.push(`flow = $${values.length}`);
    }
    if (filter?.search) {
      // Escape ILIKE's own wildcard characters so a literal '%' or '_' in
      // the search text (e.g. a discount like "৫০% ছাড়") matches only that
      // literal substring, same as the old JS .includes()-based search did,
      // instead of being interpreted as a wildcard and over-matching.
      const escaped = filter.search.replace(/[\\%_]/g, '\\$&');
      values.push(`%${escaped}%`);
      const p = `$${values.length}`;
      conditions.push(`(description ILIKE ${p} OR contact_name ILIKE ${p} OR contact_phone ILIKE ${p})`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(`SELECT * FROM transactions ${where} ORDER BY date DESC`, values);
    return rows.map(mapTransaction);
  },

  /**
   * Exact implementation of the specification from Page 1 & Page 2 of the user prompt PDF:
   * 1. Create and save transaction
   * 2. Dynamically calculate & update contact balance:
   *    If flow is 'in' (Paici), balance increases. If 'out' (Dici), balance decreases.
   * 3. Trigger asynchronous WhatsApp Notification if it's a Credit (Baki) transaction.
   *
   * The balance update and transaction insert run inside one SQL
   * transaction, and the balance is adjusted as `current_balance =
   * current_balance + $delta` at the database rather than read-modify-write
   * in JS — this keeps concurrent entries for the same customer from
   * racing and losing an update.
   */
  async createTransaction(formData: {
    contactId: string;
    type: 'cash' | 'credit';
    flow: 'in' | 'out';
    amount: number;
    description?: string;
    imageUrl?: string;
    date?: string;
  }): Promise<{
    success: boolean;
    transaction: Transaction;
    updatedContact?: Contact;
    whatsAppResult?: WhatsAppSendResult;
  }> {
    await ensureReady();
    const { contactId, type, flow, amount, description = '', imageUrl = '', date } = formData;
    const numAmount = Number(amount) || 0;
    const balanceModifier = flow === 'in' ? numAmount : -numAmount;
    const txId = newId('t');
    const transactionDate = date ? new Date(date).toISOString() : new Date().toISOString();

    const { transactionRow, contactRow } = await withTransaction(async (client) => {
      const contactRes = await client.query(
        `UPDATE contacts SET current_balance = current_balance + $1, updated_at = now()
         WHERE id = $2
         RETURNING *`,
        [balanceModifier, contactId]
      );
      const contactRow = contactRes.rows[0];
      if (!contactRow) {
        // A distinguishable error type so the route handler can respond
        // 404 for this entirely foreseeable case (stale id, typo, contact
        // deleted by another session) instead of falling through to a
        // generic 500 — and this also avoids the INSERT below failing on
        // the transactions.contact_id foreign key with a raw constraint error.
        throw new NotFoundError(`Contact not found: ${contactId}`);
      }

      const txRes = await client.query(
        `INSERT INTO transactions
           (id, contact_id, contact_name, contact_phone, type, flow, amount, description, image_url, date, created_at, whatsapp_status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, now(), 'pending')
         RETURNING *`,
        [txId, contactId, contactRow.name, contactRow.phone, type, flow, numAmount, description.trim(), imageUrl.trim(), transactionDate]
      );
      return { transactionRow: txRes.rows[0], contactRow };
    });

    const transaction = mapTransaction(transactionRow);
    const updatedContact = mapContact(contactRow);

    // 3. Trigger Asynchronous WhatsApp Notification if it's a Credit (Baki) transaction
    let whatsAppResult: WhatsAppSendResult | undefined;
    let whatsAppStatus: Transaction['whatsAppStatus'] = 'skipped';
    let whatsAppMessage: string | undefined;

    if (type === 'credit' && updatedContact) {
      const msgStatus = flow === 'out'
        ? `আপনার খাতায় ৳${numAmount} টাকা বাকি (Baki) এন্ট্রি করা হয়েছে।`
        : `আপনার বাকি হিসাব থেকে ৳${numAmount} টাকা পরিশোধ করা হয়েছে।`;

      // Same reasoning as the trailing status-update below: the balance/
      // transaction commit already succeeded, so a failure fetching the
      // shop name for the notification text shouldn't fail the request —
      // fall back to the generic name instead.
      let shopName = 'আপনার মুদি দোকান';
      try {
        const settingsRows = await query<{ shop_name: string }>('SELECT shop_name FROM settings WHERE id = $1', ['default']);
        shopName = settingsRows[0]?.shop_name || shopName;
      } catch (err) {
        console.error('Failed to fetch shop name for WhatsApp notification:', err);
      }
      const formattedBalance = Math.abs(updatedContact.currentBalance);
      const balanceType = updatedContact.currentBalance < 0 ? 'বাকি' : (updatedContact.currentBalance > 0 ? 'জমা' : 'সমান');

      whatsAppMessage = `প্রিয় ${updatedContact.name},\n${msgStatus}\nআপনার বর্তমান মোট ${balanceType} হিসাব: ৳${formattedBalance} টাকা।\n- ধন্যবাদ, ${shopName}।`;

      try {
        whatsAppResult = await sendWhatsAppNotification(updatedContact.phone, whatsAppMessage);
        whatsAppStatus = whatsAppResult.success ? (whatsAppResult.simulated ? 'simulated' : 'sent') : 'failed';
      } catch (err: any) {
        console.error('Error triggering WhatsApp notification:', err);
        whatsAppStatus = 'failed';
      }
    }

    // The balance update, transaction insert, and (for credit transactions)
    // the actual WhatsApp send have already happened by this point — this
    // is just persisting the final status string. If it fails (dropped
    // connection, pool exhaustion), don't turn an already-committed,
    // financially meaningful write into a 500: a client that retries a
    // 500 "as if nothing happened" would create a second transaction and
    // double-apply the balance delta. Log and continue instead.
    try {
      await query('UPDATE transactions SET whatsapp_status = $1, whatsapp_message = $2 WHERE id = $3', [
        whatsAppStatus, whatsAppMessage || null, txId,
      ]);
    } catch (err) {
      console.error(`Failed to persist final whatsapp_status for transaction ${txId}:`, err);
    }
    transaction.whatsAppStatus = whatsAppStatus;
    transaction.whatsAppMessage = whatsAppMessage;

    return { success: true, transaction, updatedContact, whatsAppResult };
  },

  async deleteTransaction(id: string): Promise<boolean> {
    await ensureReady();

    return withTransaction(async (client) => {
      const txRes = await client.query('SELECT * FROM transactions WHERE id = $1 FOR UPDATE', [id]);
      const tx = txRes.rows[0];
      if (!tx) return false;

      // Reverse the balance effect atomically, same delta-at-the-database
      // approach as createTransaction.
      const reverseModifier = tx.flow === 'in' ? -Number(tx.amount) : Number(tx.amount);
      await client.query(
        'UPDATE contacts SET current_balance = current_balance + $1, updated_at = now() WHERE id = $2',
        [reverseModifier, tx.contact_id]
      );

      await client.query('DELETE FROM transactions WHERE id = $1', [id]);
      return true;
    });
  },

  async getSettings(): Promise<ShopSettings> {
    await ensureReady();
    const rows = await query('SELECT * FROM settings WHERE id = $1', ['default']);
    return mapSettings(rows[0]);
  },

  async updateSettings(newSettings: Partial<ShopSettings>): Promise<ShopSettings> {
    await ensureReady();

    const columns: Record<string, string> = {
      shopName: 'shop_name',
      ownerName: 'owner_name',
      phone: 'phone',
      address: 'address',
      twilioWhatsAppNumber: 'twilio_whatsapp_number',
    };
    const sets: string[] = [];
    const values: any[] = [];
    for (const [key, column] of Object.entries(columns)) {
      if (key in newSettings) {
        values.push((newSettings as any)[key]);
        sets.push(`${column} = $${values.length}`);
      }
    }

    const rows = sets.length
      ? await query(`UPDATE settings SET ${sets.join(', ')} WHERE id = 'default' RETURNING *`, values)
      : await query(`SELECT * FROM settings WHERE id = 'default'`);
    return mapSettings(rows[0]);
  },

  async getStats(): Promise<DashboardStats> {
    await ensureReady();

    // "Today" matches the original semantics exactly: midnight in the
    // server process's local timezone, computed in JS and passed down as
    // a parameter — not CURRENT_DATE, which would use the DB server's
    // (possibly different) timezone.
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [contactStats] = await query<{
      total_baki_receivable: number;
      total_advance_hold: number;
      contacts_with_baki: string;
      total_contacts: string;
    }>(`
      SELECT
        COALESCE(SUM(CASE WHEN current_balance < 0 THEN -current_balance ELSE 0 END), 0) AS total_baki_receivable,
        COALESCE(SUM(CASE WHEN current_balance > 0 THEN current_balance ELSE 0 END), 0) AS total_advance_hold,
        COUNT(*) FILTER (WHERE current_balance < 0) AS contacts_with_baki,
        COUNT(*) AS total_contacts
      FROM contacts
    `);

    const [txStats] = await query<{
      today_in_paici: number;
      today_out_dici: number;
      today_credit_out: number;
      today_cash_in: number;
      total_transactions_count: string;
    }>(
      `
      SELECT
        COALESCE(SUM(amount) FILTER (WHERE flow = 'in'), 0) AS today_in_paici,
        COALESCE(SUM(amount) FILTER (WHERE flow = 'out'), 0) AS today_out_dici,
        COALESCE(SUM(amount) FILTER (WHERE flow = 'out' AND type = 'credit'), 0) AS today_credit_out,
        COALESCE(SUM(amount) FILTER (WHERE flow = 'in' AND type = 'cash'), 0) AS today_cash_in,
        (SELECT COUNT(*) FROM transactions) AS total_transactions_count
      FROM transactions
      WHERE date >= $1
      `,
      [startOfToday.toISOString()]
    );

    return {
      totalBakiReceivable: Number(contactStats.total_baki_receivable) || 0,
      totalAdvanceHold: Number(contactStats.total_advance_hold) || 0,
      todayInPaici: Number(txStats.today_in_paici) || 0,
      todayOutDici: Number(txStats.today_out_dici) || 0,
      todayCreditOut: Number(txStats.today_credit_out) || 0,
      todayCashIn: Number(txStats.today_cash_in) || 0,
      totalContacts: Number(contactStats.total_contacts) || 0,
      contactsWithBaki: Number(contactStats.contacts_with_baki) || 0,
      totalTransactionsCount: Number(txStats.total_transactions_count) || 0,
    };
  },
};
