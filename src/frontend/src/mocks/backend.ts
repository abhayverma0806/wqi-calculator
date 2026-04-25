import type { backendInterface } from "../backend.d";
import { WQICategory } from "../backend.d";

export const mockBackend: backendInterface = {
  calculateWQI: async (params, locationName) => ({
    subIndices: [
      { parameter: "pH", value: params.pH, qi: 85.0, weight: 0.20 },
      { parameter: "Dissolved Oxygen", value: params.dissolvedOxygen, qi: 78.5, weight: 0.25 },
      { parameter: "BOD", value: params.bod, qi: 70.2, weight: 0.20 },
      { parameter: "Turbidity", value: params.turbidity, qi: 65.0, weight: 0.15 },
      { parameter: "TDS", value: params.tds, qi: 80.0, weight: 0.20 },
    ],
    score: 76.5,
    timestamp: BigInt(Date.now()),
    category: WQICategory.Good,
    locationName: locationName,
    params: params,
  }),

  clearHistory: async () => undefined,

  getAllLocations: async () => [
    {
      id: "loc-1",
      name: "Amazon River Basin",
      params: { pH: 7.2, dissolvedOxygen: 8.5, bod: 2.1, turbidity: 3.0, tds: 120 },
    },
    {
      id: "loc-2",
      name: "Ganges River",
      params: { pH: 6.8, dissolvedOxygen: 5.2, bod: 8.3, turbidity: 12.0, tds: 450 },
    },
    {
      id: "loc-3",
      name: "Rhine River",
      params: { pH: 7.5, dissolvedOxygen: 9.1, bod: 1.5, turbidity: 2.0, tds: 200 },
    },
    {
      id: "loc-4",
      name: "Yangtze River",
      params: { pH: 7.0, dissolvedOxygen: 6.8, bod: 4.2, turbidity: 8.5, tds: 310 },
    },
  ],

  getHistory: async () => [
    {
      id: BigInt(1),
      result: {
        subIndices: [
          { parameter: "pH", value: 7.2, qi: 85.0, weight: 0.20 },
          { parameter: "Dissolved Oxygen", value: 8.5, qi: 90.0, weight: 0.25 },
          { parameter: "BOD", value: 2.1, qi: 82.0, weight: 0.20 },
          { parameter: "Turbidity", value: 3.0, qi: 78.0, weight: 0.15 },
          { parameter: "TDS", value: 120, qi: 88.0, weight: 0.20 },
        ],
        score: 85.0,
        timestamp: BigInt(Date.now() - 86400000),
        category: WQICategory.Good,
        locationName: "Amazon River Basin",
        params: { pH: 7.2, dissolvedOxygen: 8.5, bod: 2.1, turbidity: 3.0, tds: 120 },
      },
    },
    {
      id: BigInt(2),
      result: {
        subIndices: [
          { parameter: "pH", value: 6.8, qi: 70.0, weight: 0.20 },
          { parameter: "Dissolved Oxygen", value: 5.2, qi: 55.0, weight: 0.25 },
          { parameter: "BOD", value: 8.3, qi: 40.0, weight: 0.20 },
          { parameter: "Turbidity", value: 12.0, qi: 35.0, weight: 0.15 },
          { parameter: "TDS", value: 450, qi: 45.0, weight: 0.20 },
        ],
        score: 49.5,
        timestamp: BigInt(Date.now() - 172800000),
        category: WQICategory.Poor,
        locationName: "Ganges River",
        params: { pH: 6.8, dissolvedOxygen: 5.2, bod: 8.3, turbidity: 12.0, tds: 450 },
      },
    },
    {
      id: BigInt(3),
      result: {
        subIndices: [
          { parameter: "pH", value: 7.5, qi: 92.0, weight: 0.20 },
          { parameter: "Dissolved Oxygen", value: 9.1, qi: 95.0, weight: 0.25 },
          { parameter: "BOD", value: 1.5, qi: 93.0, weight: 0.20 },
          { parameter: "Turbidity", value: 2.0, qi: 89.0, weight: 0.15 },
          { parameter: "TDS", value: 200, qi: 91.0, weight: 0.20 },
        ],
        score: 92.0,
        timestamp: BigInt(Date.now() - 259200000),
        category: WQICategory.Excellent,
        locationName: "Rhine River",
        params: { pH: 7.5, dissolvedOxygen: 9.1, bod: 1.5, turbidity: 2.0, tds: 200 },
      },
    },
    {
      id: BigInt(4),
      result: {
        subIndices: [
          { parameter: "pH", value: 7.0, qi: 80.0, weight: 0.20 },
          { parameter: "Dissolved Oxygen", value: 6.8, qi: 72.0, weight: 0.25 },
          { parameter: "BOD", value: 4.2, qi: 65.0, weight: 0.20 },
          { parameter: "Turbidity", value: 8.5, qi: 58.0, weight: 0.15 },
          { parameter: "TDS", value: 310, qi: 68.0, weight: 0.20 },
        ],
        score: 68.7,
        timestamp: BigInt(Date.now() - 345600000),
        category: WQICategory.Medium,
        locationName: "Yangtze River",
        params: { pH: 7.0, dissolvedOxygen: 6.8, bod: 4.2, turbidity: 8.5, tds: 310 },
      },
    },
  ],

  getLocationData: async (locationId) => {
    const locations: Record<string, { id: string; name: string; params: { pH: number; dissolvedOxygen: number; bod: number; turbidity: number; tds: number } }> = {
      "loc-1": { id: "loc-1", name: "Amazon River Basin", params: { pH: 7.2, dissolvedOxygen: 8.5, bod: 2.1, turbidity: 3.0, tds: 120 } },
      "loc-2": { id: "loc-2", name: "Ganges River", params: { pH: 6.8, dissolvedOxygen: 5.2, bod: 8.3, turbidity: 12.0, tds: 450 } },
    };
    return locations[locationId] ?? null;
  },
};
