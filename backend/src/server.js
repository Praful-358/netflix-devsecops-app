import express from 'express';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = Number(process.env.PORT || 3000);
const environment = process.env.APP_ENV || 'development';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => res.status(200).json({ status: 'ok', environment, timestamp: new Date().toISOString() }));
app.get('/api/catalog', (_req, res) => res.json([
  { id: 1, title: 'The Last Horizon', genre: 'Sci-fi thriller' },
  { id: 2, title: 'City of Shadows', genre: 'Crime drama' },
  { id: 3, title: 'Wild Frontier', genre: 'Adventure' }
]));

const publicDir = path.resolve(__dirname, '../public');
app.use(express.static(publicDir));
app.get('*', (_req, res) => res.sendFile(path.join(publicDir, 'index.html')));

app.listen(port, '0.0.0.0', () => console.log(`StreamFlix API listening on ${port} (${environment})`));
