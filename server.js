import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

// Serve images directory explicitly
app.use('/images', express.static(path.join(__dirname, 'images')));

// Block direct access to server/config files while allowing other static assets
const blockedFiles = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/CNAME',
  '/README.md',
]);

app.use((req, res, next) => {
  if (
    blockedFiles.has(req.path) ||
    req.path.startsWith('/node_modules') ||
    req.path.split('/').some((seg) => seg.startsWith('.') && seg.length > 1)
  ) {
    return res.status(404).end();
  }
  next();
});

// Serve static assets from root
app.use(express.static(__dirname, { index: 'index.html' }));

// Fallback to index.html for client-side routes
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
