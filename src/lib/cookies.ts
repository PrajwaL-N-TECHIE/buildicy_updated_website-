export type CookieConsentStatus = "accepted" | "essential";

export interface BuildicyAttribution {
  visitor_id: string;
  first_landing_page: string;
  first_seen_at: string;
  last_page: string;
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
  visit_count: number;
  timezone: string | null;
  language: string | null;
}

export interface LeadContextCookie {
  selected_industry?: string;
  selected_package?: string;
  market?: string;
  updated_at?: string;
}

export const CONSENT_COOKIE_NAME = "buildicy_cookie_consent";
export const VISITOR_ID_COOKIE_NAME = "buildicy_vid";
export const ATTRIBUTION_COOKIE_NAME = "buildicy_attribution";
export const LEAD_CONTEXT_COOKIE_NAME = "buildicy_lead_context";

const ONE_DAY_SEC = 24 * 60 * 60;
const CONSENT_EVENT_NAME = "buildicy:cookie-consent-changed";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function generateVisitorId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `v_${crypto.randomUUID()}`;
  }
  return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getCookieDomainAttr(): string {
  if (!isBrowser()) return "";
  const host = window.location.hostname || "";
  if (!host || host === "localhost" || host === "127.0.0.1") return "";
  const parts = host.split(".");
  if (parts.length >= 2) {
    return `; domain=.${parts.slice(-2).join(".")}`;
  }
  return "";
}

export function getCookie(name: string): string | null {
  if (!isBrowser()) return null;
  try {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]*)`));
    return match?.[1] ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}

export function setCookie(name: string, value: string, maxAgeDays: number): void {
  if (!isBrowser()) return;
  try {
    const maxAgeSec = Math.max(0, Math.round(maxAgeDays * ONE_DAY_SEC));
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSec}; SameSite=Lax${secure}${getCookieDomainAttr()}`;
  } catch {
    // Ignore storage/cookie restrictions
  }
}

export function deleteCookie(name: string): void {
  if (!isBrowser()) return;
  try {
    const domain = getCookieDomainAttr();
    document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
    if (domain) {
      document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax${domain}`;
    }
  } catch {
    // Ignore
  }
}

export function getCookieConsent(): CookieConsentStatus | null {
  const fromCookie = getCookie(CONSENT_COOKIE_NAME);
  if (fromCookie === "accepted" || fromCookie === "essential") return fromCookie;
  if (isBrowser()) {
    try {
      const stored = window.localStorage.getItem(CONSENT_COOKIE_NAME);
      if (stored === "accepted" || stored === "essential") return stored;
    } catch {
      // Ignore
    }
  }
  return null;
}

export function setCookieConsent(status: CookieConsentStatus): void {
  setCookie(CONSENT_COOKIE_NAME, status, 180);
  if (isBrowser()) {
    try {
      window.localStorage.setItem(CONSENT_COOKIE_NAME, status);
    } catch {
      // Ignore
    }
    if (status === "essential") {
      clearNonEssentialCookies();
    } else {
      initCookieCapture();
    }
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT_NAME, { detail: status }));
  }
}

export function subscribeCookieConsent(cb: (status: CookieConsentStatus | null) => void): () => void {
  if (!isBrowser()) return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<CookieConsentStatus>;
    cb(custom.detail ?? getCookieConsent());
  };
  window.addEventListener(CONSENT_EVENT_NAME, handler);
  return () => window.removeEventListener(CONSENT_EVENT_NAME, handler);
}

export function clearNonEssentialCookies(): void {
  deleteCookie(VISITOR_ID_COOKIE_NAME);
  deleteCookie(ATTRIBUTION_COOKIE_NAME);
  deleteCookie(LEAD_CONTEXT_COOKIE_NAME);
  deleteCookie("zqpx_visitor_email");
  if (isBrowser()) {
    try {
      window.localStorage.removeItem(ATTRIBUTION_COOKIE_NAME);
      window.localStorage.removeItem(LEAD_CONTEXT_COOKIE_NAME);
      window.localStorage.removeItem("zqpx_visitor_email");
      window.sessionStorage.removeItem("zqpx_visitor_email");
    } catch {
      // Ignore
    }
  }
}

function getQueryParam(params: URLSearchParams, key: string): string | null {
  const val = params.get(key);
  return val && val.trim() ? val.trim() : null;
}

function sanitizePath(): string {
  if (!isBrowser()) return "/";
  return `${window.location.pathname}${window.location.hash || ""}`;
}

export function getCapturedAttribution(): BuildicyAttribution | null {
  const raw = getCookie(ATTRIBUTION_COOKIE_NAME);
  if (raw) {
    try {
      return JSON.parse(raw) as BuildicyAttribution;
    } catch {
      // Fall through to localStorage
    }
  }
  if (isBrowser()) {
    try {
      const ls = window.localStorage.getItem(ATTRIBUTION_COOKIE_NAME);
      if (ls) return JSON.parse(ls) as BuildicyAttribution;
    } catch {
      // Ignore
    }
  }
  return null;
}

export function initCookieCapture(): BuildicyAttribution | null {
  if (!isBrowser()) return null;
  if (getCookieConsent() === "essential") return null;

  const existing = getCapturedAttribution();
  let visitorId = getCookie(VISITOR_ID_COOKIE_NAME) || existing?.visitor_id || "";
  if (!visitorId) {
    visitorId = generateVisitorId();
  }
  setCookie(VISITOR_ID_COOKIE_NAME, visitorId, 180);

  const params = new URLSearchParams(window.location.search);
  const nowIso = new Date().toISOString();
  const currentPath = sanitizePath();

  let externalReferrer: string | null = existing?.referrer || null;
  if (!externalReferrer && document.referrer) {
    try {
      const refUrl = new URL(document.referrer);
      if (refUrl.hostname !== window.location.hostname) {
        externalReferrer = document.referrer;
      }
    } catch {
      externalReferrer = document.referrer;
    }
  }

  let tz: string | null = null;
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    tz = null;
  }

  const attribution: BuildicyAttribution = {
    visitor_id: visitorId,
    first_landing_page: existing?.first_landing_page || currentPath,
    first_seen_at: existing?.first_seen_at || nowIso,
    last_page: currentPath,
    last_seen_at: nowIso,
    referrer: externalReferrer,
    utm_source: getQueryParam(params, "utm_source") ?? existing?.utm_source ?? null,
    utm_medium: getQueryParam(params, "utm_medium") ?? existing?.utm_medium ?? null,
    utm_campaign: getQueryParam(params, "utm_campaign") ?? existing?.utm_campaign ?? null,
    utm_term: getQueryParam(params, "utm_term") ?? existing?.utm_term ?? null,
    utm_content: getQueryParam(params, "utm_content") ?? existing?.utm_content ?? null,
    gclid: getQueryParam(params, "gclid") ?? existing?.gclid ?? null,
    fbclid: getQueryParam(params, "fbclid") ?? existing?.fbclid ?? null,
    msclkid: getQueryParam(params, "msclkid") ?? existing?.msclkid ?? null,
    li_fat_id: getQueryParam(params, "li_fat_id") ?? existing?.li_fat_id ?? null,
    visit_count: (existing?.visit_count || 0) + 1,
    timezone: tz,
    language: navigator.language || null,
  };

  const serialized = JSON.stringify(attribution);
  setCookie(ATTRIBUTION_COOKIE_NAME, serialized, 90);
  try {
    window.localStorage.setItem(ATTRIBUTION_COOKIE_NAME, serialized);
  } catch {
    // Ignore
  }

  sendServerTelemetry({
    type: "pageview",
    event_name: "page_view",
    visitor_id: visitorId,
    page: currentPath,
    consent: getCookieConsent() ?? "implicit",
    attribution,
    lead_context: getLeadPreference(),
  });

  return attribution;
}

function sendServerTelemetry(body: Record<string, unknown>): void {
  if (!isBrowser()) return;
  if (window.location.pathname.startsWith("/admin")) return;
  if (typeof fetch !== "function") return;
  if (typeof process !== "undefined" && (process as any).env?.VITEST) return;

  try {
    void fetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...body,
        user_agent: navigator.userAgent || null,
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore network beacon errors
  }
}

export function saveLeadPreference(partial: Partial<LeadContextCookie>): void {
  if (!isBrowser()) return;
  if (getCookieConsent() === "essential") return;

  let current: LeadContextCookie = {};
  const raw = getCookie(LEAD_CONTEXT_COOKIE_NAME);
  if (raw) {
    try {
      current = JSON.parse(raw) as LeadContextCookie;
    } catch {
      current = {};
    }
  }
  const next: LeadContextCookie = {
    ...current,
    ...partial,
    updated_at: new Date().toISOString(),
  };
  setCookie(LEAD_CONTEXT_COOKIE_NAME, JSON.stringify(next), 30);

  const attr = getCapturedAttribution();
  if (attr?.visitor_id) {
    sendServerTelemetry({
      type: "consent",
      event_name: "lead_preference_updated",
      visitor_id: attr.visitor_id,
      page: sanitizePath(),
      consent: getCookieConsent() ?? "implicit",
      attribution: attr,
      lead_context: next,
    });
  }
}

export function getLeadPreference(): LeadContextCookie | null {
  const raw = getCookie(LEAD_CONTEXT_COOKIE_NAME);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as LeadContextCookie;
  } catch {
    return null;
  }
}

export function identifyPixelVisitor(email: string): void {
  if (!isBrowser() || !email) return;
  if (getCookieConsent() === "essential") return;

  const normalized = email.trim().toLowerCase();
  try {
    const zqpx = (window as any).zqpx;
    if (typeof zqpx === "function") {
      zqpx("identify", normalized);
    }
  } catch {
    // Ignore pixel errors
  }

  const attr = getCapturedAttribution();
  sendServerTelemetry({
    type: "identify",
    event_name: "identify",
    visitor_id: attr?.visitor_id || getCookie(VISITOR_ID_COOKIE_NAME) || "unknown",
    email: normalized,
    page: sanitizePath(),
    consent: getCookieConsent() ?? "implicit",
    attribution: attr,
    lead_context: getLeadPreference(),
  });
}

export function trackPixelEvent(
  eventName: string,
  properties?: Record<string, unknown>
): void {
  if (!isBrowser() || !eventName) return;
  if (getCookieConsent() === "essential") return;

  const attr = getCapturedAttribution();
  const consent = getCookieConsent();
  const enrichedProps = {
    ...properties,
    visitor_id: attr?.visitor_id ?? null,
    first_landing_page: attr?.first_landing_page ?? null,
    first_utm_source: attr?.utm_source ?? null,
    first_utm_medium: attr?.utm_medium ?? null,
    first_utm_campaign: attr?.utm_campaign ?? null,
    first_referrer: attr?.referrer ?? null,
    cookie_consent: consent ?? "implicit",
  };
  try {
    const zqpx = (window as any).zqpx;
    if (typeof zqpx === "function") {
      zqpx("track", eventName, enrichedProps);
    }
  } catch {
    // Ignore pixel errors
  }

  if (attr?.visitor_id) {
    sendServerTelemetry({
      type: "event",
      event_name: eventName,
      visitor_id: attr.visitor_id,
      page: sanitizePath(),
      consent: consent ?? "implicit",
      attribution: attr,
      lead_context: getLeadPreference(),
      properties: enrichedProps,
    });
  }
}

export function formatAttributionSummary(): string {
  const attr = getCapturedAttribution();
  const consent = getCookieConsent() || "not_set";
  if (!attr) {
    return `Cookie Consent: ${consent}`;
  }

  const parts: string[] = [
    `Visitor ID: ${attr.visitor_id}`,
    `Landing: ${attr.first_landing_page}`,
    `Page Views: ${attr.visit_count}`,
    `Consent: ${consent}`,
  ];

  if (attr.utm_source || attr.utm_medium || attr.utm_campaign) {
    parts.push(
      `UTM: ${[attr.utm_source, attr.utm_medium, attr.utm_campaign].filter(Boolean).join(" / ")}`
    );
  }
  if (attr.gclid) parts.push(`gclid: ${attr.gclid}`);
  if (attr.fbclid) parts.push(`fbclid: ${attr.fbclid}`);
  if (attr.li_fat_id) parts.push(`li_fat_id: ${attr.li_fat_id}`);
  if (attr.referrer) parts.push(`Referrer: ${attr.referrer}`);

  return parts.join(" | ");
}
