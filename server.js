
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { loadEnv } from './lib/env.js';
import { ensureDataFiles, getManualQueue, saveManualQueue, getReplies, getLeads } from './lib/store.js';
import { processManualReply } from './crm/reply-intake.js';
import { getApiUsage } from './lib/store.js';
import { getLimits } from './config/limits.js';

loadEnv();
ensureDataFiles();
const publicDir = path.join(process.cwd(), 'public');

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data, null, 2));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => raw += chunk);
    req.on('end', () => {
      try { resolve(JSON.parse(raw || '{}')); } catch { resolve({}); }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/') {
    const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }
  if (req.method === 'GET' && url.pathname === '/api/health') {
    sendJson(res, 200, { ok: true, version: '8.0.0' });
    return;
  }
  if (req.method === 'GET' && url.pathname === '/api/manual-queue') {
    sendJson(res, 200, getManualQueue());
    return;
  }
  if (req.method === 'GET' && url.pathname === '/api/replies') {
    sendJson(res, 200, getReplies());
    return;
  }
  if (req.method === 'GET' && url.pathname === '/api/env') {
    sendJson(res, 200, {
      hasOpenAI: Boolean(process.env.OPENAI_API_KEY),
      hasGoogleMaps: Boolean(process.env.GOOGLE_MAPS_API_KEY),
      limits: getLimits(),
      apiUsage: getApiUsage(),
      leads: getLeads().length
    });
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/queue/status') {
    const body = await readBody(req);
    const queue = getManualQueue();
    const idx = queue.findIndex((x) => x.id === body.id);
    if (idx === -1) return sendJson(res, 404, { ok: false, error: 'lead_not_found' });
    queue[idx].status = body.status || queue[idx].status;
    saveManualQueue(queue);
    sendJson(res, 200, { ok: true, item: queue[idx] });
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/reply-intake') {
    const body = await readBody(req);
    const result = processManualReply(body);
    sendJson(res, 200, result);
    return;
  }
  sendJson(res, 404, { ok: false, error: 'not_found' });
});

const port = Number(process.env.PORT || 3000);
server.listen(port, () => console.log(`Dashboard: http://localhost:${port}`));
