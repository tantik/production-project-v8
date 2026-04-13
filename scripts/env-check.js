
import { loadEnv } from '../lib/env.js';
import { getLimits } from '../config/limits.js';

loadEnv();
const limits = getLimits();

console.log(JSON.stringify({
  hasOpenAI: Boolean(process.env.OPENAI_API_KEY),
  hasGoogleMaps: Boolean(process.env.GOOGLE_MAPS_API_KEY),
  port: Number(process.env.PORT || 3000),
  maxManualLeadsPerDay: limits.maxLeadsPerDay,
  minLeadScore: limits.minLeadScore,
  maxRequestsPerDay: limits.maxRequestsPerDay,
  maxRequestsPerMinute: limits.maxRequestsPerMinute
}, null, 2));
