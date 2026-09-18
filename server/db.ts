import fs from 'fs';
import path from 'path';
import { Contact, Transaction, ShopSettings, DashboardStats } from '../src/types';
import { sendWhatsAppNotification, WhatsAppSendResult } from './whatsapp';

<<<<<<< HEAD
const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'khata.json');
=======
// On Vercel, everything under process.cwd() is deployed as read-only
// source — only /tmp is writable, and it does not persist across cold
// starts or get shared between concurrent function instances. This keeps
// the app deployable without crashing, but it means data entered in
// production can be reset at any time. Swap in a real database (Postgres,
// Vercel KV, etc.) before relying on this for real bookkeeping.
const IS_VERCEL = !!process.env.VERCEL;
const DATA_DIR = IS_VERCEL ? path.join('/tmp', 'data') : path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'khata.json');
// The read-only copy committed to the repo, used only to seed /tmp on a
// Vercel cold start so any customized seed data still takes effect once.
const BUNDLED_SEED_FILE = path.join(process.cwd(), 'data', 'khata.json');
>>>>>>> master

interface KhataData {
  contacts: Contact[];
  transactions: Transaction[];
  settings: ShopSettings;
}

const DEFAULT_SETTINGS: ShopSettings = {
  shopName: process.env.SHOP_NAME || 'মেসার্স সুজন স্টোর',
  ownerName: 'মোঃ সুজন মিয়া',
  phone: '01712345678',
  address: 'নতুন বাজার, ঢাকা',
  twilioConfigured: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
  twilioWhatsAppNumber: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886',
};

const SEED_CONTACTS: Contact[] = [
  {
    _id: 'c_1',
    id: 'c_1',
    name: 'মোঃ রফিকুল ইসলাম',
    phone: '01711223344',
    currentBalance: -2450, // owes 2450 BDT
    address: 'বাড়ি নং ১২, রোড ৩, মিরপুর',
    note: 'মাসিক বাকি খদ্দের',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
  },
  {
    _id: 'c_2',
    id: 'c_2',
    name: 'আব্দুর রহমান',
    phone: '01822334455',
    currentBalance: -850, // owes 850 BDT
    address: 'দোকানের পাশের গলি',
    note: 'মুদি মালামাল নেয়',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
  },
  {
    _id: 'c_3',
    id: 'c_3',
    name: 'ফাতেমা বেগম',
    phone: '01933445566',
    currentBalance: 0, // settled
    address: 'পশ্চিম পাড়া',
    note: 'নিয়মিত নগদ ও বাকি পরিশোধ করে',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
  {
    _id: 'c_4',
    id: 'c_4',
    name: 'মোঃ সুমন মিয়া',
    phone: '01644556677',
    currentBalance: -1200, // owes 1200 BDT
    address: 'বাজার রোড',
    note: 'চা-নাস্তার বাকি',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
  },
];

const SEED_TRANSACTIONS: Transaction[] = [
  {
    _id: 't_1',
    id: 't_1',
    contactId: 'c_1',
    contactName: 'মোঃ রফিকুল ইসলাম',
    contactPhone: '01711223344',
    type: 'credit',
    flow: 'out',
    amount: 1500,
    description: 'মিনিকেট চাল ২৫ কেজি, সোয়াবিন তেল ৫ লিটার',
    imageUrl: '',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    whatsAppStatus: 'sent',
    whatsAppMessage: 'প্রিয় মোঃ রফিকুল ইসলাম,\nআপনার খাতায় ৳1500 টাকা বাকি (Baki) এন্ট্রি করা হয়েছে।\nআপনার বর্তমান মোট বাকি/জমা হিসাব: ৳1500 টাকা।\n- ধন্যবাদ, মেসার্স সুজন স্টোর।'
  },
  {
    _id: 't_2',
    id: 't_2',
    contactId: 'c_1',
    contactName: 'মোঃ রফিকুল ইসলাম',
    contactPhone: '01711223344',
    type: 'credit',
    flow: 'out',
    amount: 950,
    description: 'ডাল, মসুর ও মশলা সামগ্রী',
    imageUrl: '',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    whatsAppStatus: 'sent',
    whatsAppMessage: 'প্রিয় মোঃ রফিকুল ইসলাম,\nআপনার খাতায় ৳950 টাকা বাকি (Baki) এন্ট্রি করা হয়েছে।\nআপনার বর্তমান মোট বাকি/জমা হিসাব: ৳2450 টাকা।\n- ধন্যবাদ, মেসার্স সুজন স্টোর।'
  },
  {
    _id: 't_3',
    id: 't_3',
    contactId: 'c_2',
    contactName: 'আব্দুর রহমান',
    contactPhone: '01822334455',
    type: 'credit',
    flow: 'out',
    amount: 1850,
    description: 'চিনি, আটা ও গুঁড়া দুধ',
    imageUrl: '',
    date: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    whatsAppStatus: 'sent',
  },
  {
    _id: 't_4',
    id: 't_4',
    contactId: 'c_2',
    contactName: 'আব্দুর রহমান',
    contactPhone: '01822334455',
    type: 'credit',
    flow: 'in',
    amount: 1000,
    description: 'বাকি থেকে আংশিক নগদ পরিশোধ',
    imageUrl: '',
    date: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    whatsAppStatus: 'sent',
    whatsAppMessage: 'প্রিয় আব্দুর রহমান,\nআপনার বাকি হিসাব থেকে ৳1000 টাকা পরিশোধ করা হয়েছে।\nআপনার বর্তমান মোট বাকি/জমা হিসাব: ৳850 টাকা।\n- ধন্যবাদ, মেসার্স সুজন স্টোর।'
  },
  {
    _id: 't_5',
    id: 't_5',
    contactId: 'c_3',
    contactName: 'ফাতেমা বেগম',
    contactPhone: '01933445566',
    type: 'cash',
    flow: 'in',
    amount: 620,
    description: 'নগদে ডিম, পেঁয়াজ ও আলু ক্রয়',
    imageUrl: '',
    date: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    whatsAppStatus: 'simulated'
  }
];

<<<<<<< HEAD
=======
// Reads the repo's committed seed file (if present) to bootstrap /tmp on a
// Vercel cold start, so customized seed data is honored on first use.
function loadBundledSeed(): KhataData | null {
  try {
    if (!fs.existsSync(BUNDLED_SEED_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(BUNDLED_SEED_FILE, 'utf-8'));
    return {
      contacts: parsed.contacts || SEED_CONTACTS,
      transactions: parsed.transactions || SEED_TRANSACTIONS,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
    };
  } catch {
    return null;
  }
}

>>>>>>> master
function ensureDataFile(): KhataData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
<<<<<<< HEAD
      const initial: KhataData = {
=======
      const initial: KhataData = (IS_VERCEL && loadBundledSeed()) || {
>>>>>>> master
        contacts: SEED_CONTACTS,
        transactions: SEED_TRANSACTIONS,
        settings: DEFAULT_SETTINGS,
      };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      contacts: parsed.contacts || SEED_CONTACTS,
      transactions: parsed.transactions || SEED_TRANSACTIONS,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
    };
  } catch (err) {
    console.error('Error loading khata data:', err);
    return {
      contacts: SEED_CONTACTS,
      transactions: SEED_TRANSACTIONS,
      settings: DEFAULT_SETTINGS,
    };
  }
}

function saveDataFile(data: KhataData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving khata data:', err);
  }
}

export const db = {
  getContacts(): Contact[] {
    const data = ensureDataFile();
    return data.contacts;
  },

  getContactById(id: string): Contact | undefined {
    const data = ensureDataFile();
    return data.contacts.find(c => c._id === id || c.id === id);
  },

  createContact(input: { name: string; phone: string; address?: string; note?: string; initialBalance?: number }): Contact {
    const data = ensureDataFile();
    const id = 'c_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    const newContact: Contact = {
      _id: id,
      id,
      name: input.name.trim(),
      phone: input.phone.trim(),
      address: input.address?.trim() || '',
      note: input.note?.trim() || '',
      currentBalance: Number(input.initialBalance) || 0,
      createdAt: new Date().toISOString(),
    };
    data.contacts.unshift(newContact);
    saveDataFile(data);
    return newContact;
  },

  updateContact(id: string, updates: Partial<Contact>): Contact | undefined {
    const data = ensureDataFile();
    const idx = data.contacts.findIndex(c => c._id === id || c.id === id);
    if (idx === -1) return undefined;

    data.contacts[idx] = {
      ...data.contacts[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveDataFile(data);
    return data.contacts[idx];
  },

  deleteContact(id: string): boolean {
    const data = ensureDataFile();
    const prevLen = data.contacts.length;
    data.contacts = data.contacts.filter(c => c._id !== id && c.id !== id);
    data.transactions = data.transactions.filter(t => t.contactId !== id);
    saveDataFile(data);
    return data.contacts.length < prevLen;
  },

  getTransactions(filter?: { contactId?: string; type?: string; flow?: string; search?: string }): Transaction[] {
    const data = ensureDataFile();
    let list = [...data.transactions];

    if (filter?.contactId) {
      list = list.filter(t => t.contactId === filter.contactId);
    }
    if (filter?.type && filter.type !== 'all') {
      list = list.filter(t => t.type === filter.type);
    }
    if (filter?.flow && filter.flow !== 'all') {
      list = list.filter(t => t.flow === filter.flow);
    }
    if (filter?.search) {
      const s = filter.search.toLowerCase();
      list = list.filter(t =>
        t.description?.toLowerCase().includes(s) ||
        t.contactName?.toLowerCase().includes(s) ||
        t.contactPhone?.includes(s)
      );
    }

    // Sort latest first
    list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return list;
  },

  /**
   * Exact implementation of the specification from Page 1 & Page 2 of the user prompt PDF:
   * 1. Create and save transaction
   * 2. Dynamically calculate & update contact balance:
   *    If flow is 'in' (Paici), balance increases. If 'out' (Dici), balance decreases.
   * 3. Trigger asynchronous WhatsApp Notification if it's a Credit (Baki) transaction.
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
    const data = ensureDataFile();
    const { contactId, type, flow, amount, description = '', imageUrl = '', date } = formData;
    const numAmount = Number(amount) || 0;

    const contactIdx = data.contacts.findIndex(c => c._id === contactId || c.id === contactId);
    const existingContact = contactIdx !== -1 ? data.contacts[contactIdx] : undefined;

    const txId = 't_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    const transactionDate = date ? new Date(date).toISOString() : new Date().toISOString();

    const transaction: Transaction = {
      _id: txId,
      id: txId,
      contactId,
      contactName: existingContact ? existingContact.name : 'অজানা খদ্দের',
      contactPhone: existingContact ? existingContact.phone : '',
      type,
      flow,
      amount: numAmount,
      description: description.trim(),
      imageUrl: imageUrl.trim(),
      date: transactionDate,
      createdAt: new Date().toISOString(),
      whatsAppStatus: 'pending'
    };

    // 2. Dynamically Calculate & Update Contact Balance
    // If flow is 'in' (Paici), balance increases. If 'out' (Dici), balance decreases.
    let updatedContact: Contact | undefined = undefined;
    if (existingContact) {
      const balanceModifier = flow === 'in' ? numAmount : -numAmount;
      existingContact.currentBalance = (existingContact.currentBalance || 0) + balanceModifier;
      existingContact.updatedAt = new Date().toISOString();
      data.contacts[contactIdx] = existingContact;
      updatedContact = existingContact;
    }

    // 3. Trigger Asynchronous WhatsApp Notification if it's a Credit (Baki) transaction
    let whatsAppResult: WhatsAppSendResult | undefined;
    if (type === 'credit' && updatedContact) {
      const msgStatus = flow === 'out'
        ? `আপনার খাতায় ৳${numAmount} টাকা বাকি (Baki) এন্ট্রি করা হয়েছে।`
        : `আপনার বাকি হিসাব থেকে ৳${numAmount} টাকা পরিশোধ করা হয়েছে।`;

      const shopName = data.settings.shopName || 'আপনার মুদি দোকান';
      const formattedBalance = Math.abs(updatedContact.currentBalance);
      const balanceType = updatedContact.currentBalance < 0 ? 'বাকি' : (updatedContact.currentBalance > 0 ? 'জমা' : 'সমান');

      const message = `প্রিয় ${updatedContact.name},\n${msgStatus}\nআপনার বর্তমান মোট ${balanceType} হিসাব: ৳${formattedBalance} টাকা।\n- ধন্যবাদ, ${shopName}।`;

      transaction.whatsAppMessage = message;

      try {
        whatsAppResult = await sendWhatsAppNotification(updatedContact.phone, message);
        transaction.whatsAppStatus = whatsAppResult.success ? (whatsAppResult.simulated ? 'simulated' : 'sent') : 'failed';
      } catch (err: any) {
        console.error('Error triggering WhatsApp notification:', err);
        transaction.whatsAppStatus = 'failed';
      }
    } else {
      transaction.whatsAppStatus = 'skipped';
    }

    data.transactions.unshift(transaction);
    saveDataFile(data);

    return {
      success: true,
      transaction,
      updatedContact,
      whatsAppResult,
    };
  },

  deleteTransaction(id: string): boolean {
    const data = ensureDataFile();
    const tx = data.transactions.find(t => t._id === id || t.id === id);
    if (!tx) return false;

    // Reverse balance effect if contact exists
    const contactIdx = data.contacts.findIndex(c => c._id === tx.contactId || c.id === tx.contactId);
    if (contactIdx !== -1) {
      const reverseModifier = tx.flow === 'in' ? -tx.amount : tx.amount;
      data.contacts[contactIdx].currentBalance = (data.contacts[contactIdx].currentBalance || 0) + reverseModifier;
    }

    data.transactions = data.transactions.filter(t => t._id !== id && t.id !== id);
    saveDataFile(data);
    return true;
  },

  getSettings(): ShopSettings {
    const data = ensureDataFile();
    return {
      ...data.settings,
      twilioConfigured: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
    };
  },

  updateSettings(newSettings: Partial<ShopSettings>): ShopSettings {
    const data = ensureDataFile();
    data.settings = {
      ...data.settings,
      ...newSettings,
      twilioConfigured: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
    };
    saveDataFile(data);
    return data.settings;
  },

  getStats(): DashboardStats {
    const data = ensureDataFile();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let totalBakiReceivable = 0;
    let totalAdvanceHold = 0;
    let contactsWithBaki = 0;

    data.contacts.forEach(c => {
      if (c.currentBalance < 0) {
        totalBakiReceivable += Math.abs(c.currentBalance);
        contactsWithBaki++;
      } else if (c.currentBalance > 0) {
        totalAdvanceHold += c.currentBalance;
      }
    });

    let todayInPaici = 0;
    let todayOutDici = 0;
    let todayCreditOut = 0;
    let todayCashIn = 0;

    data.transactions.forEach(t => {
      const txDate = new Date(t.date);
      if (txDate >= today) {
        if (t.flow === 'in') {
          todayInPaici += t.amount;
          if (t.type === 'cash') todayCashIn += t.amount;
        } else {
          todayOutDici += t.amount;
          if (t.type === 'credit') todayCreditOut += t.amount;
        }
      }
    });

    return {
      totalBakiReceivable,
      totalAdvanceHold,
      todayInPaici,
      todayOutDici,
      todayCreditOut,
      todayCashIn,
      totalContacts: data.contacts.length,
      contactsWithBaki,
      totalTransactionsCount: data.transactions.length,
    };
  }
};
