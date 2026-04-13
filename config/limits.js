
import { intFromEnv } from '../lib/env.js';

export function getLimits() {
  return {
    maxRequestsPerDay: intFromEnv('MAX_REQUESTS_PER_DAY', 50),
    maxRequestsPerMinute: intFromEnv('MAX_REQUESTS_PER_MINUTE', 5),
    maxLeadsPerDay: intFromEnv('MAX_LEADS_PER_DAY', 150),
    minLeadScore: intFromEnv('MIN_LEAD_SCORE', 75),
    googleTextResultsPerQuery: intFromEnv('GOOGLE_TEXT_RESULTS_PER_QUERY', 5)
  };
}
