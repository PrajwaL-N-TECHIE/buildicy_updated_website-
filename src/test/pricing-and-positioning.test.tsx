import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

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

import {
  AIGrowthSystemsPackages,
  RealEstateProofOfImpact,
} from "@/routes/index";

describe("Buildicy AI Growth Systems — Testimonials, Industry Positioning & Pricing", () => {
  it("does not render any fabricated testimonials, ratings, or placeholder companies", () => {
    render(<RealEstateProofOfImpact onOpenAudit={vi.fn()} />);

    const forbidden = [
      "Marcus Vance",
      "Elena Rostova",
      "Arjun Mehta",
      "Sarah Jenkins",
      "Rohan Pillai",
      "Prime Realty Partners",
      "Prestige Advisory Group",
      "Elevate Clinics",
      "Elevate Growth Partners",
      "NestFinder Realty",
      "What partners say.",
    ];

    for (const text of forbidden) {
      expect(screen.queryByText(new RegExp(text, "i"))).not.toBeInTheDocument();
    }
  });

  it("defaults to All Industries and supports all five target industry examples", () => {
    render(<AIGrowthSystemsPackages onSelectPkg={vi.fn()} />);

    expect(screen.queryByText("Dental & Healthcare")).not.toBeInTheDocument();

    const industries = [
      "All Industries",
      "Real Estate",
      "Education & Coaching",
      "Healthcare",
      "Professional Services",
      "Hospitality",
    ];

    for (const ind of industries) {
      expect(screen.getByRole("button", { name: ind })).toBeInTheDocument();
    }

    // Active industry in comparison header defaults to All Industries
    expect(screen.getByText("All Industries", { selector: "strong" })).toBeInTheDocument();

    // Switching industry updates active industry context
    fireEvent.click(screen.getByRole("button", { name: "Professional Services" }));
    expect(screen.getByText("Professional Services", { selector: "strong" })).toBeInTheDocument();
  });

  it("renders exact India and International pricing with setup vs monthly clarity, booking/third-party info, and consultation CTAs", () => {
    const onSelectPkg = vi.fn();
    render(<AIGrowthSystemsPackages onSelectPkg={onSelectPkg} />);

    // India pricing (default)
    expect(screen.getAllByText("₹35,000").length).toBeGreaterThan(0);
    expect(screen.getAllByText("₹6,999/mo").length).toBeGreaterThan(0);
    expect(screen.getAllByText("₹55,000").length).toBeGreaterThan(0);
    expect(screen.getAllByText("₹12,999/mo").length).toBeGreaterThan(0);
    expect(screen.getAllByText("₹90,000").length).toBeGreaterThan(0);
    expect(screen.getAllByText("₹19,999/mo").length).toBeGreaterThan(0);

    // Toggle to International — USD ($)
    fireEvent.click(screen.getByRole("button", { name: /International — USD/i }));
    expect(screen.getAllByText("$1,500").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$199/mo").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$2,500").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$499/mo").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$4,500").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$899/mo").length).toBeGreaterThan(0);

    // Pricing clarity sections
    expect(screen.getByText(/Real-time Calendar Integration/i)).toBeInTheDocument();
    expect(screen.getByText(/Transparent Third-Party Charges/i)).toBeInTheDocument();

    // Consultation CTA triggers callback
    fireEvent.click(screen.getByRole("button", { name: /Book Free Consultation/i }));
    expect(onSelectPkg).toHaveBeenCalledWith("Growth — AI Funnel + AI Receptionist", "intl");
  });
});
