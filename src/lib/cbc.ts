import type { CBCComponent, CBCResult, CBCTrendPoint, CBCComponentWithTrend } from "./types";

export const CBC_COMPONENTS: CBCComponent[] = [
  { name: "WBC", loincCode: "6690-2", displayOrder: 0 },
  { name: "RBC", loincCode: "789-8", displayOrder: 1 },
  { name: "Hemoglobin", loincCode: "718-7", displayOrder: 2 },
  { name: "Hematocrit", loincCode: "4544-3", displayOrder: 3 },
  { name: "MCV", loincCode: "787-2", displayOrder: 4 },
  { name: "MCH", loincCode: "785-6", displayOrder: 5 },
  { name: "MCHC", loincCode: "786-4", displayOrder: 6 },
  { name: "RDW", loincCode: "788-0", displayOrder: 7 },
  { name: "Platelets", loincCode: "777-3", displayOrder: 8 },
  { name: "MPV", loincCode: "32623-1", displayOrder: 9 },
];

const codeMap = new Map(CBC_COMPONENTS.map((c) => [c.loincCode, c]));

export function getComponentByCode(code: string): CBCComponent | undefined {
  return codeMap.get(code);
}

export function parseObservation(obs: fhir4.Observation): CBCResult | null {
  const coding = obs.code?.coding?.find(
    (c) => c.system === "http://loinc.org"
  );
  if (!coding?.code) return null;

  const component = getComponentByCode(coding.code);
  if (!component) return null;

  const range = obs.referenceRange?.[0];
  const interpCode = obs.interpretation?.[0]?.coding?.[0]?.code;

  return {
    component,
    value: obs.valueQuantity?.value ?? null,
    unit: obs.valueQuantity?.unit ?? "",
    referenceRange: {
      low: range?.low?.value ?? null,
      high: range?.high?.value ?? null,
    },
    interpretation:
      interpCode === "H" || interpCode === "L" || interpCode === "N"
        ? interpCode
        : null,
    effectiveDateTime: obs.effectiveDateTime ?? "",
  };
}

export function groupByComponent(
  observations: fhir4.Observation[]
): CBCComponentWithTrend[] {
  const byCode = new Map<string, CBCResult[]>();

  for (const obs of observations) {
    const result = parseObservation(obs);
    if (!result) continue;
    const code = result.component.loincCode;
    if (!byCode.has(code)) byCode.set(code, []);
    byCode.get(code)!.push(result);
  }

  const grouped: CBCComponentWithTrend[] = [];

  for (const [, results] of byCode) {
    results.sort(
      (a, b) =>
        new Date(a.effectiveDateTime).getTime() -
        new Date(b.effectiveDateTime).getTime()
    );

    const latest = results[results.length - 1];
    const trend: CBCTrendPoint[] = results
      .filter((r) => r.value !== null)
      .map((r) => ({ date: r.effectiveDateTime, value: r.value! }));

    grouped.push({ component: latest.component, latest, trend });
  }

  grouped.sort((a, b) => a.component.displayOrder - b.component.displayOrder);
  return grouped;
}
