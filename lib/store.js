
import fs from 'node:fs';
import path from 'node:path';
import { nowIso } from './utils.js';

const dataDir = path.join(process.cwd(), 'data');

function file(name) {
  return path.join(dataDir, name);
}

export function ensureDataFiles() {
  fs.mkdirSync(dataDir, { recursive: true });
  const defaults = {
    'leads.json': [],
    'manual-send-queue.json': [],
    'replies.json': [],
    'search-artifacts.json': [],
    'api-usage.json': {
      dayKey: '',
      dayCount: 0,
      minuteKey: '',
      minuteCount: 0,
      totalCount: 0,
      updatedAt: nowIso()
    }
  };
  for (const [name, value] of Object.entries(defaults)) {
    const full = file(name);
    if (!fs.existsSync(full)) {
      fs.writeFileSync(full, JSON.stringify(value, null, 2), 'utf8');
    }
  }
}

export function readJson(name, fallback) {
  ensureDataFiles();
  const full = file(name);
  if (!fs.existsSync(full)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch {
    return fallback;
  }
}

export function writeJson(name, value) {
  ensureDataFiles();
  fs.writeFileSync(file(name), JSON.stringify(value, null, 2), 'utf8');
}

export function getLeads() {
  return readJson('leads.json', []);
}

export function saveLeads(leads) {
  writeJson('leads.json', leads);
}

export function upsertLead(lead) {
  const leads = getLeads();
  const idx = leads.findIndex((x) => x.id === lead.id);
  if (idx >= 0) {
    leads[idx] = { ...leads[idx], ...lead, updatedAt: nowIso() };
  } else {
    leads.push({ ...lead, createdAt: lead.createdAt || nowIso(), updatedAt: nowIso() });
  }
  saveLeads(leads);
}

export function getManualQueue() {
  return readJson('manual-send-queue.json', []);
}

export function saveManualQueue(queue) {
  writeJson('manual-send-queue.json', queue);
}

export function getReplies() {
  return readJson('replies.json', []);
}

export function saveReply(reply) {
  const replies = getReplies();
  replies.push(reply);
  writeJson('replies.json', replies);
}

export function getSearchArtifacts() {
  return readJson('search-artifacts.json', []);
}

export function saveSearchArtifacts(items) {
  writeJson('search-artifacts.json', items);
}

export function getApiUsage() {
  return readJson('api-usage.json', {});
}

export function saveApiUsage(usage) {
  writeJson('api-usage.json', usage);
}
