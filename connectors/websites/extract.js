
function findFirst(text, regex) {
  const m = text.match(regex);
  return m ? m[1] || m[0] : '';
}

export async function extractWebsiteContacts(websiteUrl) {
  if (!websiteUrl) {
    return { instagramUrl: '', lineUrl: '', email: '', contactFormUrl: '' };
  }
  try {
    const res = await fetch(websiteUrl, { redirect: 'follow' });
    if (!res.ok) throw new Error(`website_${res.status}`);
    const html = await res.text();

    const instagramUrl = findFirst(html, /https?:\/\/(?:www\.)?instagram\.com\/[^"'\s<)]+/i);
    const lineUrl = findFirst(html, /https?:\/\/(?:lin\.ee|line\.me)\/[^"'\s<)]+/i);
    const email = findFirst(html, /([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/i);

    let contactFormUrl = '';
    const hrefMatch = html.match(/href=["']([^"']+)["'][^>]*>(?:[^<]{0,40})(お問い合わせ|contact|ご予約)/i);
    if (hrefMatch) contactFormUrl = hrefMatch[1];

    return { instagramUrl, lineUrl, email, contactFormUrl };
  } catch {
    return { instagramUrl: '', lineUrl: '', email: '', contactFormUrl: '' };
  }
}
