import { onRequestGet as chatGet, onRequestPost as chatPost } from '../functions/api/guide.js';
import { onRequestGet as contactGet, onRequestPost as contactPost } from '../functions/api/contact.js';
import { onRequestGet as imageGet, onRequestPost as imagePost } from '../functions/api/image.js';
import { onRequestGet as visionGet, onRequestPost as visionPost } from '../functions/api/vision.js';
import { onRequestGet as websiteGet, onRequestPost as websitePost } from '../functions/api/website.js';
import { onRequestGet as projectGet, onRequestPost as projectPost } from '../functions/api/project.js';

const routes = {
  '/api/chat': { GET: chatGet, POST: chatPost },
  '/api/guide': { GET: chatGet, POST: chatPost },
  '/api/contact': { GET: contactGet, POST: contactPost },
  '/api/image': { GET: imageGet, POST: imagePost },
  '/api/vision': { GET: visionGet, POST: visionPost },
  '/api/website': { GET: websiteGet, POST: websitePost },
  '/api/project': { GET: projectGet, POST: projectPost }
};

const hits = new Map();
const LIMITS = {
  '/api/chat': { max: 20, windowMs: 10 * 60 * 1000 },
  '/api/guide': { max: 20, windowMs: 10 * 60 * 1000 },
  '/api/vision': { max: 8, windowMs: 10 * 60 * 1000 },
  '/api/image': { max: 6, windowMs: 10 * 60 * 1000 },
  '/api/website': { max: 8, windowMs: 10 * 60 * 1000 },
  '/api/project': { max: 12, windowMs: 10 * 60 * 1000 },
  '/api/contact': { max: 6, windowMs: 10 * 60 * 1000 }
};

function clientIp(request) {
  return request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
}

function rateLimited(request, path) {
  const rule = LIMITS[path];
  if (!rule || request.method !== 'POST') return false;
  const now = Date.now();
  const key = `${clientIp(request)}:${path}`;
  const recent = (hits.get(key) || []).filter((time) => now - time < rule.windowMs);
  if (recent.length >= rule.max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 4000) {
    for (const [stored, times] of hits) {
      if (!times.some((time) => now - time < rule.windowMs)) hits.delete(stored);
    }
  }
  return false;
}

function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

async function serveAsset(request, env) {
  const asset = await env.ASSETS.fetch(request);
  if (asset.status !== 404) return asset;
  const accept = request.headers.get('accept') || '';
  if (request.method === 'GET' && accept.includes('text/html')) {
    return env.ASSETS.fetch(new Request(new URL('/index.html', request.url), request));
  }
  return asset;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const route = routes[url.pathname];
    if (!route) {
      if (url.pathname.startsWith('/api/')) return Response.json({ error: 'Not found' }, { status: 404 });
      return serveAsset(request, env);
    }
    if (request.method === 'POST' && !sameOrigin(request)) {
      return Response.json({ error: 'Cross-site requests are not allowed' }, { status: 403 });
    }
    if (rateLimited(request, url.pathname)) {
      return Response.json({ error: 'Too many requests. Please wait a few minutes.' }, { status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } });
    }
    const handler = route[request.method];
    if (!handler) return Response.json({ error: 'Use POST' }, { status: 405 });
    return handler({ request, env });
  }
};
