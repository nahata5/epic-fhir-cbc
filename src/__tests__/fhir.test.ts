import { describe, it, expect } from "vitest";
import { buildObservationQuery, parsePatientResource } from "../lib/fhir";

describe("buildObservationQuery", () => {
  it("builds a FHIR query string with all CBC LOINC codes", () => {
    const query = buildObservationQuery();
    expect(query).toContain("Observation");
    expect(query).toContain("category=laboratory");
    expect(query).toContain("6690-2");
    expect(query).toContain("718-7");
    expect(query).toContain("777-3");
    expect(query).toContain("_sort=-date");
    expect(query).toContain("_count=50");
  });
});

describe("parsePatientResource", () => {
  it("extracts name, DOB, and MRN from a Patient resource", () => {
    const patient = {
      resourceType: "Patient" as const,
      id: "abc123",
      name: [{ family: "Smith", given: ["John", "A"] }],
      birthDate: "1980-05-15",
      identifier: [
        {
          type: { coding: [{ code: "MR" }] },
          value: "MRN12345",
        },
      ],
    };
    const info = parsePatientResource(patient);
    expect(info.name).toBe("Smith, John A");
    expect(info.birthDate).toBe("1980-05-15");
    expect(info.mrn).toBe("MRN12345");
    expect(info.id).toBe("abc123");
  });

  it("handles missing name gracefully", () => {
    const patient = { resourceType: "Patient" as const, id: "abc" };
    const info = parsePatientResource(patient);
    expect(info.name).toBe("Unknown");
  });

  it("falls back to patient ID when no MRN identifier", () => {
    const patient = {
      resourceType: "Patient" as const,
      id: "abc",
      name: [{ family: "Doe" }],
    };
    const info = parsePatientResource(patient);
    expect(info.mrn).toBe("abc");
  });
});
