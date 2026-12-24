import { useEffect, useState } from "react";

const SNOW_PREF_KEY = "buildicy_festive_snow";
const CHRISTMAS_MODE_KEY = "buildicy_christmas_mode";

type BoolListener = (enabled: boolean) => void;

const snowListeners = new Set<BoolListener>();
const christmasListeners = new Set<BoolListener>();

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function isVitest(): boolean {
  return typeof process !== "undefined" && Boolean((process as any).env?.VITEST);
}

export function prefersReducedMotion(): boolean {
  if (!isBrowser() || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function getChristmasMode(): boolean {
  if (!isBrowser()) return true;
  try {
    const saved = window.localStorage.getItem(CHRISTMAS_MODE_KEY);
    if (saved === "off") return false;
    if (saved === "on") return true;
  } catch {
    // Ignore storage access errors
  }
  return true;
}

export function setChristmasMode(enabled: boolean): void {
  if (isBrowser()) {
    try {
      window.localStorage.setItem(CHRISTMAS_MODE_KEY, enabled ? "on" : "off");
    } catch {
      // Ignore storage access errors
    }
  }
  for (const listener of christmasListeners) {
    listener(enabled);
  }
}

export function subscribeChristmasMode(listener: BoolListener): () => void {
  christmasListeners.add(listener);
  return () => {
    christmasListeners.delete(listener);
  };
}

export function useChristmasMode(): boolean {
  const [christmasMode, setMode] = useState<boolean>(true);

  useEffect(() => {
    setMode(getChristmasMode());
    return subscribeChristmasMode((next) => setMode(next));
  }, []);

  return christmasMode;
}

export function getBrandLogoSrc(christmasMode: boolean): string {
  return christmasMode ? "/logo.png" : "/logo-normal.png";
}

export async function syncChristmasModeFromServer(): Promise<boolean> {
  if (!isBrowser() || isVitest()) return getChristmasMode();
  try {
    const res = await fetch("/api/site-settings", { cache: "no-store" });
    if (!res.ok) return getChristmasMode();
    const data = (await res.json().catch(() => null)) as {
      christmasMode?: unknown;
    } | null;
    if (typeof data?.christmasMode === "boolean") {
      setChristmasMode(data.christmasMode);
      return data.christmasMode;
    }
  } catch {
    // Keep cached setting if offline
  }
  return getChristmasMode();
}

export async function saveChristmasModeToServer(
  christmasMode: boolean,
  passcode: string
): Promise<{
  ok: boolean;
  persistence?: "kv" | "memory";
  updatedAt?: string;
  status?: number;
  error?: string;
}> {
  if (!isBrowser()) {
    return { ok: false, error: "Not running in browser" };
  }
  try {
    const res = await fetch("/api/site-settings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": passcode.trim(),
      },
      body: JSON.stringify({ christmasMode }),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      persistence?: "kv" | "memory";
      updatedAt?: string;
      error?: string;
    } | null;

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: data?.error || "Failed to update site settings",
      };
    }

    setChristmasMode(christmasMode);
    return {
      ok: true,
      persistence: data?.persistence,
      updatedAt: data?.updatedAt,
    };
  } catch {
    return { ok: false, error: "Unable to reach /api/site-settings" };
  }
}

export function getFestiveSnowEnabled(): boolean {
  if (!isBrowser()) return true;
  try {
    const saved = window.localStorage.getItem(SNOW_PREF_KEY);
    if (saved === "paused") return false;
    if (saved === "on") return true;
  } catch {
    // Ignore storage access errors in restricted browsers
  }
  return !prefersReducedMotion();
}

export function setFestiveSnowEnabled(enabled: boolean): void {
  if (isBrowser()) {
    try {
      window.localStorage.setItem(SNOW_PREF_KEY, enabled ? "on" : "paused");
    } catch {
      // Ignore storage access errors
    }
  }
  for (const listener of snowListeners) {
    listener(enabled);
  }
}

export function toggleFestiveSnow(): boolean {
  const next = !getFestiveSnowEnabled();
  setFestiveSnowEnabled(next);
  return next;
}

export function subscribeFestiveSnow(listener: BoolListener): () => void {
  snowListeners.add(listener);
  return () => {
    snowListeners.delete(listener);
  };
}
