
import { getLeads, saveLeads, saveReply, getManualQueue, saveManualQueue } from '../lib/store.js';
import { nowIso } from '../lib/utils.js';

function classify(text) {
  const t = (text || '').toLowerCase();
  if (/(詳しく|詳細|教えて|相談|興味)/i.test(text)) {
    return { intent: 'positive_interest', reason: 'asks_for_detail' };
  }
  if (/(今は|結構です|不要|大丈夫)/i.test(text)) {
    return { intent: 'soft_rejection', reason: 'polite_rejection' };
  }
  return { intent: 'unclear', reason: 'default' };
}

function nextReply(classification) {
  if (classification.intent === 'positive_interest') {
    return 'ありがとうございます。今のご予約導線を大きく変えずに、DMやサイト案内をもう少し分かりやすく整えるイメージです。必要でしたら、拝見した範囲で2〜3点ほど簡単にお伝えできます。';
  }
  if (classification.intent === 'soft_rejection') {
    return '承知しました。突然のご連絡失礼いたしました。もし今後必要になりましたら、いつでもご連絡ください。';
  }
  return 'ありがとうございます。差し支えない範囲で、現在のご予約やお問い合わせの流れについて少しだけ伺えれば、より分かりやすくお伝えできます。';
}

export function processManualReply({ leadId, channel, inboundText }) {
  const classification = classify(inboundText);
  const suggestedReply = nextReply(classification);
  const reply = {
    leadId,
    channel,
    inboundText,
    classification,
    suggestedReply,
    receivedAt: nowIso()
  };
  saveReply(reply);

  const leads = getLeads();
  const idx = leads.findIndex((x) => x.id === leadId);
  if (idx >= 0) {
    leads[idx].lastInboundReply = inboundText;
    leads[idx].replyClassification = classification;
    leads[idx].suggestedReply = suggestedReply;
    leads[idx].status = classification.intent === 'positive_interest' ? 'replied' : leads[idx].status;
    leads[idx].updatedAt = nowIso();
    saveLeads(leads);
  }

  const queue = getManualQueue();
  const qIdx = queue.findIndex((x) => x.id === leadId);
  if (qIdx >= 0) {
    queue[qIdx].status = classification.intent === 'positive_interest' ? 'replied' : queue[qIdx].status;
    saveManualQueue(queue);
  }

  return reply;
}
