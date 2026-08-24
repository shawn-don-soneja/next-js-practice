import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FinancialDashboardPage from "./page.jsx";

const mockPayload = {
  gdp: {
    points: [{ date: "2024-01-01", subType: "", actual: 27.4, active: null }],
    subTypes: [""],
  },
  unemployment: {
    points: [
      { date: "2024-02-01", subType: "", actual: 4.5, active: null },
      { date: "2024-03-01", subType: "Local Area", actual: null, active: 17154 },
    ],
    subTypes: ["", "Local Area"],
  },
  cpi: {
    points: [{ date: "2024-01-01", subType: "", actual: 1.02, active: null }],
    subTypes: [""],
  },
  interestRates: {
    points: [{ date: "2024-03-01", subType: "", actual: 4.5, active: null }],
    subTypes: [""],
  },
  trends: {
    gdp: 0.12,
    unemployment: 0,
    cpi: 0.01,
    interestRates: 0.05,
  },
};

describe("FinancialDashboardPage", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    cleanup();
  });

  it("shows loading state initially", () => {
    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));

    render(<FinancialDashboardPage />);

    expect(screen.getByTestId("dashboard-loading")).toBeInTheDocument();
    expect(screen.getByText("Loading data...")).toBeInTheDocument();
  });

  it("renders four metric charts after data loads", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => mockPayload,
    });

    render(<FinancialDashboardPage />);

    await waitFor(() => {
      expect(screen.getByTestId("financial-dashboard")).toBeInTheDocument();
    });

    expect(screen.getByTestId("metric-gdp")).toBeInTheDocument();
    expect(screen.getByTestId("metric-unemployment")).toBeInTheDocument();
    expect(screen.getByTestId("metric-interest-rates")).toBeInTheDocument();
    expect(screen.getByTestId("metric-cpi")).toBeInTheDocument();
    expect(screen.getByText("1. GDP ($T)")).toBeInTheDocument();
    expect(screen.getByText("4. Inflation / CPI ($)")).toBeInTheDocument();
  });

  it("shows sub-type filters when multiple sub-types exist", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => mockPayload,
    });

    render(<FinancialDashboardPage />);

    await waitFor(() => {
      expect(screen.getByTestId("financial-dashboard")).toBeInTheDocument();
    });

    const dashboard = screen.getByTestId("financial-dashboard");
    const filters = within(dashboard).getByTestId("metric-unemployment-filters");
    expect(within(filters).getByLabelText("General")).toBeInTheDocument();
    expect(within(filters).getByLabelText("Local Area")).toBeInTheDocument();
    expect(within(dashboard).queryByTestId("metric-gdp-filters")).not.toBeInTheDocument();
  });

  it("shows an error message when fetch fails", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 500,
    });

    render(<FinancialDashboardPage />);

    await waitFor(() => {
      expect(screen.getByTestId("dashboard-error")).toBeInTheDocument();
    });

    expect(screen.getByText("Failed to load data (500)")).toBeInTheDocument();
  });
});
