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

  it("hides public pricing numbers behind Custom Quote while keeping clarity sections and consultation CTAs", () => {
    const onSelectPkg = vi.fn();
    render(<AIGrowthSystemsPackages onSelectPkg={onSelectPkg} />);

    // Public pricing numbers and currency toggle should be hidden
    for (const price of [
      "₹35,000",
      "₹6,999/mo",
      "₹55,000",
      "₹12,999/mo",
      "₹90,000",
      "₹19,999/mo",
      "$1,500",
      "$199/mo",
      "$2,500",
      "$499/mo",
      "$4,500",
      "$899/mo",
    ]) {
      expect(screen.queryByText(price)).not.toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: /International — USD/i })).not.toBeInTheDocument();

    // Product-focused heading & minimalist tier strips shown instead
    expect(screen.getByRole("heading", { name: /Three systems\. One growth engine\./i })).toBeInTheDocument();
    expect(screen.getAllByText(/Pricing on audit/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Scoped to volume/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Enterprise scope/i).length).toBeGreaterThanOrEqual(1);

    // Highlighted Setup Fee & Monthly Subscription cards
    expect(screen.getByText("Setup Fee")).toBeInTheDocument();
    expect(screen.getByText("Monthly Subscription")).toBeInTheDocument();

    // Pricing clarity sections remain visible
    expect(screen.getByText(/Real-time Calendar Integration/i)).toBeInTheDocument();
    expect(screen.getByText(/Transparent Third-Party Charges/i)).toBeInTheDocument();

    // Consultation CTA triggers callback
    fireEvent.click(screen.getByRole("button", { name: /Book Free Consultation/i }));
    expect(onSelectPkg).toHaveBeenCalledWith("Growth — AI Funnel + AI Receptionist", "india");
  });
});
