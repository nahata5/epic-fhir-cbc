export interface CBCComponent {
  name: string;
  loincCode: string;
  displayOrder: number;
}

export interface CBCResult {
  component: CBCComponent;
  value: number | null;
  unit: string;
  referenceRange: { low: number | null; high: number | null };
  interpretation: "H" | "L" | "N" | null;
  effectiveDateTime: string;
}

export interface CBCTrendPoint {
  date: string;
  value: number;
}

export interface CBCComponentWithTrend {
  component: CBCComponent;
  latest: CBCResult;
  trend: CBCTrendPoint[];
}

export interface PatientInfo {
  id: string;
  name: string;
  birthDate: string;
  mrn: string;
}
