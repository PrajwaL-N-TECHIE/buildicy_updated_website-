import { generateAuditEmailHtml } from "./email-templates";
import {
  formatAttributionSummary,
  getCapturedAttribution,
  identifyPixelVisitor,
  trackPixelEvent,
} from "./cookies";

export interface AuditBookingPayload {
  name: string;
  email: string;
  phone: string;
  businessName?: string | undefined;
  serviceNeeded: string;
  market: string;
  notes?: string | undefined;
}

export const PRIMARY_AUDIT_EMAIL = "hello@buildicy.com";
export const RESEND_KEY = (import.meta as any).env?.VITE_RESEND_API_KEY;
export const WEB3FORMS_ACCESS_KEY =
  (import.meta as any).env?.VITE_WEB3FORMS_KEY ||
  "8c190e42-277c-4230-a90f-d048629429d3";

/**
 * Universal dispatcher for Audit requests.
 * Sends directly via Web3Forms to hello@buildicy.com (CORS-friendly, zero DNS required),
 * with localStorage backup and /api/audit fallback.
 */
export async function sendAuditRequest(payload: AuditBookingPayload): Promise<{ success: boolean }> {
  // 0. Identify visitor in pixel & capture attribution context
  identifyPixelVisitor(payload.email);
  trackPixelEvent("audit_submitted", {
    service: payload.serviceNeeded,
    market: payload.market,
    businessName: payload.businessName || null,
  });
  const attr = getCapturedAttribution();
  const attributionSummary = formatAttributionSummary();
  const enrichedNotes = [payload.notes, `[Attribution] ${attributionSummary}`]
    .filter(Boolean)
    .join(" | ");

  // 1. Immediately store to localStorage so lead data is permanently saved on device
  try {
    const existing = JSON.parse(localStorage.getItem("buildicy_audits") || "[]");
    existing.push({ ...payload, attribution: attr, timestamp: Date.now() });
    localStorage.setItem("buildicy_audits", JSON.stringify(existing));
  } catch (e) {
    console.warn("Storage warning:", e);
  }

  // 2. Primary delivery via Web3Forms -> hello@buildicy.com
  try {
    const web3Res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `[${payload.market}] Free AI Growth Audit: ${payload.name} (${payload.businessName || "New Lead"})`,
        from_name: "Buildicy Website Leads",
        name: payload.name,
        email: payload.email,
        replyto: payload.email,
        phone: payload.phone,
        business: payload.businessName || "Not specified",
        system: payload.serviceNeeded,
        market: payload.market,
        message: enrichedNotes || "None provided",
        utm_source: attr?.utm_source || "",
        utm_campaign: attr?.utm_campaign || "",
        landing_page: attr?.first_landing_page || "",
        visitor_id: attr?.visitor_id || "",
      }),
    });

    const web3Data = await web3Res.json().catch(() => null);
    if (web3Res.ok && web3Data?.success) {
      console.log("[Audit] Successfully delivered via Web3Forms");
      return { success: true };
    }
    console.warn("[Audit] Web3Forms returned non-success:", web3Data);
  } catch (err) {
    console.warn("[Audit] Web3Forms error, falling back to /api/audit:", err);
  }

  // 3. Fallback: Call local /api/audit endpoint (same-origin, server forwards via Resend)
  try {
    const response = await fetch("/api/audit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...payload,
        notes: enrichedNotes,
      }),
    });

    if (response.ok) {
      console.log("[Audit] Successfully dispatched via backend /api/audit (Resend)");
      return { success: true };
    }
  } catch (err) {
    console.warn("[Audit] Local /api/audit not reachable, trying direct Resend client dispatch:", err);
  }

  // 4. Last fallback: Direct Resend dispatch if key is configured
  if (RESEND_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${RESEND_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Buildicy Leads <onboarding@resend.dev>",
          to: [PRIMARY_AUDIT_EMAIL],
          reply_to: payload.email || undefined,
          subject: `[${payload.market}] Free AI Growth Audit: ${payload.name} (${payload.businessName || "New Lead"})`,
          html: generateAuditEmailHtml({
            name: payload.name,
            businessName: payload.businessName,
            email: payload.email,
            phone: payload.phone,
            serviceNeeded: payload.serviceNeeded,
            market: payload.market,
            notes: enrichedNotes,
            submittedAt: new Date().toLocaleString(),
          }),
        }),
      });

      if (res.ok) {
        console.log("[Audit] Successfully delivered via direct Resend API call");
        return { success: true };
      }
    } catch (e) {
      console.warn("[Audit] Direct Resend client call note:", e);
    }
  }

  return { success: false };
}
