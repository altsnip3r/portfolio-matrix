import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const PUBLIC_DIR = path.join(__dirname, 'public');

const INDEX_CANDIDATES = [
  path.join(PUBLIC_DIR, 'index.html'),
  path.join(__dirname, 'index.html'),
  path.join(process.cwd(), 'public', 'index.html'),
];

const INDEX_FILE = INDEX_CANDIDATES.find((candidate) => fs.existsSync(candidate));

const BLOCKED_PATHS = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
]);

app.use((req, res, next) => {
  const normalized = path.posix.normalize(req.path);
  if (
    BLOCKED_PATHS.has(normalized) ||
    normalized.startsWith('/node_modules') ||
    normalized.startsWith('/.git') ||
    normalized.startsWith('/.vscode')
  ) {
    return res.status(404).send('Not found');
  }
  next();
});

app.use(express.static(PUBLIC_DIR, { dotfiles: 'ignore' }));

app.use((req, res, next) => {
  if (req.method === 'GET' && INDEX_FILE) {
    return res.sendFile(INDEX_FILE);
  }
  next();
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
