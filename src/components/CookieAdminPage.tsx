import { Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Cookie,
  Database,
  Download,
  Eye,
  KeyRound,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  getBrandLogoSrc,
  saveChristmasModeToServer,
  setChristmasMode,
  syncChristmasModeFromServer,
  useChristmasMode,
} from "../lib/festive";
import { SnowflakeGlyph } from "./FestiveSnowfall";
import {
  ATTRIBUTION_COOKIE_NAME,
  CONSENT_COOKIE_NAME,
  LEAD_CONTEXT_COOKIE_NAME,
  VISITOR_ID_COOKIE_NAME,
  clearNonEssentialCookies,
  getCapturedAttribution,
  getCookie,
  getCookieConsent,
  getLeadPreference,
  initCookieCapture,
  setCookieConsent,
} from "../lib/cookies";
import type {
  TelemetryEventRecord,
  TelemetryVisitorRecord,
} from "../lib/telemetry-store";
import { Navbar } from "./Navbar";

interface LocalAuditRecord {
  name?: string;
  email?: string;
  phone?: string;
  businessName?: string;
  serviceNeeded?: string;
  market?: string;
  timestamp?: number;
  attribution?: Record<string, unknown> | null;
}

interface LocalInquiryRecord {
  client_name?: string;
  client_email?: string;
  service_needed?: string;
  message?: string;
  timestamp?: number;
  attribution?: Record<string, unknown> | null;
}

function formatDate(iso?: string | number | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return String(iso);
  }
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function CookieAdminPage() {
  const [activeTab, setActiveTab] = useState<"browser" | "server" | "setup">("browser");

  // Browser inspector state
  const [browserCookies, setBrowserCookies] = useState<{
    consent: string | null;
    visitorId: string | null;
    attribution: ReturnType<typeof getCapturedAttribution>;
    leadContext: ReturnType<typeof getLeadPreference>;
    zqpxEmail: string | null;
    zqpxAnonId: string | null;
    zqpxSessionId: string | null;
    localAudits: LocalAuditRecord[];
    localInquiries: LocalInquiryRecord[];
  }>({
    consent: null,
    visitorId: null,
    attribution: null,
    leadContext: null,
    zqpxEmail: null,
    zqpxAnonId: null,
    zqpxSessionId: null,
    localAudits: [],
    localInquiries: [],
  });

  // Site appearance (Christmas vs Normal) state
  const christmasMode = useChristmasMode();
  const [savingTheme, setSavingTheme] = useState(false);
  const [themePersistence, setThemePersistence] = useState<"kv" | "memory" | "local">("memory");
  const [themeNeedsPasscode, setThemeNeedsPasscode] = useState(false);

  // Server feed state
  const [passcode, setPasscode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [loadingServer, setLoadingServer] = useState(false);
  const [persistenceMode, setPersistenceMode] = useState<"kv" | "memory" | "unconfigured">("memory");
  const [visitors, setVisitors] = useState<TelemetryVisitorRecord[]>([]);
  const [events, setEvents] = useState<TelemetryEventRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<string>("all");

  const refreshBrowserSnapshot = useCallback(() => {
    try {
      const auditsRaw = localStorage.getItem("buildicy_audits");
      const inquiriesRaw = localStorage.getItem("buildicy_inquiries");
      setBrowserCookies({
        consent: getCookieConsent(),
        visitorId: getCookie(VISITOR_ID_COOKIE_NAME),
        attribution: getCapturedAttribution(),
        leadContext: getLeadPreference(),
        zqpxEmail: getCookie("zqpx_visitor_email") || localStorage.getItem("zqpx_visitor_email"),
        zqpxAnonId: localStorage.getItem("zqpx_anonymous_id"),
        zqpxSessionId: sessionStorage.getItem("zqpx_session_id"),
        localAudits: auditsRaw ? (JSON.parse(auditsRaw) as LocalAuditRecord[]) : [],
        localInquiries: inquiriesRaw ? (JSON.parse(inquiriesRaw) as LocalInquiryRecord[]) : [],
      });
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    refreshBrowserSnapshot();
    void syncChristmasModeFromServer();
    const saved = sessionStorage.getItem("buildicy_admin_passcode");
    if (saved) {
      setPasscode(saved);
    }
  }, [refreshBrowserSnapshot]);

  const handleToggleChristmasMode = async (nextEnabled: boolean) => {
    if (!passcode.trim()) {
      setThemeNeedsPasscode(true);
      toast.info("Enter your admin passcode to publish globally, or use Preview Locally");
      return;
    }

    setSavingTheme(true);
    const result = await saveChristmasModeToServer(nextEnabled, passcode);
    setSavingTheme(false);

    if (!result.ok) {
      setThemeNeedsPasscode(true);
      toast.error(
        result.error || "Unable to save globally — check ADMIN_PANEL_PASSCODE"
      );
      return;
    }

    sessionStorage.setItem("buildicy_admin_passcode", passcode.trim());
    setThemeNeedsPasscode(false);
    setThemePersistence(result.persistence || "memory");
    toast.success(
      nextEnabled
        ? "Christmas Edition enabled across the website"
        : "Switched to clean Normal version across the website"
    );
  };

  const fetchServerTelemetry = useCallback(
    async (code: string) => {
      if (!code.trim()) {
        toast.error("Enter the admin passcode");
        return;
      }
      setLoadingServer(true);
      try {
        const res = await fetch("/api/telemetry", {
          headers: { "x-admin-passcode": code.trim() },
        });
        const data = (await res.json().catch(() => null)) as {
          configured?: boolean;
          persistence?: "kv" | "memory";
          visitors?: TelemetryVisitorRecord[];
          events?: TelemetryEventRecord[];
          error?: string;
        } | null;

        if (res.status === 503 || data?.configured === false) {
          setPersistenceMode("unconfigured");
          setUnlocked(false);
          toast.error("Set ADMIN_PANEL_PASSCODE in server environment variables first");
          return;
        }

        if (!res.ok) {
          setUnlocked(false);
          toast.error(data?.error || "Invalid passcode");
          return;
        }

        sessionStorage.setItem("buildicy_admin_passcode", code.trim());
        setUnlocked(true);
        setPersistenceMode(data?.persistence || "memory");
        setVisitors(data?.visitors || []);
        setEvents(data?.events || []);
      } catch {
        toast.error("Unable to reach /api/telemetry");
      } finally {
        setLoadingServer(false);
      }
    },
    []
  );

  useEffect(() => {
    const saved = sessionStorage.getItem("buildicy_admin_passcode");
    if (saved && activeTab === "server" && !unlocked) {
      void fetchServerTelemetry(saved);
    }
  }, [activeTab, fetchServerTelemetry, unlocked]);

  const uniqueSources = useMemo(() => {
    const set = new Set<string>();
    visitors.forEach((v) => {
      set.add(v.utm_source || (v.referrer ? "referral" : "direct"));
    });
    return ["all", ...Array.from(set)];
  }, [visitors]);

  const filteredVisitors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visitors.filter((v) => {
      const sourceLabel = v.utm_source || (v.referrer ? "referral" : "direct");
      if (sourceFilter !== "all" && sourceLabel !== sourceFilter) return false;
      if (!q) return true;
      return [
        v.visitor_id,
        v.email,
        v.first_landing_page,
        v.last_page,
        v.utm_source,
        v.utm_campaign,
        v.referrer,
      ]
        .filter(Boolean)
        .some((f) => String(f).toLowerCase().includes(q));
    });
  }, [visitors, searchQuery, sourceFilter]);

  const identifiedCount = useMemo(
    () => visitors.filter((v) => Boolean(v.email)).length,
    [visitors]
  );

  const handleExportCsv = () => {
    const headers = [
      "visitor_id",
      "email",
      "consent",
      "first_landing_page",
      "last_page",
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "gclid",
      "fbclid",
      "referrer",
      "selected_industry",
      "selected_package",
      "visit_count",
      "event_count",
      "first_seen_at",
      "last_seen_at",
    ];
    const escape = (val: unknown) => {
      const s = val == null ? "" : String(val);
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = filteredVisitors.map((v) =>
      headers.map((h) => escape((v as unknown as Record<string, unknown>)[h])).join(",")
    );
    downloadFile(
      `buildicy-cookies-${new Date().toISOString().slice(0, 10)}.csv`,
      [headers.join(","), ...rows].join("\n"),
      "text/csv;charset=utf-8"
    );
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-900 font-sans antialiased">
      <Navbar activeRoute="privacy" />

      <main className="mx-auto max-w-[1320px] px-5 sm:px-8 pt-28 pb-20">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/80 border border-purple-200 text-[11px] font-mono font-semibold text-purple-800 uppercase tracking-wider mb-3">
              <Cookie className="w-3.5 h-3.5 text-purple-700" />
              <span>Internal Cookie &amp; Attribution Console</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              Cookies &amp; Visitor Capture
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              Inspect live first-party cookies captured on this browser, view incoming server visitor attribution feeds, or open Zequinia DataHub for full cross-device analytics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://app.zequinia.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 hover:bg-purple-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors"
            >
              <span>Open Zequinia Pixel DataHub</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <Link
              to="/privacy"
              hash="cookies"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white hover:border-slate-900 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 transition-colors"
            >
              <span>Cookie Policy</span>
            </Link>
          </div>
        </div>

        {/* Site Appearance & Seasonal Control Card */}
        <section
          aria-label="Site Theme Edition Control"
          className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4">
              <div
                className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border ${
                  christmasMode
                    ? "border-purple-200 bg-purple-50"
                    : "border-slate-200 bg-[#faf8f5]"
                }`}
              >
                <img
                  src={getBrandLogoSrc(christmasMode)}
                  alt={christmasMode ? "Buildicy Christmas Logo" : "Buildicy Normal Logo"}
                  className="h-9 w-auto object-contain"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base sm:text-lg font-bold text-slate-900">
                    Website Theme Edition
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-mono font-semibold ${
                      christmasMode
                        ? "bg-purple-100 text-purple-800 border border-purple-200"
                        : "bg-slate-100 text-slate-700 border border-slate-200"
                    }`}
                  >
                    {christmasMode ? (
                      <>
                        <SnowflakeGlyph className="w-3 h-3" />
                        <span>Christmas Version: ON</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3" />
                        <span>Normal Version: ON</span>
                      </>
                    )}
                  </span>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  {christmasMode
                    ? "Showing festive Santa-hat logo, interactive snowfall canvas, Holiday Hero badge, and aurora starlight."
                    : "Showing clean classic Buildicy logo and normal UI with all Christmas effects disabled."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={savingTheme}
                onClick={() => void handleToggleChristmasMode(!christmasMode)}
                aria-pressed={christmasMode}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 ${
                  christmasMode
                    ? "bg-slate-900 hover:bg-slate-800 text-white"
                    : "bg-purple-600 hover:bg-purple-700 text-white shadow-sm"
                }`}
              >
                <SnowflakeGlyph className="w-4 h-4" />
                <span>
                  {savingTheme
                    ? "Updating..."
                    : christmasMode
                      ? "Turn Off Christmas Effect (Normal)"
                      : "Turn On Christmas Effect"}
                </span>
              </button>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#faf8f5] hover:border-slate-400 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors"
              >
                <span>Preview Home</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {(themeNeedsPasscode || !passcode) && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <KeyRound className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      if (e.target.value.trim()) setThemeNeedsPasscode(false);
                    }}
                    placeholder="Admin passcode (local dev: buildicy-dev)"
                    aria-label="Site theme admin passcode"
                    className="w-64 rounded-full border border-slate-200 bg-[#faf8f5] pl-8 pr-3.5 py-1.5 text-xs focus:outline-none focus:border-purple-600"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !christmasMode;
                    setChristmasMode(next);
                    setThemePersistence("local");
                    toast.success(
                      next
                        ? "Christmas Edition preview enabled on this browser"
                        : "Normal version preview enabled on this browser"
                    );
                  }}
                  className="inline-flex items-center rounded-full border border-purple-200 bg-purple-50 hover:bg-purple-100 px-3.5 py-1.5 text-xs font-semibold text-purple-800 transition-colors cursor-pointer"
                >
                  Apply on This Browser Only
                </button>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                Mode storage: {themePersistence} · Enter passcode to sync all visitors
              </span>
            </div>
          )}
        </section>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4 mb-8">
          <button
            type="button"
            onClick={() => setActiveTab("browser")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === "browser"
                ? "bg-purple-600 text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:border-slate-400"
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>This Browser Inspector</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("server")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === "server"
                ? "bg-purple-600 text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:border-slate-400"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>All Visitors Telemetry Feed</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("setup")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === "setup"
                ? "bg-purple-600 text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:border-slate-400"
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Where Data Lives &amp; Setup</span>
          </button>
        </div>

        {/* TAB 1: THIS BROWSER LIVE INSPECTOR */}
        {activeTab === "browser" && (
          <div className="space-y-6">
            {/* Quick Controls */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs font-mono text-slate-600">
                Consent State:{" "}
                <strong className="text-purple-700 uppercase">
                  {browserCookies.consent ?? "Implicit (Active)"}
                </strong>
                {" · "}
                Visitor ID:{" "}
                <strong className="text-slate-900">
                  {browserCookies.visitorId || "Not captured"}
                </strong>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCookieConsent("accepted");
                    initCookieCapture();
                    refreshBrowserSnapshot();
                    toast.success("Consent accepted & cookies refreshed");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 hover:bg-purple-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Accept &amp; Capture
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearNonEssentialCookies();
                    setCookieConsent("essential");
                    refreshBrowserSnapshot();
                    toast.info("Cleared non-essential cookies");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 px-4 py-2 text-xs font-semibold text-rose-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Tracking Cookies
                </button>
                <button
                  type="button"
                  onClick={refreshBrowserSnapshot}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#faf8f5] hover:bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh
                </button>
              </div>
            </div>

            {/* Active Cookies Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                  First-Party Buildicy Cookies
                </h2>
                <div className="space-y-3 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-[#faf8f5] border border-slate-200/80">
                    <div className="text-purple-700 font-bold">{CONSENT_COOKIE_NAME}</div>
                    <div className="text-slate-700 mt-1 break-all">
                      {browserCookies.consent || "null (banner pending)"}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#faf8f5] border border-slate-200/80">
                    <div className="text-purple-700 font-bold">{VISITOR_ID_COOKIE_NAME}</div>
                    <div className="text-slate-700 mt-1 break-all">
                      {browserCookies.visitorId || "null"}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#faf8f5] border border-slate-200/80">
                    <div className="text-purple-700 font-bold">{ATTRIBUTION_COOKIE_NAME}</div>
                    <pre className="text-slate-700 mt-1 whitespace-pre-wrap break-all text-[11px]">
                      {browserCookies.attribution
                        ? JSON.stringify(browserCookies.attribution, null, 2)
                        : "null"}
                    </pre>
                  </div>
                  <div className="p-3 rounded-xl bg-[#faf8f5] border border-slate-200/80">
                    <div className="text-purple-700 font-bold">{LEAD_CONTEXT_COOKIE_NAME}</div>
                    <pre className="text-slate-700 mt-1 whitespace-pre-wrap break-all text-[11px]">
                      {browserCookies.leadContext
                        ? JSON.stringify(browserCookies.leadContext, null, 2)
                        : "null"}
                    </pre>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                    Zequinia Pixel Identifiers (app.zequinia.ai)
                  </h2>
                  <div className="space-y-3 text-xs font-mono">
                    <div className="p-3 rounded-xl bg-[#faf8f5] border border-slate-200/80">
                      <div className="text-slate-500">zqpx_visitor_email (90d Cookie)</div>
                      <div className="text-slate-900 font-bold mt-0.5">
                        {browserCookies.zqpxEmail || "Not identified yet (submitting a form sets this)"}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#faf8f5] border border-slate-200/80">
                      <div className="text-slate-500">zqpx_anonymous_id (localStorage)</div>
                      <div className="text-slate-900 mt-0.5 break-all">
                        {browserCookies.zqpxAnonId || "null"}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#faf8f5] border border-slate-200/80">
                      <div className="text-slate-500">zqpx_session_id (sessionStorage, 30m)</div>
                      <div className="text-slate-900 mt-0.5 break-all">
                        {browserCookies.zqpxSessionId || "null"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
                    Local Form Backups ({browserCookies.localAudits.length} Audits,{" "}
                    {browserCookies.localInquiries.length} Inquiries)
                  </h2>
                  {browserCookies.localAudits.length === 0 &&
                  browserCookies.localInquiries.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No form submissions recorded in this browser yet.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto text-xs font-mono">
                      {browserCookies.localAudits.map((a, i) => (
                        <div
                          key={`a-${i}`}
                          className="p-3 rounded-xl bg-[#faf8f5] border border-slate-200/80"
                        >
                          <div className="font-bold text-slate-900">
                            [Audit] {a.name} — {a.email}
                          </div>
                          <div className="text-slate-500 mt-0.5">
                            {a.serviceNeeded} · {formatDate(a.timestamp)}
                          </div>
                        </div>
                      ))}
                      {browserCookies.localInquiries.map((inq, i) => (
                        <div
                          key={`i-${i}`}
                          className="p-3 rounded-xl bg-[#faf8f5] border border-slate-200/80"
                        >
                          <div className="font-bold text-slate-900">
                            [Contact] {inq.client_name} — {inq.client_email}
                          </div>
                          <div className="text-slate-500 mt-0.5">
                            {inq.service_needed} · {formatDate(inq.timestamp)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SERVER TELEMETRY FEED */}
        {activeTab === "server" && (
          <div className="space-y-6">
            {!unlocked ? (
              <div className="max-w-md mx-auto rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Unlock Visitor Telemetry
                    </h2>
                    <p className="text-xs text-slate-500">
                      Protected by server <code>ADMIN_PANEL_PASSCODE</code>
                    </p>
                  </div>
                </div>

                {persistenceMode === "unconfigured" && (
                  <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    <strong>Setup needed:</strong> Add <code>ADMIN_PANEL_PASSCODE</code> in your hosting Environment Variables (Vercel / Cloudflare) to unlock the server feed in production.
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void fetchServerTelemetry(passcode);
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-1">
                      Admin Passcode
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="password"
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        placeholder="Enter passcode (dev default: buildicy-dev)"
                        className="w-full rounded-xl border border-slate-200 bg-[#faf8f5] pl-10 pr-4 py-2.5 text-sm focus:border-purple-600 focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loadingServer}
                    className="w-full rounded-full bg-slate-900 hover:bg-purple-600 disabled:opacity-60 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    {loadingServer ? "Verifying..." : "Unlock Telemetry Feed"}
                  </button>
                </form>
              </div>
            ) : (
              <>
                {/* KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="text-[11px] font-mono uppercase text-slate-400">
                      Captured Visitors
                    </div>
                    <div className="font-display text-3xl font-extrabold text-slate-900 mt-1">
                      {visitors.length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="text-[11px] font-mono uppercase text-slate-400">
                      Identified Leads
                    </div>
                    <div className="font-display text-3xl font-extrabold text-purple-700 mt-1">
                      {identifiedCount}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="text-[11px] font-mono uppercase text-slate-400">
                      Tracked Events
                    </div>
                    <div className="font-display text-3xl font-extrabold text-slate-900 mt-1">
                      {events.length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="text-[11px] font-mono uppercase text-slate-400">
                      Storage Engine
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {persistenceMode === "kv" ? "Persistent Redis / KV" : "Live Server Buffer"}
                    </div>
                  </div>
                </div>

                {/* Filters & Export */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search visitor ID, email, UTM, page..."
                        className="w-full rounded-xl border border-slate-200 bg-[#faf8f5] pl-9 pr-3 py-2 text-xs focus:border-purple-600 focus:outline-none"
                      />
                    </div>
                    <select
                      value={sourceFilter}
                      onChange={(e) => setSourceFilter(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-[#faf8f5] px-3 py-2 text-xs font-mono"
                    >
                      {uniqueSources.map((s) => (
                        <option key={s} value={s}>
                          Source: {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void fetchServerTelemetry(passcode)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 hover:bg-purple-600 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export CSV
                    </button>
                  </div>
                </div>

                {/* Visitors Attribution Table */}
                <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Visitor Cookie Profiles ({filteredVisitors.length})
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">
                      First-touch &amp; last-touch attribution
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Visitor / Email</th>
                          <th className="px-4 py-3">Landing → Last Page</th>
                          <th className="px-4 py-3">UTM / Click IDs</th>
                          <th className="px-4 py-3">Industry / Package</th>
                          <th className="px-4 py-3">Visits</th>
                          <th className="px-4 py-3">Consent</th>
                          <th className="px-4 py-3">Last Seen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredVisitors.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                              No visitors captured in this server instance yet. Browse any page to generate telemetry.
                            </td>
                          </tr>
                        ) : (
                          filteredVisitors.map((v) => (
                            <tr key={v.visitor_id} className="hover:bg-[#faf8f5]">
                              <td className="px-4 py-3">
                                <div className="font-bold text-slate-900">
                                  {v.email || "Anonymous"}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate max-w-[160px]">
                                  {v.visitor_id}
                                </div>
                              </td>
                              <td className="px-4 py-3 font-sans">
                                <div className="text-slate-800">{v.first_landing_page}</div>
                                <div className="text-[11px] text-slate-400">→ {v.last_page}</div>
                              </td>
                              <td className="px-4 py-3">
                                <div>
                                  {v.utm_source
                                    ? `${v.utm_source} / ${v.utm_medium || "-"} / ${v.utm_campaign || "-"}`
                                    : v.referrer || "Direct"}
                                </div>
                                {(v.gclid || v.fbclid) && (
                                  <div className="text-[10px] text-purple-700">
                                    {v.gclid ? `gclid:${v.gclid} ` : ""}
                                    {v.fbclid ? `fbclid:${v.fbclid}` : ""}
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-3 font-sans">
                                <div>{v.selected_industry || "—"}</div>
                                <div className="text-[11px] text-slate-400">
                                  {v.selected_package || ""}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                {v.visit_count} / {v.event_count} ev
                              </td>
                              <td className="px-4 py-3">
                                <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] uppercase font-bold">
                                  {v.consent}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-[11px] text-slate-500">
                                {formatDate(v.last_seen_at)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Recent Event Stream */}
                <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-purple-600" />
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Recent Event Stream ({events.length})
                    </h3>
                  </div>
                  <div className="overflow-x-auto max-h-96">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="px-4 py-2.5">Event</th>
                          <th className="px-4 py-2.5">Visitor / Email</th>
                          <th className="px-4 py-2.5">Page</th>
                          <th className="px-4 py-2.5">Details</th>
                          <th className="px-4 py-2.5">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {events.slice(0, 100).map((evt) => (
                          <tr key={evt.id}>
                            <td className="px-4 py-2.5 font-bold text-purple-700">
                              {evt.event_name}
                            </td>
                            <td className="px-4 py-2.5">
                              {evt.email || evt.visitor_id.slice(0, 14)}
                            </td>
                            <td className="px-4 py-2.5">{evt.page}</td>
                            <td className="px-4 py-2.5 text-[11px] text-slate-500 truncate max-w-xs">
                              {Object.keys(evt.properties || {}).length > 0
                                ? JSON.stringify(evt.properties)
                                : evt.utm_source || "—"}
                            </td>
                            <td className="px-4 py-2.5 text-[11px] text-slate-400">
                              {formatDate(evt.timestamp)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3: WHERE DATA LIVES & PERSISTENT DB SETUP */}
        {activeTab === "setup" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="text-xs font-mono uppercase text-purple-700 font-bold mb-2">
                01 · Cloud Pixel Dashboard
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Zequinia DataHub (Active Now)
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Every <code>page_view</code>, identified visitor email (<code>zqpx_visitor_email</code>), and conversion event (<code>audit_submitted</code>, <code>contact_submitted</code>, <code>edutech_enquiry_submitted</code>) streams live to <code>app.zequinia.ai</code> under Pixel ID <code>px_D4ColOIqFtcMxy0yyY1Tdw</code>.
              </p>
              <a
                href="https://app.zequinia.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 hover:underline"
              >
                Open app.zequinia.ai <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="text-xs font-mono uppercase text-purple-700 font-bold mb-2">
                02 · Lead Inbox Attribution
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                hello@buildicy.com Emails
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Every Audit, Contact, and EduTech enquiry email automatically includes the visitor&apos;s first landing page, UTM source/medium/campaign, Google/Meta click IDs (<code>gclid</code>/<code>fbclid</code>), external referrer, and page view count.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="text-xs font-mono uppercase text-purple-700 font-bold mb-2">
                03 · This /admin Feed
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Server Environment Variables
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Add <code>ADMIN_PANEL_PASSCODE</code> in Vercel/Cloudflare to unlock the server feed in production. For permanent cross-region storage inside <code>/admin</code>, also add Upstash/Vercel KV credentials:
              </p>
              <pre className="mt-3 rounded-xl bg-slate-900 text-slate-100 p-3 text-[11px] font-mono overflow-x-auto">
{`ADMIN_PANEL_PASSCODE=your-secret
KV_REST_API_URL=https://...
KV_REST_API_TOKEN=...`}
              </pre>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
