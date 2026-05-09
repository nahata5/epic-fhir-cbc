import { describe, it, expect } from "vitest";
import {
  CBC_COMPONENTS,
  getComponentByCode,
  parseObservation,
  groupByComponent,
} from "../lib/cbc";

describe("CBC_COMPONENTS", () => {
  it("has 10 components in standard CBC order", () => {
    expect(CBC_COMPONENTS).toHaveLength(10);
    expect(CBC_COMPONENTS[0].name).toBe("WBC");
    expect(CBC_COMPONENTS[9].name).toBe("MPV");
  });
});

describe("getComponentByCode", () => {
  it("returns the component for a known LOINC code", () => {
    const comp = getComponentByCode("6690-2");
    expect(comp).toBeDefined();
    expect(comp!.name).toBe("WBC");
  });

  it("returns undefined for an unknown code", () => {
    expect(getComponentByCode("99999-9")).toBeUndefined();
  });
});

describe("parseObservation", () => {
  const mockObservation = {
    resourceType: "Observation",
    code: {
      coding: [{ system: "http://loinc.org", code: "6690-2" }],
    },
    valueQuantity: { value: 7.5, unit: "10*3/uL" },
    referenceRange: [
      {
        low: { value: 4.5, unit: "10*3/uL" },
        high: { value: 11.0, unit: "10*3/uL" },
      },
    ],
    interpretation: [
      { coding: [{ code: "N" }] },
    ],
    effectiveDateTime: "2026-01-15T10:30:00Z",
  };

  it("parses a normal WBC observation", () => {
    const result = parseObservation(mockObservation as fhir4.Observation);
    expect(result).not.toBeNull();
    expect(result!.component.name).toBe("WBC");
    expect(result!.value).toBe(7.5);
    expect(result!.unit).toBe("10*3/uL");
    expect(result!.referenceRange).toEqual({ low: 4.5, high: 11.0 });
    expect(result!.interpretation).toBe("N");
    expect(result!.effectiveDateTime).toBe("2026-01-15T10:30:00Z");
  });

  it("parses a high-flagged observation", () => {
    const highObs = {
      ...mockObservation,
      valueQuantity: { value: 15.0, unit: "10*3/uL" },
      interpretation: [{ coding: [{ code: "H" }] }],
    };
    const result = parseObservation(highObs as fhir4.Observation);
    expect(result!.interpretation).toBe("H");
    expect(result!.value).toBe(15.0);
  });

  it("returns null for an unknown LOINC code", () => {
    const unknownObs = {
      ...mockObservation,
      code: { coding: [{ system: "http://loinc.org", code: "99999-9" }] },
    };
    expect(parseObservation(unknownObs as fhir4.Observation)).toBeNull();
  });

  it("handles missing referenceRange", () => {
    const noRange = { ...mockObservation, referenceRange: undefined };
    const result = parseObservation(noRange as fhir4.Observation);
    expect(result!.referenceRange).toEqual({ low: null, high: null });
  });
});

describe("groupByComponent", () => {
  const makeObs = (
    code: string,
    value: number,
    date: string
  ): fhir4.Observation => ({
    resourceType: "Observation",
    status: "final",
    code: { coding: [{ system: "http://loinc.org", code }] },
    valueQuantity: { value, unit: "g/dL" },
    referenceRange: [{ low: { value: 13.5 }, high: { value: 17.5 } }],
    interpretation: [{ coding: [{ code: "N" }] }],
    effectiveDateTime: date,
  });

  it("groups observations by component with latest first", () => {
    const observations = [
      makeObs("718-7", 14.0, "2026-01-10T10:00:00Z"),
      makeObs("718-7", 13.8, "2026-01-05T10:00:00Z"),
      makeObs("718-7", 15.2, "2026-01-15T10:00:00Z"),
      makeObs("6690-2", 7.5, "2026-01-15T10:00:00Z"),
    ];

    const grouped = groupByComponent(observations);

    expect(grouped).toHaveLength(2);

    const wbc = grouped.find((g) => g.component.name === "WBC");
    expect(wbc).toBeDefined();
    expect(wbc!.latest.value).toBe(7.5);
    expect(wbc!.trend).toHaveLength(1);

    const hgb = grouped.find((g) => g.component.name === "Hemoglobin");
    expect(hgb).toBeDefined();
    expect(hgb!.latest.value).toBe(15.2);
    expect(hgb!.trend).toHaveLength(3);
    expect(hgb!.trend[0].date).toBe("2026-01-05T10:00:00Z");
    expect(hgb!.trend[2].date).toBe("2026-01-15T10:00:00Z");
  });

  it("returns empty array for no observations", () => {
    expect(groupByComponent([])).toEqual([]);
  });

  it("sorts results by CBC display order", () => {
    const observations = [
      makeObs("777-3", 250, "2026-01-15T10:00:00Z"),
      makeObs("6690-2", 7.5, "2026-01-15T10:00:00Z"),
    ];
    const grouped = groupByComponent(observations);
    expect(grouped[0].component.name).toBe("WBC");
    expect(grouped[1].component.name).toBe("Platelets");
  });
});
