import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";

vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-router")>(
    "@tanstack/react-router"
  );
  return {
    ...actual,
    Link: ({ children, to, className, ...props }: any) => (
      <a href={to} className={className} {...props}>
        {children}
      </a>
    ),
  };
});

import { CookieAdminPage } from "@/components/CookieAdminPage";
import { FestiveSnowfall } from "@/components/FestiveSnowfall";
import { Navbar } from "@/components/Navbar";
import {
  getBrandLogoSrc,
  getChristmasMode,
  getFestiveSnowEnabled,
  setChristmasMode,
  setFestiveSnowEnabled,
  toggleFestiveSnow,
} from "@/lib/festive";
import {
  readSiteSettings,
  resetSiteSettingsMemory,
  writeSiteSettings,
} from "@/lib/telemetry-store";

describe("Festive Christmas & Admin Theme Toggle System", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    setFestiveSnowEnabled(true);
    setChristmasMode(true);
    resetSiteSettingsMemory(true);
  });

  it("persists winter snowfall preference cleanly", () => {
    expect(getFestiveSnowEnabled()).toBe(true);

    const toggledOff = toggleFestiveSnow();
    expect(toggledOff).toBe(false);
    expect(getFestiveSnowEnabled()).toBe(false);
    expect(localStorage.getItem("buildicy_festive_snow")).toBe("paused");

    const toggledOn = toggleFestiveSnow();
    expect(toggledOn).toBe(true);
    expect(getFestiveSnowEnabled()).toBe(true);
    expect(localStorage.getItem("buildicy_festive_snow")).toBe("on");
  });

  it("renders snowfall canvas when enabled and respects disabled state", () => {
    const { rerender } = render(<FestiveSnowfall />);
    expect(screen.getByTestId("festive-snowfall-canvas")).toBeInTheDocument();

    rerender(<FestiveSnowfall disabled />);
    expect(screen.queryByTestId("festive-snowfall-canvas")).not.toBeInTheDocument();
  });

  it("synchronizes Navbar snowfall toggle button with FestiveSnowfall canvas", () => {
    render(
      <>
        <Navbar activeRoute="home" />
        <FestiveSnowfall />
      </>
    );

    const pauseBtn = screen.getByRole("button", { name: /Pause winter snowfall/i });
    expect(pauseBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("festive-snowfall-canvas")).toBeInTheDocument();

    fireEvent.click(pauseBtn);
    const enableBtn = screen.getByRole("button", { name: /Enable winter snowfall/i });
    expect(enableBtn).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByTestId("festive-snowfall-canvas")).not.toBeInTheDocument();
  });

  it("switches Navbar between Christmas version and clean Normal version", () => {
    render(<Navbar activeRoute="home" />);

    expect(getBrandLogoSrc(true)).toBe("/logo.png");
    expect(getBrandLogoSrc(false)).toBe("/logo-normal.png");

    // Initially Christmas mode is ON
    const logoImg = screen.getByAltText("Buildicy Logo") as HTMLImageElement;
    expect(logoImg.getAttribute("src")).toBe("/logo.png");
    expect(
      screen.getByRole("button", { name: /Pause winter snowfall/i })
    ).toBeInTheDocument();

    // Switching Christmas mode OFF renders normal logo and hides snow toggle
    act(() => {
      setChristmasMode(false);
    });
    expect(getChristmasMode()).toBe(false);
    expect(logoImg.getAttribute("src")).toBe("/logo-normal.png");
    expect(
      screen.queryByRole("button", { name: /winter snowfall/i })
    ).not.toBeInTheDocument();

    // Switching back ON restores Christmas edition
    act(() => {
      setChristmasMode(true);
    });
    expect(logoImg.getAttribute("src")).toBe("/logo.png");
    expect(
      screen.getByRole("button", { name: /Pause winter snowfall/i })
    ).toBeInTheDocument();
  });

  it("reads and writes server site settings for christmasMode", async () => {
    const initial = await readSiteSettings();
    expect(initial.christmasMode).toBe(true);
    expect(initial.persistence).toBe("memory");

    const updatedOff = await writeSiteSettings(false);
    expect(updatedOff.christmasMode).toBe(false);

    const fetched = await readSiteSettings();
    expect(fetched.christmasMode).toBe(false);
  });

  it("provides a working Christmas vs Normal mode control in the /admin portal", () => {
    render(<CookieAdminPage />);

    expect(screen.getByText(/Christmas Version: ON/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Turn Off Christmas Effect \(Normal\)/i })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Apply on This Browser Only/i })
    );

    expect(screen.getByText(/Normal Version: ON/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Turn On Christmas Effect/i })
    ).toBeInTheDocument();
  });
});
