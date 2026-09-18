import { Prisma } from '@prisma/client';
import { prisma } from './prisma';
import { NotFoundError } from './errors';
import { sendWhatsAppNotification, WhatsAppSendResult } from './whatsapp';
import {
  Contact,
  Transaction,
  ShopSettings,
  DashboardStats,
  TransactionType,
  TransactionFlow,
} from '../src/types';

function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

// Used by getSettings/updateSettings to create the settings singleton row
// on demand if it doesn't exist yet (see the comment on getSettings for
// why that can happen on a fresh deploy). Mirrors prisma/seed.ts's
// DEFAULT_SETTINGS_SEED — keep both in sync if these ever change.
const DEFAULT_SETTINGS = {
  shopName: process.env.SHOP_NAME || 'মেসার্স সুজন স্টোর',
  ownerName: 'মোঃ সুজন মিয়া',
  phone: '01712345678',
  address: 'নতুন বাজার, ঢাকা',
  twilioWhatsAppNumber: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886',
};

function isPrismaNotFound(err: unknown): boolean {
  // P2025: "An operation failed because it depends on one or more records
  // that were required but not found" — thrown by update()/delete() when
  // the `where` clause matches nothing.
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025';
}

// Prisma Client model result shapes (avoids `any` while staying decoupled
// from the exact generated type names).
type PrismaContactRow = {
  id: string;
  name: string;
  phone: string;
  address: string;
  note: string;
  currentBalance: Prisma.Decimal;
  createdAt: Date;
  updatedAt: Date | null;
};
type PrismaTransactionRow = {
  id: string;
  contactId: string;
  contactName: string;
  contactPhone: string;
  type: string;
  flow: string;
  amount: Prisma.Decimal;
  description: string;
  imageUrl: string;
  date: Date;
  createdAt: Date;
  whatsAppStatus: string | null;
  whatsAppMessage: string | null;
};
type PrismaSettingsRow = {
  shopName: string;
  ownerName: string;
  phone: string;
  address: string;
  twilioWhatsAppNumber: string;
};

function mapContact(c: PrismaContactRow): Contact {
  return {
    _id: c.id,
    id: c.id,
    name: c.name,
    phone: c.phone,
    address: c.address || '',
    note: c.note || '',
    currentBalance: Number(c.currentBalance) || 0,
    createdAt: toIso(c.createdAt),
    updatedAt: c.updatedAt ? toIso(c.updatedAt) : undefined,
  };
}

function mapTransaction(t: PrismaTransactionRow): Transaction {
  return {
    _id: t.id,
    id: t.id,
    contactId: t.contactId,
    contactName: t.contactName || '',
    contactPhone: t.contactPhone || '',
    type: t.type as TransactionType,
    flow: t.flow as TransactionFlow,
    amount: Number(t.amount) || 0,
    description: t.description || '',
    imageUrl: t.imageUrl || '',
    date: toIso(t.date),
    createdAt: toIso(t.createdAt),
    whatsAppStatus: (t.whatsAppStatus as Transaction['whatsAppStatus']) || undefined,
    whatsAppMessage: t.whatsAppMessage || undefined,
  };
}

// Raw-query row shape: $queryRaw bypasses Prisma's camelCase field mapping
// and returns the actual (snake_case, via @@map) Postgres column names.
type RawTransactionRow = {
  id: string;
  contact_id: string;
  contact_name: string;
  contact_phone: string;
  type: string;
  flow: string;
  amount: unknown;
  description: string;
  image_url: string;
  date: Date;
  created_at: Date;
  whatsapp_status: string | null;
  whatsapp_message: string | null;
};

function mapRawTransactionRow(t: RawTransactionRow): Transaction {
  return {
    _id: t.id,
    id: t.id,
    contactId: t.contact_id,
    contactName: t.contact_name || '',
    contactPhone: t.contact_phone || '',
    type: t.type as TransactionType,
    flow: t.flow as TransactionFlow,
    amount: Number(t.amount) || 0,
    description: t.description || '',
    imageUrl: t.image_url || '',
    date: toIso(t.date),
    createdAt: toIso(t.created_at),
    whatsAppStatus: (t.whatsapp_status as Transaction['whatsAppStatus']) || undefined,
    whatsAppMessage: t.whatsapp_message || undefined,
  };
}

function mapSettings(s: PrismaSettingsRow): ShopSettings {
  return {
    shopName: s.shopName,
    ownerName: s.ownerName,
    phone: s.phone,
    address: s.address,
    twilioConfigured: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
    twilioWhatsAppNumber: s.twilioWhatsAppNumber,
  };
}

export const db = {
  async getContacts(): Promise<Contact[]> {
    const rows = await prisma.contact.findMany({ orderBy: { createdAt: 'desc' } });
    return rows.map(mapContact);
  },

  async getContactById(id: string): Promise<Contact | undefined> {
    const row = await prisma.contact.findUnique({ where: { id } });
    return row ? mapContact(row) : undefined;
  },

  async createContact(input: { name: string; phone: string; address?: string; note?: string; initialBalance?: number }): Promise<Contact> {
    const row = await prisma.contact.create({
      data: {
        name: input.name.trim(),
        phone: input.phone.trim(),
        address: input.address?.trim() || '',
        note: input.note?.trim() || '',
        currentBalance: Number(input.initialBalance) || 0,
      },
    });
    return mapContact(row);
  },

  async updateContact(id: string, updates: Partial<Contact>): Promise<Contact | undefined> {
    // currentBalance is deliberately NOT settable here: createTransaction
    // and deleteTransaction are the only places that may change it, always
    // as an atomic delta paired with the transaction row that justifies it.
    // Allowing a direct overwrite here would let the balance silently
    // desync from the actual transaction history with no audit trail.
    const data: Prisma.ContactUpdateInput = { updatedAt: new Date() };
    if ('name' in updates) data.name = updates.name;
    if ('phone' in updates) data.phone = updates.phone;
    if ('address' in updates) data.address = updates.address;
    if ('note' in updates) data.note = updates.note;

    try {
      const row = await prisma.contact.update({ where: { id }, data });
      return mapContact(row);
    } catch (err) {
      if (isPrismaNotFound(err)) return undefined;
      throw err;
    }
  },

  async deleteContact(id: string): Promise<boolean> {
    try {
      // onDelete: Cascade on Transaction.contact removes that customer's
      // ledger history in the same statement.
      await prisma.contact.delete({ where: { id } });
      return true;
    } catch (err) {
      if (isPrismaNotFound(err)) return false;
      throw err;
    }
  },

  async getTransactions(filter?: { contactId?: string; type?: string; flow?: string; search?: string }): Promise<Transaction[]> {
    if (!filter?.search) {
      // No text search — the fully type-safe Prisma Client query builder
      // covers this case.
      const where: Prisma.TransactionWhereInput = {};
      if (filter?.contactId) where.contactId = filter.contactId;
      if (filter?.type && filter.type !== 'all') where.type = filter.type as TransactionType;
      if (filter?.flow && filter.flow !== 'all') where.flow = filter.flow as TransactionFlow;

      const rows = await prisma.transaction.findMany({ where, orderBy: { date: 'desc' } });
      return rows.map(mapTransaction);
    }

    // Text search needs manual LIKE-wildcard escaping — a literal '%' or
    // '_' in the search text (e.g. a discount like "৫০% ছাড়") must match
    // only that literal substring, not act as a wildcard and over-match —
    // which Prisma's `contains` filter does not reliably provide. Fall
    // back to a parameterized raw query for this one case.
    const escaped = filter.search.replace(/[\\%_]/g, '\\$&');
    const pattern = `%${escaped}%`;
    const conditions: Prisma.Sql[] = [
      Prisma.sql`(description ILIKE ${pattern} OR contact_name ILIKE ${pattern} OR contact_phone ILIKE ${pattern})`,
    ];
    if (filter.contactId) conditions.push(Prisma.sql`contact_id = ${filter.contactId}`);
    // Cast the enum COLUMN to text rather than the string PARAMETER to the
    // enum type — avoids depending on the exact Postgres enum type name
    // Prisma generated, and untyped column casts are unambiguous either way.
    if (filter.type && filter.type !== 'all') conditions.push(Prisma.sql`type::text = ${filter.type}`);
    if (filter.flow && filter.flow !== 'all') conditions.push(Prisma.sql`flow::text = ${filter.flow}`);

    const rows = await prisma.$queryRaw<RawTransactionRow[]>(
      Prisma.sql`SELECT * FROM transactions WHERE ${Prisma.join(conditions, ' AND ')} ORDER BY date DESC`
    );
    return rows.map(mapRawTransactionRow);
  },

  /**
   * Exact implementation of the specification from Page 1 & Page 2 of the user prompt PDF:
   * 1. Create and save transaction
   * 2. Dynamically calculate & update contact balance:
   *    If flow is 'in' (Paici), balance increases. If 'out' (Dici), balance decreases.
   * 3. Trigger asynchronous WhatsApp Notification if it's a Credit (Baki) transaction.
   *
   * The balance update and transaction insert run inside one Prisma
   * interactive transaction, and the balance is adjusted via Prisma's
   * atomic `{ increment: delta }` (compiles to `current_balance =
   * current_balance + $delta` at the database) rather than a JS
   * read-modify-write — this keeps concurrent entries for the same
   * customer from racing and losing an update.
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
    const { contactId, type, flow, amount, description = '', imageUrl = '', date } = formData;
    const numAmount = Number(amount) || 0;
    const balanceModifier = flow === 'in' ? numAmount : -numAmount;
    const transactionDate = date ? new Date(date) : new Date();

    let contactRow: PrismaContactRow;
    let transactionRow: PrismaTransactionRow;
    try {
      const result = await prisma.$transaction(async (tx) => {
        const contact = await tx.contact.update({
          where: { id: contactId },
          data: { currentBalance: { increment: balanceModifier }, updatedAt: new Date() },
        });
        const transaction = await tx.transaction.create({
          data: {
            contactId,
            contactName: contact.name,
            contactPhone: contact.phone,
            type: type as TransactionType,
            flow: flow as TransactionFlow,
            amount: numAmount,
            description: description.trim(),
            imageUrl: imageUrl.trim(),
            date: transactionDate,
            whatsAppStatus: 'pending',
          },
        });
        return { contact, transaction };
      });
      contactRow = result.contact;
      transactionRow = result.transaction;
    } catch (err) {
      if (isPrismaNotFound(err)) {
        // A distinguishable error type so the route handler can respond
        // 404 for this entirely foreseeable case (stale id, typo, contact
        // deleted by another session) instead of falling through to a
        // generic 500.
        throw new NotFoundError(`Contact not found: ${contactId}`);
      }
      throw err;
    }

    const transaction = mapTransaction(transactionRow);
    const updatedContact = mapContact(contactRow);

    // 3. Trigger Asynchronous WhatsApp Notification if it's a Credit (Baki) transaction
    let whatsAppResult: WhatsAppSendResult | undefined;
    let whatsAppStatus: Transaction['whatsAppStatus'] = 'skipped';
    let whatsAppMessage: string | undefined;

    if (type === 'credit') {
      const msgStatus = flow === 'out'
        ? `আপনার খাতায় ৳${numAmount} টাকা বাকি (Baki) এন্ট্রি করা হয়েছে।`
        : `আপনার বাকি হিসাব থেকে ৳${numAmount} টাকা পরিশোধ করা হয়েছে।`;

      // The balance/transaction commit above already succeeded, so a
      // failure fetching the shop name for the notification text
      // shouldn't fail the request — fall back to the generic name.
      let shopName = 'আপনার মুদি দোকান';
      try {
        const settings = await prisma.settings.findUnique({ where: { id: 'default' } });
        shopName = settings?.shopName || shopName;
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
      await prisma.transaction.update({
        where: { id: transactionRow.id },
        data: { whatsAppStatus: whatsAppStatus as any, whatsAppMessage: whatsAppMessage || null },
      });
    } catch (err) {
      console.error(`Failed to persist final whatsapp_status for transaction ${transactionRow.id}:`, err);
    }
    transaction.whatsAppStatus = whatsAppStatus;
    transaction.whatsAppMessage = whatsAppMessage;

    return { success: true, transaction, updatedContact, whatsAppResult };
  },

  async deleteTransaction(id: string): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      // Row-level lock via a raw query inside the interactive transaction
      // (Prisma's type-safe API has no SELECT ... FOR UPDATE) — every
      // operation on `tx` shares the same underlying connection/
      // transaction as this raw query.
      const rows = await tx.$queryRaw<RawTransactionRow[]>(
        Prisma.sql`SELECT * FROM transactions WHERE id = ${id} FOR UPDATE`
      );
      const txRow = rows[0];
      if (!txRow) return false;

      // Reverse the balance effect atomically, same delta-at-the-database
      // approach as createTransaction.
      const reverseModifier = txRow.flow === 'in' ? -Number(txRow.amount) : Number(txRow.amount);
      await tx.contact.update({
        where: { id: txRow.contact_id },
        data: { currentBalance: { increment: reverseModifier }, updatedAt: new Date() },
      });

      await tx.transaction.delete({ where: { id } });
      return true;
    });
  },

  async getSettings(): Promise<ShopSettings> {
    // The settings row is normally created by prisma/seed.ts, but seeding
    // is a separate, OPTIONAL step (README explicitly calls it skippable)
    // — it is not part of `npm run build`'s `prisma migrate deploy`. A
    // fresh production database that only ran migrations would have no
    // settings row at all, and a plain findUnique/findUniqueOrThrow would
    // 500 on the very first page load. Upsert with sensible defaults
    // instead, so the app never depends on seeding having run — the same
    // reasoning mapSettings() already applies to twilioConfigured (derive
    // at read time rather than trust storage).
    const row = await prisma.settings.upsert({
      where: { id: 'default' },
      create: { id: 'default', ...DEFAULT_SETTINGS },
      update: {},
    });
    return mapSettings(row);
  },

  async updateSettings(newSettings: Partial<ShopSettings>): Promise<ShopSettings> {
    const data: Record<string, string> = {};
    if (newSettings.shopName !== undefined) data.shopName = newSettings.shopName;
    if (newSettings.ownerName !== undefined) data.ownerName = newSettings.ownerName;
    if (newSettings.phone !== undefined) data.phone = newSettings.phone;
    if (newSettings.address !== undefined) data.address = newSettings.address;
    if (newSettings.twilioWhatsAppNumber !== undefined) data.twilioWhatsAppNumber = newSettings.twilioWhatsAppNumber;

    // Same defensive upsert as getSettings — if this happens to be the
    // very first write (no prior GET, no seed run), create the row with
    // defaults plus whatever fields were actually sent, instead of
    // throwing P2025 on a plain update().
    const row = await prisma.settings.upsert({
      where: { id: 'default' },
      create: { id: 'default', ...DEFAULT_SETTINGS, ...data },
      update: data,
    });
    return mapSettings(row);
  },

  async getStats(): Promise<DashboardStats> {
    // "Today" matches the original semantics exactly: midnight in the
    // server process's local timezone, computed in JS and passed down as
    // a parameter — not CURRENT_DATE, which would use the DB server's
    // (possibly different) timezone.
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Conditional (FILTER WHERE) aggregates aren't expressible via
    // Prisma's high-level aggregate/groupBy API in one query — Prisma
    // explicitly documents $queryRaw as the right tool for this.
    const [contactStats] = await prisma.$queryRaw<Array<{
      total_baki_receivable: unknown;
      total_advance_hold: unknown;
      contacts_with_baki: unknown;
      total_contacts: unknown;
    }>>(Prisma.sql`
      SELECT
        COALESCE(SUM(CASE WHEN current_balance < 0 THEN -current_balance ELSE 0 END), 0) AS total_baki_receivable,
        COALESCE(SUM(CASE WHEN current_balance > 0 THEN current_balance ELSE 0 END), 0) AS total_advance_hold,
        COUNT(*) FILTER (WHERE current_balance < 0) AS contacts_with_baki,
        COUNT(*) AS total_contacts
      FROM contacts
    `);

    const [txStats] = await prisma.$queryRaw<Array<{
      today_in_paici: unknown;
      today_out_dici: unknown;
      today_credit_out: unknown;
      today_cash_in: unknown;
      total_transactions_count: unknown;
    }>>(Prisma.sql`
      SELECT
        COALESCE(SUM(amount) FILTER (WHERE flow = 'in'), 0) AS today_in_paici,
        COALESCE(SUM(amount) FILTER (WHERE flow = 'out'), 0) AS today_out_dici,
        COALESCE(SUM(amount) FILTER (WHERE flow = 'out' AND type = 'credit'), 0) AS today_credit_out,
        COALESCE(SUM(amount) FILTER (WHERE flow = 'in' AND type = 'cash'), 0) AS today_cash_in,
        (SELECT COUNT(*) FROM transactions) AS total_transactions_count
      FROM transactions
      WHERE date >= ${startOfToday}
    `);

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
