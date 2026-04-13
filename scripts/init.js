
import { loadEnv } from '../lib/env.js';
import { ensureDataFiles } from '../lib/store.js';

loadEnv();
ensureDataFiles();
console.log('✅ init completed');
