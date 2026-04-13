
import { loadEnv } from '../lib/env.js';
import { captureTokyoLeads } from '../capture/capture-manager.js';
import { buildManualQueue } from '../operator/manual-queue.js';

loadEnv();
const result = await captureTokyoLeads();
buildManualQueue(result.captures);
console.log('✅ demo seeded');
