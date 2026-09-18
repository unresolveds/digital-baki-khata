import { createApiApp } from '../server/app';

// Vercel routes every request under /api/* here via the rewrite in
// vercel.json. Express apps are valid (req, res) request handlers, so no
// extra adapter is needed — Vercel's Node runtime invokes this directly.
export default createApiApp();
