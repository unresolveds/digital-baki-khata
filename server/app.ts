import express from 'express';
import { db } from './db';
import { sendWhatsAppNotification } from './whatsapp';
import { query } from './pg';
import { NotFoundError } from './errors';

/**
 * Builds the API-only Express app (routes, JSON body parsing — no static
 * file serving or Vite middleware). Shared by:
 *  - server.ts, which adds Vite/static-file handling for local dev and
 *    traditional Node hosting, then calls app.listen().
 *  - api/index.ts, the Vercel serverless entry, which exports this app
 *    directly (Vercel routes /api/* requests to it via rewrites while
 *    the static frontend build is served from Vercel's CDN).
 */
export function createApiApp() {
  const app = express();

  // Support base64 receipt/photo upload up to 15mb
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Shared error responder: a NotFoundError (thrown by db.ts for an
  // entirely foreseeable "no such record" case) becomes a clean 404;
  // anything else is logged in full server-side and answered with a
  // generic message — the datastore is Postgres now, so err.message can
  // be a raw driver/constraint error otherwise (e.g. a duplicate-key or
  // CHECK-constraint name), which shouldn't reach API consumers.
  const sendError = (res: express.Response, err: any) => {
    if (err instanceof NotFoundError) {
      return res.status(404).json({ success: false, error: err.message });
    }
    console.error(err);
    return res.status(500).json({ success: false, error: 'একটি সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।' });
  };

  // API Routes
  app.get('/api/health', async (req, res) => {
    // A cheap connectivity check — without this, /api/health can report
    // "ok" while every real data endpoint is failing during a DB outage,
    // masking the outage from uptime/monitoring checks that only hit here.
    try {
      await query('SELECT 1');
      res.json({ status: 'ok', time: new Date().toISOString() });
    } catch (err: any) {
      console.error('Health check DB ping failed:', err.message);
      res.status(503).json({ status: 'degraded', time: new Date().toISOString(), error: 'database unreachable' });
    }
  });

  // Contacts
  app.get('/api/contacts', async (req, res) => {
    try {
      const contacts = await db.getContacts();
      res.json({ success: true, contacts });
    } catch (err: any) {
      sendError(res, err);
    }
  });

  app.post('/api/contacts', async (req, res) => {
    try {
      const { name, phone, address, note, initialBalance } = req.body;
      if (!name || !phone) {
        return res.status(400).json({ success: false, error: 'Name and phone are required.' });
      }
      const newContact = await db.createContact({ name, phone, address, note, initialBalance });
      res.json({ success: true, contact: newContact });
    } catch (err: any) {
      sendError(res, err);
    }
  });

  app.get('/api/contacts/:id', async (req, res) => {
    try {
      const contact = await db.getContactById(req.params.id);
      if (!contact) {
        return res.status(404).json({ success: false, error: 'Contact not found' });
      }
      const transactions = await db.getTransactions({ contactId: req.params.id });
      res.json({ success: true, contact, transactions });
    } catch (err: any) {
      sendError(res, err);
    }
  });

  app.put('/api/contacts/:id', async (req, res) => {
    try {
      const updated = await db.updateContact(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Contact not found' });
      }
      res.json({ success: true, contact: updated });
    } catch (err: any) {
      sendError(res, err);
    }
  });

  app.delete('/api/contacts/:id', async (req, res) => {
    try {
      const ok = await db.deleteContact(req.params.id);
      res.json({ success: ok });
    } catch (err: any) {
      sendError(res, err);
    }
  });

  // Transactions
  app.get('/api/transactions', async (req, res) => {
    try {
      const { contactId, type, flow, search } = req.query;
      const transactions = await db.getTransactions({
        contactId: contactId as string,
        type: type as string,
        flow: flow as string,
        search: search as string,
      });
      res.json({ success: true, transactions });
    } catch (err: any) {
      sendError(res, err);
    }
  });

  // 4. Core Implementation Logic from prompt PDF
  app.post('/api/transactions', async (req, res) => {
    try {
      const { contactId, type, flow, amount, description, imageUrl, date } = req.body;
      if (!contactId) {
        return res.status(400).json({ success: false, error: 'contactId is required' });
      }
      if (!type || !['cash', 'credit'].includes(type)) {
        return res.status(400).json({ success: false, error: "type must be 'cash' or 'credit'" });
      }
      if (!flow || !['in', 'out'].includes(flow)) {
        return res.status(400).json({ success: false, error: "flow must be 'in' or 'out'" });
      }
      if (amount === undefined || isNaN(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({ success: false, error: 'Valid positive amount is required' });
      }

      const result = await db.createTransaction({
        contactId,
        type,
        flow,
        amount: Number(amount),
        description,
        imageUrl,
        date,
      });

      res.json(result);
    } catch (err: any) {
      sendError(res, err);
    }
  });

  app.delete('/api/transactions/:id', async (req, res) => {
    try {
      const ok = await db.deleteTransaction(req.params.id);
      res.json({ success: ok });
    } catch (err: any) {
      sendError(res, err);
    }
  });

  // WhatsApp Notification Manual Dispatch / Reminder
  app.post('/api/whatsapp/send', async (req, res) => {
    try {
      const { toPhone, message } = req.body;
      if (!toPhone || !message) {
        return res.status(400).json({ success: false, error: 'toPhone and message are required.' });
      }
      const result = await sendWhatsAppNotification(toPhone, message);
      res.json(result);
    } catch (err: any) {
      sendError(res, err);
    }
  });

  // Settings
  app.get('/api/settings', async (req, res) => {
    try {
      const settings = await db.getSettings();
      res.json({ success: true, settings });
    } catch (err: any) {
      sendError(res, err);
    }
  });

  app.post('/api/settings', async (req, res) => {
    try {
      const updated = await db.updateSettings(req.body);
      res.json({ success: true, settings: updated });
    } catch (err: any) {
      sendError(res, err);
    }
  });

  // Stats
  app.get('/api/stats', async (req, res) => {
    try {
      const stats = await db.getStats();
      res.json({ success: true, stats });
    } catch (err: any) {
      sendError(res, err);
    }
  });

  return app;
}
