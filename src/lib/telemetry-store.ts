export interface TelemetryEventRecord {
  id: string;
  event_name: string;
  visitor_id: string;
  email: string | null;
  page: string;
  consent: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  gclid: string | null;
  fbclid: string | null;
  referrer: string | null;
  properties: Record<string, unknown>;
  timestamp: string;
}

export interface TelemetryVisitorRecord {
  visitor_id: string;
  email: string | null;
  consent: string;
  first_landing_page: string;
  last_page: string;
  first_seen_at: string;
  last_seen_at: string;
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  gclid: string | null;
  fbclid: string | null;
  msclkid: string | null;
  li_fat_id: string | null;
  selected_industry: string | null;
  selected_package: string | null;
  visit_count: number;
  event_count: number;
  timezone: string | null;
  language: string | null;
  user_agent: string | null;
}

export interface TelemetryIngestPayload {
  type: "pageview" | "identify" | "event" | "consent";
  visitor_id: string;
  email?: string | null;
  consent?: string;
  event_name?: string;
  page?: string;
  attribution?: Partial<TelemetryVisitorRecord> | null;
  lead_context?: {
    selected_industry?: string;
    selected_package?: string;
  } | null;
  properties?: Record<string, unknown>;
  user_agent?: string | null;
}

const MAX_VISITORS = 500;
const MAX_EVENTS = 1000;
const KV_KEY = "buildicy:telemetry:v1";
const SITE_SETTINGS_KV_KEY = "buildicy:site_settings:v1";

export interface SiteSettings {
  christmasMode: boolean;
  updatedAt: string;
}

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  christmasMode: true,
  updatedAt: new Date(0).toISOString(),
};

let siteSettingsMemory: SiteSettings = { ...DEFAULT_SITE_SETTINGS };

const memoryStore: {
  visitors: Map<string, TelemetryVisitorRecord>;
  events: TelemetryEventRecord[];
} = {
  visitors: new Map(),
  events: [],
};

interface KvConfig {
  url: string;
  token: string;
}

function getKvConfig(env?: Record<string, string | undefined>): KvConfig | null {
  const url =
    env?.["KV_REST_API_URL"] ||
    env?.["UPSTASH_REDIS_REST_URL"] ||
    (typeof process !== "undefined" ? process.env["KV_REST_API_URL"] || process.env["UPSTASH_REDIS_REST_URL"] : undefined);
  const token =
    env?.["KV_REST_API_TOKEN"] ||
    env?.["UPSTASH_REDIS_REST_TOKEN"] ||
    (typeof process !== "undefined" ? process.env["KV_REST_API_TOKEN"] || process.env["UPSTASH_REDIS_REST_TOKEN"] : undefined);
  if (url && token) return { url: url.replace(/\/$/, ""), token };
  return null;
}

async function loadFromKv(kv: KvConfig): Promise<{ visitors: TelemetryVisitorRecord[]; events: TelemetryEventRecord[] } | null> {
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: string | null };
    if (!data?.result) return { visitors: [], events: [] };
    return JSON.parse(data.result) as { visitors: TelemetryVisitorRecord[]; events: TelemetryEventRecord[] };
  } catch {
    return null;
  }
}

async function saveToKv(
  kv: KvConfig,
  visitors: TelemetryVisitorRecord[],
  events: TelemetryEventRecord[]
): Promise<void> {
  try {
    await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(JSON.stringify({ visitors, events })),
    });
  } catch {
    // Non-fatal fallback to memory store
  }
}

function strOrNull(v: unknown, maxLen = 240): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t ? t.slice(0, maxLen) : null;
}

export async function recordTelemetry(
  payload: TelemetryIngestPayload,
  env?: Record<string, string | undefined>
): Promise<void> {
  const visitorId = strOrNull(payload.visitor_id, 96);
  if (!visitorId) return;

  const now = new Date().toISOString();
  const attr = payload.attribution || {};
  const existing = memoryStore.visitors.get(visitorId);

  const updated: TelemetryVisitorRecord = {
    visitor_id: visitorId,
    email: strOrNull(payload.email, 160) ?? existing?.email ?? null,
    consent: strOrNull(payload.consent, 32) ?? existing?.consent ?? "implicit",
    first_landing_page:
      existing?.first_landing_page ||
      strOrNull(attr.first_landing_page, 200) ||
      strOrNull(payload.page, 200) ||
      "/",
    last_page: strOrNull(payload.page, 200) || strOrNull(attr.last_page, 200) || existing?.last_page || "/",
    first_seen_at: existing?.first_seen_at || strOrNull(attr.first_seen_at, 40) || now,
    last_seen_at: now,
    referrer: existing?.referrer || strOrNull(attr.referrer, 300),
    utm_source: existing?.utm_source || strOrNull(attr.utm_source, 100),
    utm_medium: existing?.utm_medium || strOrNull(attr.utm_medium, 100),
    utm_campaign: existing?.utm_campaign || strOrNull(attr.utm_campaign, 120),
    utm_term: existing?.utm_term || strOrNull(attr.utm_term, 120),
    utm_content: existing?.utm_content || strOrNull(attr.utm_content, 120),
    gclid: existing?.gclid || strOrNull(attr.gclid, 120),
    fbclid: existing?.fbclid || strOrNull(attr.fbclid, 120),
    msclkid: existing?.msclkid || strOrNull(attr.msclkid, 120),
    li_fat_id: existing?.li_fat_id || strOrNull(attr.li_fat_id, 120),
    selected_industry:
      strOrNull(payload.lead_context?.selected_industry, 80) ?? existing?.selected_industry ?? null,
    selected_package:
      strOrNull(payload.lead_context?.selected_package, 120) ?? existing?.selected_package ?? null,
    visit_count: Math.max(
      existing?.visit_count || 0,
      typeof attr.visit_count === "number" ? attr.visit_count : 1
    ),
    event_count: (existing?.event_count || 0) + 1,
    timezone: strOrNull(attr.timezone, 80) ?? existing?.timezone ?? null,
    language: strOrNull(attr.language, 32) ?? existing?.language ?? null,
    user_agent: strOrNull(payload.user_agent, 220) ?? existing?.user_agent ?? null,
  };

  if (memoryStore.visitors.has(visitorId)) {
    memoryStore.visitors.delete(visitorId);
  }
  memoryStore.visitors.set(visitorId, updated);
  while (memoryStore.visitors.size > MAX_VISITORS) {
    const oldestKey = memoryStore.visitors.keys().next().value;
    if (oldestKey) memoryStore.visitors.delete(oldestKey);
    else break;
  }

  const eventRecord: TelemetryEventRecord = {
    id: `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    event_name: strOrNull(payload.event_name, 80) || payload.type,
    visitor_id: visitorId,
    email: updated.email,
    page: updated.last_page,
    consent: updated.consent,
    utm_source: updated.utm_source,
    utm_medium: updated.utm_medium,
    utm_campaign: updated.utm_campaign,
    gclid: updated.gclid,
    fbclid: updated.fbclid,
    referrer: updated.referrer,
    properties: payload.properties || {},
    timestamp: now,
  };

  memoryStore.events.unshift(eventRecord);
  if (memoryStore.events.length > MAX_EVENTS) {
    memoryStore.events.length = MAX_EVENTS;
  }

  const kv = getKvConfig(env);
  if (kv) {
    const existingKv = await loadFromKv(kv);
    const kvVisitors = new Map<string, TelemetryVisitorRecord>(
      (existingKv?.visitors || []).map((v) => [v.visitor_id, v])
    );
    const prev = kvVisitors.get(visitorId);
    kvVisitors.set(visitorId, {
      ...updated,
      visit_count: Math.max(prev?.visit_count || 0, updated.visit_count),
      event_count: Math.max(prev?.event_count || 0, updated.event_count),
      email: updated.email ?? prev?.email ?? null,
    });
    const mergedVisitors = Array.from(kvVisitors.values()).slice(-MAX_VISITORS);
    const mergedEvents = [eventRecord, ...(existingKv?.events || [])].slice(0, MAX_EVENTS);
    await saveToKv(kv, mergedVisitors, mergedEvents);
  }
}

export async function readTelemetry(env?: Record<string, string | undefined>): Promise<{
  persistence: "kv" | "memory";
  visitors: TelemetryVisitorRecord[];
  events: TelemetryEventRecord[];
}> {
  const kv = getKvConfig(env);
  if (kv) {
    const kvData = await loadFromKv(kv);
    if (kvData) {
      return {
        persistence: "kv",
        visitors: [...kvData.visitors].sort((a, b) =>
          b.last_seen_at.localeCompare(a.last_seen_at)
        ),
        events: kvData.events,
      };
    }
  }

  const visitors = Array.from(memoryStore.visitors.values()).sort((a, b) =>
    b.last_seen_at.localeCompare(a.last_seen_at)
  );
  return {
    persistence: "memory",
    visitors,
    events: [...memoryStore.events],
  };
}

export function getExpectedAdminPasscode(
  env?: Record<string, string | undefined>,
  isDev = false
): string | null {
  const configured =
    env?.["ADMIN_PANEL_PASSCODE"] ||
    (typeof process !== "undefined" ? process.env["ADMIN_PANEL_PASSCODE"] : undefined);
  if (configured && configured.trim()) return configured.trim();
  return isDev ? "buildicy-dev" : null;
}

export function clearMemoryTelemetry(): void {
  memoryStore.visitors.clear();
  memoryStore.events = [];
}

export async function readSiteSettings(
  env?: Record<string, string | undefined>
): Promise<SiteSettings & { persistence: "kv" | "memory" }> {
  const kv = getKvConfig(env);
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/get/${encodeURIComponent(SITE_SETTINGS_KV_KEY)}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: string | null };
        if (data?.result) {
          const parsed = JSON.parse(data.result) as Partial<SiteSettings>;
          if (typeof parsed.christmasMode === "boolean") {
            return {
              christmasMode: parsed.christmasMode,
              updatedAt: parsed.updatedAt || new Date().toISOString(),
              persistence: "kv",
            };
          }
        }
        return { ...siteSettingsMemory, persistence: "kv" };
      }
    } catch {
      // Fall back to memory settings
    }
  }
  return { ...siteSettingsMemory, persistence: "memory" };
}

export async function writeSiteSettings(
  christmasMode: boolean,
  env?: Record<string, string | undefined>
): Promise<SiteSettings & { persistence: "kv" | "memory" }> {
  const updated: SiteSettings = {
    christmasMode: Boolean(christmasMode),
    updatedAt: new Date().toISOString(),
  };
  siteSettingsMemory = updated;

  const kv = getKvConfig(env);
  if (kv) {
    try {
      await fetch(`${kv.url}/set/${encodeURIComponent(SITE_SETTINGS_KV_KEY)}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${kv.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(JSON.stringify(updated)),
      });
      return { ...updated, persistence: "kv" };
    } catch {
      // Non-fatal fallback to memory settings
    }
  }

  return { ...updated, persistence: "memory" };
}

export function resetSiteSettingsMemory(christmasMode = true): void {
  siteSettingsMemory = {
    christmasMode,
    updatedAt: new Date(0).toISOString(),
  };
}
