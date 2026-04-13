
export function generateYahooQueries({ niches, areas }) {
  const out = [];
  for (const area of areas) {
    for (const niche of niches) {
      for (const keyword of niche.keywordsJa.slice(0, 1)) {
        const q = `${area} ${keyword}`;
        out.push({
          area,
          niche: niche.key,
          query: q,
          url: `https://search.yahoo.co.jp/search?p=${encodeURIComponent(q)}`
        });
      }
    }
  }
  return out;
}
