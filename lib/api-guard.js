
import { getApiUsage, saveApiUsage } from './store.js';
import { nowIso } from './utils.js';
import { getLimits } from '../config/limits.js';

function keysFromDate(date = new Date()) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  return {
    dayKey: `${y}-${m}-${d}`,
    minuteKey: `${y}-${m}-${d}T${hh}:${mm}`
  };
}

function normalizedUsage() {
  const current = getApiUsage();
  const keys = keysFromDate();
  const usage = {
    dayKey: current.dayKey || keys.dayKey,
    dayCount: current.dayCount || 0,
    minuteKey: current.minuteKey || keys.minuteKey,
    minuteCount: current.minuteCount || 0,
    totalCount: current.totalCount || 0,
    updatedAt: current.updatedAt || nowIso()
  };
  if (usage.dayKey !== keys.dayKey) {
    usage.dayKey = keys.dayKey;
    usage.dayCount = 0;
  }
  if (usage.minuteKey !== keys.minuteKey) {
    usage.minuteKey = keys.minuteKey;
    usage.minuteCount = 0;
  }
  return usage;
}

export function canUseGoogleRequest() {
  const limits = getLimits();
  const usage = normalizedUsage();
  if (usage.dayCount >= limits.maxRequestsPerDay) {
    return { ok: false, reason: 'DAY_LIMIT', usage, limits };
  }
  if (usage.minuteCount >= limits.maxRequestsPerMinute) {
    return { ok: false, reason: 'MINUTE_LIMIT', usage, limits };
  }
  return { ok: true, usage, limits };
}

export function registerGoogleRequest() {
  const usage = normalizedUsage();
  usage.dayCount += 1;
  usage.minuteCount += 1;
  usage.totalCount += 1;
  usage.updatedAt = nowIso();
  saveApiUsage(usage);
  return usage;
}
