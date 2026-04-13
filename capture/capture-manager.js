
import { TARGET_AREAS, TARGET_NICHES } from '../config/markets.js';
import { searchPlacesByText } from '../connectors/google-maps/search.js';
import { generateYahooQueries } from '../connectors/yahoo/search.js';
import { extractWebsiteContacts } from '../connectors/websites/extract.js';
import { makeLeadId, uniqBy, nowIso } from '../lib/utils.js';
import { upsertLead, saveSearchArtifacts } from '../lib/store.js';
import { scoreLead } from '../scoring/score-engine.js';
import { chooseBestChannel, buildFirstMessage, buildBackupMessage } from '../outreach/message-generator.js';
import { getLimits } from '../config/limits.js';

function nicheForKeyword(keyword) {
  return TARGET_NICHES.find((n) => n.keywordsJa.includes(keyword));
}

function demoFallbackLeads() {
  return [
    {
      source: 'demo',
      businessName: 'Nail Salon Sakura',
      city: 'Shibuya',
      websiteUrl: 'https://example.com',
      instagramUrl: 'https://instagram.com/nailsakura',
      nicheKey: 'nail',
      nicheLabelRu: 'маникюрный салон',
      nicheLabelJa: 'ネイルサロン',
      address: 'Shibuya, Tokyo'
    },
    {
      source: 'demo',
      businessName: 'Lash Atelier M',
      city: 'Shinjuku',
      websiteUrl: 'https://example.org',
      instagramUrl: 'https://instagram.com/lashatelierm',
      nicheKey: 'eyelash',
      nicheLabelRu: 'салон наращивания ресниц',
      nicheLabelJa: 'まつげサロン',
      address: 'Shinjuku, Tokyo'
    }
  ];
}

async function enrichAndFinalize(baseLead) {
  const contacts = await extractWebsiteContacts(baseLead.websiteUrl);
  const lead = {
    ...baseLead,
    instagramUrl: contacts.instagramUrl || baseLead.instagramUrl || '',
    lineUrl: contacts.lineUrl || baseLead.lineUrl || '',
    email: contacts.email || baseLead.email || '',
    contactFormUrl: contacts.contactFormUrl || baseLead.contactFormUrl || '',
    id: makeLeadId(baseLead),
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
  lead.bestChannel = chooseBestChannel(lead);
  const scoring = scoreLead(lead);
  lead.score = scoring.score;
  lead.scoreReasons = scoring.reasons;
  lead.firstMessage = buildFirstMessage(lead);
  lead.backupMessage = buildBackupMessage(lead);
  lead.status = 'ready_for_manual_send';
  return lead;
}

export async function captureTokyoLeads() {
  const captures = [];
  const limits = getLimits();
  const yahooQueries = generateYahooQueries({ niches: TARGET_NICHES, areas: TARGET_AREAS });
  saveSearchArtifacts(yahooQueries);

  const googleApiKey = process.env.GOOGLE_MAPS_API_KEY || '';
  let mode = googleApiKey ? 'live' : 'fallback';
  const notes = [];

  if (googleApiKey) {
    outer:
    for (const area of TARGET_AREAS) {
      for (const niche of TARGET_NICHES) {
        for (const keyword of niche.keywordsJa.slice(0, 1)) {
          if (captures.length >= limits.maxLeadsPerDay) {
            notes.push('lead_limit_reached');
            break outer;
          }
          const query = `${area} ${keyword}`;
          const result = await searchPlacesByText(query);
          if (result.mode === 'blocked') {
            mode = 'guard_blocked';
            notes.push(`google_guard:${result.reason}`);
            break outer;
          }
          if (result.mode === 'error') {
            notes.push(result.error);
            continue;
          }
          for (const item of result.items) {
            const nicheMeta = nicheForKeyword(keyword);
            const enriched = await enrichAndFinalize({
              ...item,
              city: area,
              nicheKey: nicheMeta?.key || '',
              nicheLabelRu: nicheMeta?.labelRu || '',
              nicheLabelJa: keyword
            });
            captures.push(enriched);
            upsertLead(enriched);
            if (captures.length >= limits.maxLeadsPerDay) break;
          }
        }
      }
    }
  }

  if (captures.length === 0) {
    for (const item of demoFallbackLeads()) {
      const enriched = await enrichAndFinalize(item);
      captures.push(enriched);
      upsertLead(enriched);
    }
    notes.push('demo_fallback_used');
  }

  const deduped = uniqBy(captures, (x) => `${x.businessName}|${x.city}|${x.websiteUrl || ''}`);
  return { captures: deduped, yahooQueries, mode, notes };
}
