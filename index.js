
import { loadEnv } from './lib/env.js';
import { captureTokyoLeads } from './capture/capture-manager.js';
import { buildManualQueue } from './operator/manual-queue.js';

loadEnv();
const result = await captureTokyoLeads();
const queue = buildManualQueue(result.captures);

console.log('=== PROJECT SUMMARY ===');
console.log(JSON.stringify({
  mode: result.mode,
  notes: result.notes,
  captured: result.captures.length,
  manualQueue: queue.length,
  topLeads: queue.slice(0, 3).map((x) => ({
    businessName: x.businessName,
    city: x.city,
    bestChannel: x.bestChannel,
    score: x.score
  }))
}, null, 2));
