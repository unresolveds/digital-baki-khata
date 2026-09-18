import fs from 'fs';
import path from 'path';
import 'dotenv/config';
import { prisma } from '../lib/prisma';
import type { Contact, Transaction, ShopSettings } from '../src/types';

const DEFAULT_SETTINGS_SEED = {
  shopName: process.env.SHOP_NAME || 'মেসার্স সুজন স্টোর',
  ownerName: 'মোঃ সুজন মিয়া',
  phone: '01712345678',
  address: 'নতুন বাজার, ঢাকা',
  twilioWhatsAppNumber: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886',
};

const SEED_CONTACTS: Contact[] = [
  {
    _id: 'c_1', id: 'c_1', name: 'মোঃ রফিকুল ইসলাম', phone: '01711223344',
    currentBalance: -2450, address: 'বাড়ি নং ১২, রোড ৩, মিরপুর', note: 'মাসিক বাকি খদ্দের',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
  },
  {
    _id: 'c_2', id: 'c_2', name: 'আব্দুর রহমান', phone: '01822334455',
    currentBalance: -850, address: 'দোকানের পাশের গলি', note: 'মুদি মালামাল নেয়',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
  },
  {
    _id: 'c_3', id: 'c_3', name: 'ফাতেমা বেগম', phone: '01933445566',
    currentBalance: 0, address: 'পশ্চিম পাড়া', note: 'নিয়মিত নগদ ও বাকি পরিশোধ করে',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
  {
    _id: 'c_4', id: 'c_4', name: 'মোঃ সুমন মিয়া', phone: '01644556677',
    currentBalance: -1200, address: 'বাজার রোড', note: 'চা-নাস্তার বাকি',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
  },
];

const SEED_TRANSACTIONS: Transaction[] = [
  {
    _id: 't_1', id: 't_1', contactId: 'c_1', contactName: 'মোঃ রফিকুল ইসলাম', contactPhone: '01711223344',
    type: 'credit', flow: 'out', amount: 1500, description: 'মিনিকেট চাল ২৫ কেজি, সোয়াবিন তেল ৫ লিটার', imageUrl: '',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    whatsAppStatus: 'sent',
    whatsAppMessage: 'প্রিয় মোঃ রফিকুল ইসলাম,\nআপনার খাতায় ৳1500 টাকা বাকি (Baki) এন্ট্রি করা হয়েছে।\nআপনার বর্তমান মোট বাকি/জমা হিসাব: ৳1500 টাকা।\n- ধন্যবাদ, মেসার্স সুজন স্টোর।',
  },
  {
    _id: 't_2', id: 't_2', contactId: 'c_1', contactName: 'মোঃ রফিকুল ইসলাম', contactPhone: '01711223344',
    type: 'credit', flow: 'out', amount: 950, description: 'ডাল, মসুর ও মশলা সামগ্রী', imageUrl: '',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    whatsAppStatus: 'sent',
    whatsAppMessage: 'প্রিয় মোঃ রফিকুল ইসলাম,\nআপনার খাতায় ৳950 টাকা বাকি (Baki) এন্ট্রি করা হয়েছে।\nআপনার বর্তমান মোট বাকি/জমা হিসাব: ৳2450 টাকা।\n- ধন্যবাদ, মেসার্স সুজন স্টোর।',
  },
  {
    _id: 't_3', id: 't_3', contactId: 'c_2', contactName: 'আব্দুর রহমান', contactPhone: '01822334455',
    type: 'credit', flow: 'out', amount: 1850, description: 'চিনি, আটা ও গুঁড়া দুধ', imageUrl: '',
    date: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    whatsAppStatus: 'sent',
  },
  {
    _id: 't_4', id: 't_4', contactId: 'c_2', contactName: 'আব্দুর রহমান', contactPhone: '01822334455',
    type: 'credit', flow: 'in', amount: 1000, description: 'বাকি থেকে আংশিক নগদ পরিশোধ', imageUrl: '',
    date: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    whatsAppStatus: 'sent',
    whatsAppMessage: 'প্রিয় আব্দুর রহমান,\nআপনার বাকি হিসাব থেকে ৳1000 টাকা পরিশোধ করা হয়েছে।\nআপনার বর্তমান মোট বাকি/জমা হিসাব: ৳850 টাকা।\n- ধন্যবাদ, মেসার্স সুজন স্টোর।',
  },
  {
    _id: 't_5', id: 't_5', contactId: 'c_3', contactName: 'ফাতেমা বেগম', contactPhone: '01933445566',
    type: 'cash', flow: 'in', amount: 620, description: 'নগদে ডিম, পেঁয়াজ ও আলু ক্রয়', imageUrl: '',
    date: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    whatsAppStatus: 'simulated',
  },
];

/** Reads the repo's committed data/khata.json (if present) so a custom
 * seed carries over, instead of always falling back to the hardcoded demo
 * data above. */
function loadBundledSeed(): { contacts: Contact[]; transactions: Transaction[]; settings: Partial<ShopSettings> } | null {
  try {
    const seedFile = path.join(process.cwd(), 'data', 'khata.json');
    if (!fs.existsSync(seedFile)) return null;
    const parsed = JSON.parse(fs.readFileSync(seedFile, 'utf-8'));
    return {
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : SEED_CONTACTS,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : SEED_TRANSACTIONS,
      settings: parsed.settings || {},
    };
  } catch {
    return null;
  }
}

async function main() {
  // Idempotent: safe to run on every deploy. Only seeds demo contacts/
  // transactions if the table is genuinely empty — never touches existing
  // data.
  const contactCount = await prisma.contact.count();
  if (contactCount === 0) {
    const seed = loadBundledSeed();
    const contacts = seed?.contacts ?? SEED_CONTACTS;
    const transactions = seed?.transactions ?? SEED_TRANSACTIONS;

    await prisma.$transaction([
      ...contacts.map((c) =>
        prisma.contact.upsert({
          where: { id: c._id || c.id },
          create: {
            id: c._id || c.id,
            name: c.name,
            phone: c.phone,
            address: c.address || '',
            note: c.note || '',
            currentBalance: c.currentBalance || 0,
            createdAt: new Date(c.createdAt),
            updatedAt: c.updatedAt ? new Date(c.updatedAt) : null,
          },
          update: {},
        })
      ),
      ...transactions.map((t) =>
        prisma.transaction.upsert({
          where: { id: t._id || t.id },
          create: {
            id: t._id || t.id,
            contactId: t.contactId,
            contactName: t.contactName || '',
            contactPhone: t.contactPhone || '',
            type: t.type,
            flow: t.flow,
            amount: t.amount,
            description: t.description || '',
            imageUrl: t.imageUrl || '',
            date: new Date(t.date),
            createdAt: new Date(t.createdAt),
            whatsAppStatus: t.whatsAppStatus,
            whatsAppMessage: t.whatsAppMessage,
          },
          update: {},
        })
      ),
    ]);
    console.log(`Seeded ${contacts.length} contacts and ${transactions.length} transactions.`);
  } else {
    console.log(`Contacts table already has ${contactCount} row(s) — skipping demo seed.`);
  }

  // Merge in only the known, storable fields from the bundled seed —
  // data/khata.json is a leftover from the pre-Postgres JSON-file era and
  // may still carry a stray `twilioConfigured` key (always derived from
  // env vars, never a real column), which Prisma's strict input
  // validation would otherwise reject outright.
  const bundledSettings = loadBundledSeed()?.settings || {};
  const settingsSeed = {
    shopName: bundledSettings.shopName ?? DEFAULT_SETTINGS_SEED.shopName,
    ownerName: bundledSettings.ownerName ?? DEFAULT_SETTINGS_SEED.ownerName,
    phone: bundledSettings.phone ?? DEFAULT_SETTINGS_SEED.phone,
    address: bundledSettings.address ?? DEFAULT_SETTINGS_SEED.address,
    twilioWhatsAppNumber: bundledSettings.twilioWhatsAppNumber ?? DEFAULT_SETTINGS_SEED.twilioWhatsAppNumber,
  };
  await prisma.settings.upsert({
    where: { id: 'default' },
    create: { id: 'default', ...settingsSeed },
    update: {},
  });
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
// Force an immediate exit rather than letting the event loop drain
// naturally: prisma.$disconnect() doesn't close the underlying pg.Pool
// (lib/prisma.ts leaves it open by design, so warm Next.js/serverless
// invocations reuse it), so this one-off script would otherwise sit alive
// until the pool's idleTimeoutMillis eventually elapses.
