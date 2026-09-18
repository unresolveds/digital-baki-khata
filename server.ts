import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
<<<<<<< HEAD
import { db } from './server/db';
import { sendWhatsAppNotification } from './server/whatsapp';
=======
import { createApiApp } from './server/app';
>>>>>>> master

dotenv.config();

const PORT = 3000;

<<<<<<< HEAD
async function startServer() {
  const app = express();

  // Support base64 receipt/photo upload up to 15mb
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Contacts
  app.get('/api/contacts', (req, res) => {
    try {
      const contacts = db.getContacts();
      res.json({ success: true, contacts });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/contacts', (req, res) => {
    try {
      const { name, phone, address, note, initialBalance } = req.body;
      if (!name || !phone) {
        return res.status(400).json({ success: false, error: 'Name and phone are required.' });
      }
      const newContact = db.createContact({ name, phone, address, note, initialBalance });
      res.json({ success: true, contact: newContact });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/contacts/:id', (req, res) => {
    try {
      const contact = db.getContactById(req.params.id);
      if (!contact) {
        return res.status(404).json({ success: false, error: 'Contact not found' });
      }
      const transactions = db.getTransactions({ contactId: req.params.id });
      res.json({ success: true, contact, transactions });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.put('/api/contacts/:id', (req, res) => {
    try {
      const updated = db.updateContact(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Contact not found' });
      }
      res.json({ success: true, contact: updated });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.delete('/api/contacts/:id', (req, res) => {
    try {
      const ok = db.deleteContact(req.params.id);
      res.json({ success: ok });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Transactions
  app.get('/api/transactions', (req, res) => {
    try {
      const { contactId, type, flow, search } = req.query;
      const transactions = db.getTransactions({
        contactId: contactId as string,
        type: type as string,
        flow: flow as string,
        search: search as string,
      });
      res.json({ success: true, transactions });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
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
      console.error('Error in POST /api/transactions:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.delete('/api/transactions/:id', (req, res) => {
    try {
      const ok = db.deleteTransaction(req.params.id);
      res.json({ success: ok });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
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
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Settings
  app.get('/api/settings', (req, res) => {
    try {
      const settings = db.getSettings();
      res.json({ success: true, settings });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/settings', (req, res) => {
    try {
      const updated = db.updateSettings(req.body);
      res.json({ success: true, settings: updated });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Stats
  app.get('/api/stats', (req, res) => {
    try {
      const stats = db.getStats();
      res.json({ success: true, stats });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });
=======
/**
 * Traditional long-running Node server, used for local dev (`npm run dev`)
 * and for hosting this app outside Vercel (Docker, a VPS, etc. via
 * `npm run build` + `npm start`). On Vercel, api/index.ts is the entry
 * point instead and this file is never invoked.
 */
async function startServer() {
  const app = createApiApp();
>>>>>>> master

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Digital Baki Khata server running on port ${PORT}`);
  });
}

startServer();
