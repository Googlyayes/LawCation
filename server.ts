import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getActiveForums } from './src/lib/matcher.ts';
import {
  createGeminiClient,
  handleLocalizeForumsRequest,
  handleMatchRequest,
} from './src/lib/routingService.ts';
import type { ForumEntry } from './src/lib/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const FORUMS_PATH = path.resolve(__dirname, 'src/data/forums.json');

function loadActiveForums(): ForumEntry[] {
  const raw = fs.readFileSync(FORUMS_PATH, 'utf-8');
  const parsed = JSON.parse(raw) as ForumEntry[];
  return getActiveForums(parsed);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiEnabled: Boolean(createGeminiClient(process.env.GEMINI_API_KEY)),
    });
  });

  app.post('/api/match', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const activeForums = loadActiveForums();
    const { status, data } = await handleMatchRequest(
      body,
      activeForums,
      process.env.GEMINI_API_KEY
    );
    res.status(status).json(data);
  });

  app.post('/api/localize-forums', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const activeForums = loadActiveForums();
    const { status, data } = await handleLocalizeForumsRequest(
      body,
      activeForums,
      process.env.GEMINI_API_KEY
    );
    res.status(status).json(data);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LawCation server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
