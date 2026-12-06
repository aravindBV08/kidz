import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './lib/config.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middleware/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
export const app = express();

app.get('/', (_req, res) => {
  res.json({
    message: 'Koushik Kidzz Playing Zone API is running!',
    status: 'success',
    health: '/health'
  });
});

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.clientOrigins }));
app.use(express.json({ limit: '50kb' }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 240, standardHeaders: true, legacyHeaders: false }));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api', routes);
// GLB + audio (swap for Cloudinary/S3 + CDN by setting VITE_ASSET_BASE on the client)
app.use('/assets', express.static(path.resolve(here, '../public/assets'), { maxAge: '7d' }));

app.use(notFound);
app.use(errorHandler);
