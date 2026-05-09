import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import CBCTable from "../components/CBCTable";
import type { CBCComponentWithTrend } from "../lib/types";

const mockData: CBCComponentWithTrend[] = [
  {
    component: { name: "WBC", loincCode: "6690-2", displayOrder: 0 },
    latest: {
      component: { name: "WBC", loincCode: "6690-2", displayOrder: 0 },
      value: 12.5,
      unit: "10*3/uL",
      referenceRange: { low: 4.5, high: 11.0 },
      interpretation: "H",
      effectiveDateTime: "2026-01-15T10:00:00Z",
    },
    trend: [
      { date: "2026-01-10", value: 9.0 },
      { date: "2026-01-15", value: 12.5 },
    ],
  },
  {
    component: { name: "Hemoglobin", loincCode: "718-7", displayOrder: 2 },
    latest: {
      component: { name: "Hemoglobin", loincCode: "718-7", displayOrder: 2 },
      value: 10.2,
      unit: "g/dL",
      referenceRange: { low: 13.5, high: 17.5 },
      interpretation: "L",
      effectiveDateTime: "2026-01-15T10:00:00Z",
    },
    trend: [
      { date: "2026-01-10", value: 11.0 },
      { date: "2026-01-15", value: 10.2 },
    ],
  },
];

describe("CBCTable", () => {
  it("renders all component rows", () => {
    render(<CBCTable data={mockData} />);
    expect(screen.getByText("WBC")).toBeInTheDocument();
    expect(screen.getByText("Hemoglobin")).toBeInTheDocument();
  });

  it("shows values with units", () => {
    render(<CBCTable data={mockData} />);
    expect(screen.getByText("12.5")).toBeInTheDocument();
    expect(screen.getByText("10*3/uL")).toBeInTheDocument();
  });

  it("shows H and L flags", () => {
    render(<CBCTable data={mockData} />);
    expect(screen.getByText("H")).toBeInTheDocument();
    expect(screen.getByText("L")).toBeInTheDocument();
  });

  it("displays reference ranges", () => {
    render(<CBCTable data={mockData} />);
    expect(screen.getByText("4.5 - 11.0")).toBeInTheDocument();
    expect(screen.getByText("13.5 - 17.5")).toBeInTheDocument();
  });
});
