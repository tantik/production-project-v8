
import fs from 'node:fs';
import path from 'node:path';
import { getManualQueue } from '../lib/store.js';
import { escapeCsv } from '../lib/utils.js';

const queue = getManualQueue();
const headers = ['id', 'businessName', 'city', 'nicheLabelRu', 'bestChannel', 'instagramUrl', 'websiteUrl', 'lineUrl', 'email', 'score', 'message', 'status'];
const lines = [headers.join(',')];

for (const row of queue) {
  lines.push(headers.map((h) => escapeCsv(row[h] ?? '')).join(','));
}

const out = path.join(process.cwd(), 'data', 'manual-send-queue.csv');
fs.writeFileSync(out, lines.join('\n'), 'utf8');
console.log(`✅ CSV exported: ${out}`);
