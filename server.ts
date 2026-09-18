import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { createApiApp } from './server/app';

dotenv.config();

const PORT = 3000;

/**
 * Traditional long-running Node server, used for local dev (`npm run dev`)
 * and for hosting this app outside Vercel (Docker, a VPS, etc. via
 * `npm run build` + `npm start`). On Vercel, api/index.ts is the entry
 * point instead and this file is never invoked.
 */
async function startServer() {
  const app = createApiApp();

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
