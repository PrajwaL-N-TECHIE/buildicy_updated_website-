import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SnowflakeGlyph } from "./FestiveSnowfall";
import {
  getBrandLogoSrc,
  getFestiveSnowEnabled,
  subscribeFestiveSnow,
  toggleFestiveSnow,
  useChristmasMode,
} from "../lib/festive";

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-4 w-4 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
    >
      <path d="M5 19 19 5M8 5h11v11" />
    </svg>
  );
}

interface NavbarProps {
  onOpenAudit?: () => void;
  activeRoute?: "home" | "edutech" | "contact" | "privacy";
}

export function Navbar({ onOpenAudit, activeRoute }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState<boolean>(true);
  const christmasMode = useChristmasMode();

  useEffect(() => {
    setSnowEnabled(getFestiveSnowEnabled());
    return subscribeFestiveSnow((next) => setSnowEnabled(next));
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [mobileMenuOpen]);

  const handleAuditClick = () => {
    if (onOpenAudit) {
      onOpenAudit();
    } else {
      window.location.href = "/contact";
    }
  };

  const isHome = activeRoute === "home" || !activeRoute;
  const linkPrefix = isHome ? "" : "/";

  return (
    <>
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/5 bg-[#faf8f5]/85 backdrop-blur-md text-slate-900">
      <div className="mx-auto flex h-20 max-w-[1400px] items-center justify-between px-6 md:px-10">
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src={getBrandLogoSrc(christmasMode)}
            alt="Buildicy Logo"
            width="48"
            height="48"
            decoding="async"
            className="h-10 md:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex items-center gap-1.5">
            <span className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Buildicy
            </span>
            <span className="h-2 w-2 rounded-full bg-purple-600 shadow-[0_0_12px_#9333ea] animate-pulse" />
          </div>
        </Link>

        {/* Desktop Primary Navigation */}
        <nav
          className="hidden gap-7 text-xs font-semibold text-slate-700 lg:flex items-center"
          aria-label="Primary"
        >
          <a
            href={`${linkPrefix}#problem`}
            className="link-line hover:text-slate-900 transition-colors"
          >
            Problem
          </a>
          <a
            href={`${linkPrefix}#demo`}
            className="link-line hover:text-slate-900 transition-colors"
          >
            Demo
          </a>
          <a
            href={`${linkPrefix}#proof`}
            className="link-line hover:text-slate-900 transition-colors"
          >
            Proof
          </a>
          <a
            href={`${linkPrefix}#systems`}
            className="link-line hover:text-slate-900 transition-colors"
          >
            Offer
          </a>
          <a
            href={`${linkPrefix}#protocol`}
            className="link-line hover:text-slate-900 transition-colors"
          >
            Process
          </a>
          <a
            href={`${linkPrefix}#faq`}
            className="link-line hover:text-slate-900 transition-colors"
          >
            FAQ
          </a>
          <Link
            to="/edutech"
            className={`link-line transition-colors ${
              activeRoute === "edutech"
                ? "text-purple-600 font-bold border-b-2 border-purple-600 pb-0.5"
                : "hover:text-purple-600"
            }`}
          >
            EduTech
          </Link>
        </nav>

        {/* Right CTA + Festive Snow Toggle + Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          {christmasMode && (
            <button
              type="button"
              onClick={() => toggleFestiveSnow()}
              aria-label={snowEnabled ? "Pause winter snowfall" : "Enable winter snowfall"}
              aria-pressed={snowEnabled}
              title={snowEnabled ? "Winter Snow: On (click to pause)" : "Winter Snow: Off (click to enable)"}
              className={`group relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border transition-all cursor-pointer shrink-0 ${
                snowEnabled
                  ? "border-purple-200 bg-purple-50/90 text-purple-700 shadow-[0_0_16px_rgba(147,51,234,0.16)] hover:bg-purple-100"
                  : "border-slate-200 bg-white/80 text-slate-400 hover:border-slate-300 hover:text-slate-700"
              }`}
            >
              <SnowflakeGlyph
                className={`w-4 h-4 transition-transform duration-700 ${
                  snowEnabled ? "group-hover:rotate-90" : "opacity-65"
                }`}
              />
              {snowEnabled && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-purple-500 shadow-[0_0_6px_#a855f7]"
                />
              )}
            </button>
          )}
          <button
            onClick={handleAuditClick}
            className="group inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-slate-900 px-3.5 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-semibold text-white transition-all hover:bg-purple-600 hover:shadow-lg cursor-pointer shrink-0"
          >
            <span className="hidden sm:inline">Get Free Lead-Leak Audit</span>
            <span className="sm:hidden">Free Audit</span>
            <Arrow className="transition-transform group-hover:rotate-45" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Subtle frosted winter edge accent */}
      {christmasMode && (
        <div aria-hidden="true" className="festive-frost-line h-px w-full opacity-80" />
      )}
    </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-20 bottom-0 bg-[#faf8f5] z-[9999] flex flex-col justify-between px-6 py-4 overflow-y-auto border-t border-slate-100">
          <nav className="flex flex-col text-sm font-medium text-slate-700">
            {([
              ["#problem", "Problem"],
              ["#demo", "Demo"],
              ["#proof", "Proof"],
              ["#systems", "Offer"],
              ["#protocol", "Process"],
              ["#faq", "FAQ"],
            ] as [string, string][]).map(([hash, label]) => (
              <a
                key={hash}
                href={`${linkPrefix}${hash}`}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3.5 border-b border-slate-100 flex items-center justify-between text-slate-800 hover:text-purple-600 transition-colors"
              >
                {label}
                <span className="text-slate-300">→</span>
              </a>
            ))}
            <Link
              to="/edutech"
              onClick={() => setMobileMenuOpen(false)}
              className={`py-3.5 border-b border-slate-100 flex items-center justify-between hover:text-purple-600 transition-colors ${
                activeRoute === "edutech" ? "text-purple-600" : "text-slate-800"
              }`}
            >
              EduTech
              <span className="text-slate-300">→</span>
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="py-3.5 border-b border-slate-100 flex items-center justify-between text-purple-600 hover:text-purple-700 transition-colors"
            >
              Contact
              <span>↗</span>
            </Link>
          </nav>

          <div className="pt-4 pb-6 space-y-2">
            <button
              onClick={() => { setMobileMenuOpen(false); handleAuditClick(); }}
              className="w-full flex items-center justify-center gap-2 rounded-full bg-slate-900 hover:bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition-all cursor-pointer"
            >
              Free Audit <Arrow />
            </button>
            <p className="text-[10px] font-mono text-slate-400 text-center">Coimbatore · Worldwide</p>
          </div>
        </div>
      )}
    </>
  );
}
