
import { getLimits } from '../config/limits.js';
import { saveManualQueue } from '../lib/store.js';

export function buildManualQueue(captures) {
  const limits = getLimits();
  const queue = captures
    .filter((x) => x.score >= limits.minLeadScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limits.maxLeadsPerDay)
    .map((lead) => ({
      id: lead.id,
      businessName: lead.businessName,
      city: lead.city,
      nicheKey: lead.nicheKey,
      nicheLabelRu: lead.nicheLabelRu,
      bestChannel: lead.bestChannel,
      instagramUrl: lead.instagramUrl || '',
      websiteUrl: lead.websiteUrl || '',
      lineUrl: lead.lineUrl || '',
      email: lead.email || '',
      score: lead.score,
      message: lead.firstMessage,
      backupMessage: lead.backupMessage,
      status: lead.status || 'ready_for_manual_send'
    }));

  saveManualQueue(queue);
  return queue;
}
