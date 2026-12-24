import { Link } from "@tanstack/react-router";
import { Cookie, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  getCookieConsent,
  initCookieCapture,
  setCookieConsent,
  subscribeCookieConsent,
  type CookieConsentStatus,
} from "../lib/cookies";

export function CookieConsentBanner() {
  const [consent, setConsent] = useState<CookieConsentStatus | null>("accepted");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const current = getCookieConsent();
    setConsent(current);
    if (current !== "essential") {
      initCookieCapture();
    }
    return subscribeCookieConsent((next) => {
      setConsent(next);
    });
  }, []);

  if (!mounted || consent !== null) return null;

  return (
    <aside
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-[60] rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-xl p-4 sm:p-5 shadow-[0_20px_50px_rgba(15,23,42,0.12)] text-slate-900 animate-in fade-in slide-in-from-bottom-3 duration-300"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
            <Cookie className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-slate-900">
              Cookies &amp; Attribution
            </p>
            <p className="text-[11px] font-mono text-slate-400">
              First-party studio analytics
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setCookieConsent("essential")}
          aria-label="Use essential cookies only"
          className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
        We use lightweight cookies to remember your booking preferences, measure campaign performance (UTMs &amp; page visits), and improve your experience.{" "}
        <Link
          to="/privacy"
          hash="cookies"
          className="font-semibold text-purple-700 hover:underline"
        >
          What we capture
        </Link>
        .
      </p>

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCookieConsent("accepted")}
          className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 hover:bg-purple-600 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Accept All
        </button>
        <button
          type="button"
          onClick={() => setCookieConsent("essential")}
          className="inline-flex items-center rounded-full border border-slate-200 bg-[#faf8f5] hover:bg-slate-100 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
        >
          Essential Only
        </button>
      </div>
    </aside>
  );
}
