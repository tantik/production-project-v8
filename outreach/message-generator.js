
export function chooseBestChannel(lead) {
  if (lead.instagramUrl) return 'instagram';
  if (lead.contactFormUrl || lead.websiteUrl) return 'website';
  if (lead.lineUrl) return 'line';
  if (lead.email) return 'email';
  return 'none';
}

export function buildFirstMessage(lead) {
  const business = lead.businessName || '店舗';
  const niche = lead.nicheLabelJa || 'サロン';
  if (lead.bestChannel === 'instagram') {
    return `${business}様のInstagramを拝見し、雰囲気づくりがとても素敵だと感じました。ご予約の導線を今の世界観のまま、もう少し分かりやすく整えるお手伝いができるかもしれないと思い、ご連絡しました。ご参考までにご覧いただけましたら幸いです。`;
  }
  return `${business}様のサイトを拝見し、${niche}としてとても丁寧な印象を受けました。現在のご案内やご予約の流れを、無理のない形でもう少し分かりやすく整えるお手伝いができるかもしれないと思い、ご連絡しました。もしご関心がありましたら、短くお伝えできます。`;
}

export function buildBackupMessage(lead) {
  const business = lead.businessName || '店舗';
  return `${business}様、突然のご連絡失礼いたします。お客様から見たご予約までの流れを、今の雰囲気を崩さずに少し整理できる余地があるかもしれないと感じました。必要でしたら、拝見した範囲で簡単にお伝えいたします。`;
}
