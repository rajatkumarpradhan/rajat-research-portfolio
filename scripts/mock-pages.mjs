import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import worker from '../dist/_worker.js';

const root = new URL('../dist/', import.meta.url);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.jar': 'application/java-archive',
  '.wasm': 'application/wasm'
};

function sse(text) {
  const encoder = new TextEncoder();
  const chunks = text.match(/.{1,18}/g) || [text];
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(`data: ${JSON.stringify({ response: chunk })}\n\n`));
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    }
  });
}

const env = {
  ASSETS: {
    async fetch(request) {
      const url = new URL(request.url);
      let path = decodeURIComponent(url.pathname);
      if (path.endsWith('/')) path += 'index.html';
      const file = normalize(join(root.pathname, path));
      if (!file.startsWith(root.pathname)) return new Response('Forbidden', { status: 403 });
      try {
        const info = await stat(file);
        if (!info.isFile()) return new Response('Not found', { status: 404 });
        const body = await readFile(file);
        return new Response(body, { headers: { 'content-type': types[extname(file)] || 'application/octet-stream' } });
      } catch {
        return new Response('Not found', { status: 404 });
      }
    }
  },
  AI: {
    async run(model, input) {
      if (input?.stream) {
        const question = [...(input.messages || [])].reverse().find((message) => message.role === 'user')?.content || '';
        const reply = question.includes('Oracle') || question.includes('Rajat') || question.includes('Lucky')
          ? 'Rajat Kumar Pradhan works at Oracle with Oracle Cloud Infrastructure. His published projects are independent offline experiments, not production deployments. See [selected work](#work) and [OCI GenAI Ops Platform](https://github.com/rajatkumarpradhan/oci-genai-ops-platform).'
          : 'I can answer from the notes on this site. If a fact is not published here, I do not know it.';
        return sse(reply);
      }
      if (model.includes('flux')) return { image: '' };
      return { response: 'Mock answer' };
    }
  }
};

const server = createServer(async (req, res) => {
  const host = req.headers.host || '127.0.0.1';
  const request = new Request(`http://${host}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: req.method === 'GET' || req.method === 'HEAD' ? undefined : req,
    duplex: 'half'
  });
  const response = await worker.fetch(request, env);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  if (!response.body) { res.end(); return; }
  const reader = response.body.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    res.write(Buffer.from(value));
  }
  res.end();
});

if (process.env.NO_AI === '1') delete env.AI;
const port = Number(process.env.PORT || 8788);
server.listen(port, '127.0.0.1', () => console.log(`mock pages http://127.0.0.1:${port}`));
