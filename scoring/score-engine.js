
export function scoreLead(lead) {
  let score = 30;
  const reasons = [];

  if (lead.instagramUrl) { score += 30; reasons.push('instagram_found'); }
  if (lead.websiteUrl) { score += 15; reasons.push('website_found'); }
  if (lead.lineUrl) { score += 10; reasons.push('line_found'); }
  if (lead.contactFormUrl || lead.email) { score += 10; reasons.push('contact_found'); }
  if (lead.userRatingCount && lead.userRatingCount > 5) { score += 5; reasons.push('active_business'); }
  if (lead.address) { score += 5; reasons.push('address_found'); }
  if (lead.nicheKey) { score += 10; reasons.push('target_niche'); }

  return {
    score: Math.min(100, score),
    reasons
  };
}
