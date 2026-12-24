import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ATTRIBUTION_COOKIE_NAME,
  CONSENT_COOKIE_NAME,
  VISITOR_ID_COOKIE_NAME,
  formatAttributionSummary,
  getCapturedAttribution,
  getCookie,
  getCookieConsent,
  getLeadPreference,
  identifyPixelVisitor,
  initCookieCapture,
  saveLeadPreference,
  setCookieConsent,
  trackPixelEvent,
} from "../lib/cookies";
import {
  clearMemoryTelemetry,
  getExpectedAdminPasscode,
  readTelemetry,
  recordTelemetry,
} from "../lib/telemetry-store";

function clearAllTestCookies() {
  for (const part of document.cookie.split(";")) {
    const eqIdx = part.indexOf("=");
    const name = (eqIdx > -1 ? part.slice(0, eqIdx) : part).trim();
    if (name) {
      document.cookie = `${name}=; path=/; max-age=0`;
    }
  }
}

describe("First-Party Cookie Capture & Attribution", () => {
  beforeEach(() => {
    clearAllTestCookies();
    localStorage.clear();
    sessionStorage.clear();
    window.history.replaceState({}, "", "/");
    delete (window as any).zqpx;
  });

  it("captures visitor ID, landing page, and UTM/ad click parameters into first-party cookies", () => {
    window.history.replaceState(
      {},
      "",
      "/?utm_source=meta&utm_medium=paid_social&utm_campaign=q4_launch&fbclid=fb123"
    );

    const attr = initCookieCapture();

    expect(attr).not.toBeNull();
    expect(attr?.visitor_id).toMatch(/^v_/);
    expect(attr?.utm_source).toBe("meta");
    expect(attr?.utm_medium).toBe("paid_social");
    expect(attr?.utm_campaign).toBe("q4_launch");
    expect(attr?.fbclid).toBe("fb123");
    expect(attr?.first_landing_page).toBe("/");
    expect(getCookie(VISITOR_ID_COOKIE_NAME)).toBe(attr?.visitor_id);
    expect(getCookie(ATTRIBUTION_COOKIE_NAME)).toBeTruthy();

    // Navigating to /contact later without UTMs preserves first-touch UTMs
    window.history.replaceState({}, "", "/contact");
    const nextAttr = initCookieCapture();
    expect(nextAttr?.last_page).toBe("/contact");
    expect(nextAttr?.first_landing_page).toBe("/");
    expect(nextAttr?.utm_source).toBe("meta");
    expect(nextAttr?.visit_count).toBe(2);
    expect(formatAttributionSummary()).toContain("UTM: meta / paid_social / q4_launch");
  });

  it("persists lead preferences and triggers zqpx identify/track when active", () => {
    const zqpxSpy = vi.fn();
    (window as any).zqpx = zqpxSpy;

    initCookieCapture();
    saveLeadPreference({ selected_industry: "Healthcare", selected_package: "Growth" });
    expect(getLeadPreference()?.selected_industry).toBe("Healthcare");

    identifyPixelVisitor("Founder@Clinic.com ");
    expect(zqpxSpy).toHaveBeenCalledWith("identify", "founder@clinic.com");

    trackPixelEvent("audit_submitted", { market: "intl" });
    expect(zqpxSpy).toHaveBeenCalledWith(
      "track",
      "audit_submitted",
      expect.objectContaining({
        market: "intl",
        visitor_id: expect.stringMatching(/^v_/),
      })
    );
  });

  it("clears non-essential cookies and stops tracking when set to essential only", () => {
    const zqpxSpy = vi.fn();
    (window as any).zqpx = zqpxSpy;

    initCookieCapture();
    expect(getCapturedAttribution()).not.toBeNull();

    setCookieConsent("essential");
    expect(getCookieConsent()).toBe("essential");
    expect(getCookie(CONSENT_COOKIE_NAME)).toBe("essential");
    expect(getCookie(VISITOR_ID_COOKIE_NAME)).toBeNull();
    expect(getCapturedAttribution()).toBeNull();

    identifyPixelVisitor("blocked@example.com");
    trackPixelEvent("audit_submitted", {});
    expect(zqpxSpy).not.toHaveBeenCalled();
  });

  it("records visitor cookie telemetry and enforces admin passcode", async () => {
    clearMemoryTelemetry();
    await recordTelemetry({
      type: "pageview",
      visitor_id: "v_test_1",
      page: "/",
      consent: "accepted",
      attribution: {
        first_landing_page: "/",
        utm_source: "linkedin",
        utm_campaign: "winter_ads",
      },
    });
    await recordTelemetry({
      type: "identify",
      visitor_id: "v_test_1",
      email: "lead@agency.com",
      page: "/contact",
    });

    const data = await readTelemetry();
    expect(data.visitors).toHaveLength(1);
    expect(data.visitors[0]?.email).toBe("lead@agency.com");
    expect(data.visitors[0]?.utm_source).toBe("linkedin");
    expect(data.events.length).toBeGreaterThanOrEqual(2);
    expect(getExpectedAdminPasscode({ ADMIN_PANEL_PASSCODE: "secret123" }, false)).toBe("secret123");
    expect(getExpectedAdminPasscode({}, false)).toBeNull();
  });
});
