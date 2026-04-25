export interface WaterParams {
  pH: number;
  dissolvedOxygen: number;
  bod: number;
  turbidity: number;
  tds: number;
}

export interface SubIndex {
  parameter: string;
  value: number;
  normalizedValue: number;
  weight: number;
  subIndex: number;
  unit: string;
  standard: number;
}

export type WQICategory =
  | "Excellent"
  | "Good"
  | "Medium"
  | "Poor"
  | "Very Poor";

export interface WQIResult {
  score: number;
  category: WQICategory;
  subIndices: SubIndex[];
  timestamp: bigint;
  params: WaterParams;
}

export interface HistoryEntry {
  id: bigint;
  result: WQIResult;
  locationName: string;
  timestamp: bigint;
}

export interface Location {
  id: string;
  name: string;
  lat: number;
  lng: number;
  wqiScore: number;
  category: WQICategory;
  params: WaterParams;
  lastUpdated: string;
}

export interface CSVRow {
  pH?: string;
  dissolvedOxygen?: string;
  bod?: string;
  turbidity?: string;
  tds?: string;
  location?: string;
  [key: string]: string | undefined;
}

export const WQI_CATEGORY_COLORS: Record<WQICategory, string> = {
  Excellent: "var(--chart-1)",
  Good: "var(--chart-2)",
  Medium: "var(--chart-3)",
  Poor: "var(--chart-4)",
  "Very Poor": "var(--chart-5)",
};

export const WQI_CATEGORY_RANGES: Record<WQICategory, [number, number]> = {
  Excellent: [90, 100],
  Good: [70, 89],
  Medium: [50, 69],
  Poor: [25, 49],
  "Very Poor": [0, 24],
};

export function getWQICategory(score: number): WQICategory {
  if (score >= 90) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 50) return "Medium";
  if (score >= 25) return "Poor";
  return "Very Poor";
}

export function calculateWQILocally(params: WaterParams): WQIResult {
  const standards = {
    pH: { ideal: 7, max: 8.5, min: 6.5, weight: 0.25, unit: "pH" },
    dissolvedOxygen: { ideal: 9, max: 14.6, min: 0, weight: 0.3, unit: "mg/L" },
    bod: { ideal: 1, max: 5, min: 0, weight: 0.25, unit: "mg/L" },
    turbidity: { ideal: 1, max: 5, min: 0, weight: 0.1, unit: "NTU" },
    tds: { ideal: 50, max: 500, min: 0, weight: 0.1, unit: "mg/L" },
  };

  const subIndices: SubIndex[] = [];
  let totalWeightedScore = 0;
  let totalWeight = 0;

  const entries = [
    { key: "pH", label: "pH", value: params.pH, std: standards.pH },
    {
      key: "dissolvedOxygen",
      label: "Dissolved Oxygen",
      value: params.dissolvedOxygen,
      std: standards.dissolvedOxygen,
    },
    { key: "bod", label: "BOD", value: params.bod, std: standards.bod },
    {
      key: "turbidity",
      label: "Turbidity",
      value: params.turbidity,
      std: standards.turbidity,
    },
    { key: "tds", label: "TDS", value: params.tds, std: standards.tds },
  ];

  for (const entry of entries) {
    const { label, value, std } = entry;
    let qi: number;

    if (label === "pH") {
      const deviation = Math.abs(value - std.ideal);
      qi = Math.max(0, 100 - (deviation / (std.max - std.ideal)) * 100);
    } else if (label === "Dissolved Oxygen") {
      qi = Math.min(100, (value / std.ideal) * 100);
    } else {
      qi = Math.max(0, 100 - (value / std.max) * 100);
    }

    qi = Math.min(100, Math.max(0, qi));
    const normalizedValue = value / std.max;

    subIndices.push({
      parameter: label,
      value,
      normalizedValue,
      weight: std.weight,
      subIndex: qi,
      unit: std.unit,
      standard: std.max,
    });

    totalWeightedScore += qi * std.weight;
    totalWeight += std.weight;
  }

  const score =
    totalWeight > 0 ? Math.round(totalWeightedScore / totalWeight) : 0;
  const category = getWQICategory(score);

  return {
    score,
    category,
    subIndices,
    timestamp: BigInt(Date.now()),
    params,
  };
}
