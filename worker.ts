import rawForums from './src/data/forums.json';
import { getActiveForums } from './src/lib/matcher.ts';
import {
  createGeminiClient,
  handleLocalizeForumsRequest,
  handleMatchRequest,
} from './src/lib/routingService.ts';
import type { ForumEntry } from './src/lib/types.ts';

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface WorkerEnv {
  GEMINI_API_KEY?: string;
  ASSETS: AssetsBinding;
}

const ACTIVE_FORUMS: ForumEntry[] = getActiveForums(rawForums as ForumEntry[]);
const MAX_BODY_BYTES = 64 * 1024;

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  const contentLength = Number(request.headers.get('content-length') || '0');
  if (contentLength > MAX_BODY_BYTES) {
    return null;
  }

  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    return null;
  }

  if (!text.trim()) {
    return {};
  }

  const parsed = JSON.parse(text) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {};
  }
  return parsed as Record<string, unknown>;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse({
        status: 'ok',
        aiEnabled: Boolean(createGeminiClient(env.GEMINI_API_KEY)),
      });
    }

    if (url.pathname === '/api/match' && request.method === 'POST') {
      let body: Record<string, unknown> | null;
      try {
        body = await readJsonBody(request);
      } catch {
        return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
      }
      if (body === null) {
        return jsonResponse({ error: 'Request body is too large.' }, 413);
      }

      const { status, data } = await handleMatchRequest(
        body,
        ACTIVE_FORUMS,
        env.GEMINI_API_KEY
      );
      return jsonResponse(data, status);
    }

    if (url.pathname === '/api/localize-forums' && request.method === 'POST') {
      let body: Record<string, unknown> | null;
      try {
        body = await readJsonBody(request);
      } catch {
        return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
      }
      if (body === null) {
        return jsonResponse({ error: 'Request body is too large.' }, 413);
      }

      const { status, data } = await handleLocalizeForumsRequest(
        body,
        ACTIVE_FORUMS,
        env.GEMINI_API_KEY
      );
      return jsonResponse(data, status);
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'Not found.' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
