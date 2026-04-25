import { j as jsxRuntimeExports, a as cn, r as reactExports } from "./index-Cx7kRxmB.js";
function Card({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      "data-slot": "card",
      className: cn(
        "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
        className
      ),
      ...props
    }
  );
}
function CardHeader({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      "data-slot": "card-header",
      className: cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className
      ),
      ...props
    }
  );
}
function CardTitle({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      "data-slot": "card-title",
      className: cn("leading-none font-semibold", className),
      ...props
    }
  );
}
function CardContent({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      "data-slot": "card-content",
      className: cn("px-6", className),
      ...props
    }
  );
}
const WQI_CATEGORY_COLORS = {
  Excellent: "var(--chart-1)",
  Good: "var(--chart-2)",
  Medium: "var(--chart-3)",
  Poor: "var(--chart-4)",
  "Very Poor": "var(--chart-5)"
};
function getWQICategory(score) {
  if (score >= 90) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 50) return "Medium";
  if (score >= 25) return "Poor";
  return "Very Poor";
}
function calculateWQILocally(params) {
  const standards = {
    pH: { ideal: 7, max: 8.5, min: 6.5, weight: 0.25, unit: "pH" },
    dissolvedOxygen: { ideal: 9, max: 14.6, min: 0, weight: 0.3, unit: "mg/L" },
    bod: { ideal: 1, max: 5, min: 0, weight: 0.25, unit: "mg/L" },
    turbidity: { ideal: 1, max: 5, min: 0, weight: 0.1, unit: "NTU" },
    tds: { ideal: 50, max: 500, min: 0, weight: 0.1, unit: "mg/L" }
  };
  const subIndices = [];
  let totalWeightedScore = 0;
  let totalWeight = 0;
  const entries = [
    { key: "pH", label: "pH", value: params.pH, std: standards.pH },
    {
      key: "dissolvedOxygen",
      label: "Dissolved Oxygen",
      value: params.dissolvedOxygen,
      std: standards.dissolvedOxygen
    },
    { key: "bod", label: "BOD", value: params.bod, std: standards.bod },
    {
      key: "turbidity",
      label: "Turbidity",
      value: params.turbidity,
      std: standards.turbidity
    },
    { key: "tds", label: "TDS", value: params.tds, std: standards.tds }
  ];
  for (const entry of entries) {
    const { label, value, std } = entry;
    let qi;
    if (label === "pH") {
      const deviation = Math.abs(value - std.ideal);
      qi = Math.max(0, 100 - deviation / (std.max - std.ideal) * 100);
    } else if (label === "Dissolved Oxygen") {
      qi = Math.min(100, value / std.ideal * 100);
    } else {
      qi = Math.max(0, 100 - value / std.max * 100);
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
      standard: std.max
    });
    totalWeightedScore += qi * std.weight;
    totalWeight += std.weight;
  }
  const score = totalWeight > 0 ? Math.round(totalWeightedScore / totalWeight) : 0;
  const category = getWQICategory(score);
  return {
    score,
    category,
    subIndices,
    timestamp: BigInt(Date.now()),
    params
  };
}
const MOCK_LOCATIONS = [
  {
    id: "loc-001",
    name: "Lake Victoria Station A",
    lat: -1.2921,
    lng: 36.8219,
    wqiScore: 82,
    category: "Good",
    params: {
      pH: 7.2,
      dissolvedOxygen: 8.1,
      bod: 1.8,
      turbidity: 2.1,
      tds: 180
    },
    lastUpdated: "2026-04-20"
  },
  {
    id: "loc-002",
    name: "Nairobi River Point B",
    lat: -1.3195,
    lng: 36.8892,
    wqiScore: 38,
    category: "Poor",
    params: {
      pH: 6.2,
      dissolvedOxygen: 4.5,
      bod: 4.1,
      turbidity: 8.2,
      tds: 420
    },
    lastUpdated: "2026-04-21"
  },
  {
    id: "loc-003",
    name: "Tana River Monitoring Site",
    lat: -0.456,
    lng: 39.6582,
    wqiScore: 91,
    category: "Excellent",
    params: {
      pH: 7.5,
      dissolvedOxygen: 9.2,
      bod: 0.9,
      turbidity: 1.2,
      tds: 95
    },
    lastUpdated: "2026-04-22"
  },
  {
    id: "loc-004",
    name: "Mombasa Port Inlet",
    lat: -4.0435,
    lng: 39.6682,
    wqiScore: 55,
    category: "Medium",
    params: {
      pH: 7.8,
      dissolvedOxygen: 6.8,
      bod: 2.9,
      turbidity: 3.8,
      tds: 280
    },
    lastUpdated: "2026-04-19"
  },
  {
    id: "loc-005",
    name: "Rift Valley Reservoir",
    lat: -0.72,
    lng: 36.42,
    wqiScore: 18,
    category: "Very Poor",
    params: {
      pH: 5.5,
      dissolvedOxygen: 2.8,
      bod: 4.8,
      turbidity: 12.5,
      tds: 680
    },
    lastUpdated: "2026-04-18"
  },
  {
    id: "loc-006",
    name: "Aberdare Forest Stream",
    lat: -0.4,
    lng: 36.78,
    wqiScore: 95,
    category: "Excellent",
    params: {
      pH: 7.1,
      dissolvedOxygen: 9.8,
      bod: 0.6,
      turbidity: 0.8,
      tds: 55
    },
    lastUpdated: "2026-04-22"
  }
];
let localHistory = [];
let nextId = BigInt(1);
function useBackend() {
  const calculateWQI = reactExports.useCallback(
    async (params) => {
      await new Promise((r) => setTimeout(r, 300));
      return calculateWQILocally(params);
    },
    []
  );
  const saveToHistory = reactExports.useCallback(
    async (result, locationName) => {
      const entry = {
        id: nextId++,
        result,
        locationName,
        timestamp: BigInt(Date.now())
      };
      localHistory = [entry, ...localHistory].slice(0, 50);
    },
    []
  );
  const getHistory = reactExports.useCallback(async () => {
    await new Promise((r) => setTimeout(r, 100));
    return [...localHistory];
  }, []);
  const clearHistory = reactExports.useCallback(async () => {
    await new Promise((r) => setTimeout(r, 100));
    localHistory = [];
  }, []);
  const getLocationData = reactExports.useCallback(
    async (lat, lng) => {
      await new Promise((r) => setTimeout(r, 400));
      const nearest = MOCK_LOCATIONS.reduce((prev, curr) => {
        const prevDist = Math.abs(prev.lat - lat) + Math.abs(prev.lng - lng);
        const currDist = Math.abs(curr.lat - lat) + Math.abs(curr.lng - lng);
        return currDist < prevDist ? curr : prev;
      });
      const vary = (v, pct = 0.1) => +(v * (1 + (Math.random() - 0.5) * pct)).toFixed(2);
      const params = {
        pH: Math.min(14, Math.max(0, vary(nearest.params.pH, 0.05))),
        dissolvedOxygen: Math.max(
          0,
          vary(nearest.params.dissolvedOxygen, 0.08)
        ),
        bod: Math.max(0, vary(nearest.params.bod, 0.12)),
        turbidity: Math.max(0, vary(nearest.params.turbidity, 0.15)),
        tds: Math.max(0, vary(nearest.params.tds, 0.1))
      };
      const result = calculateWQILocally(params);
      return {
        id: `custom-${Date.now()}`,
        name: `Location (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
        lat,
        lng,
        wqiScore: result.score,
        category: getWQICategory(result.score),
        params,
        lastUpdated: (/* @__PURE__ */ new Date()).toISOString().split("T")[0]
      };
    },
    []
  );
  const getAllLocations = reactExports.useCallback(async () => {
    await new Promise((r) => setTimeout(r, 200));
    return MOCK_LOCATIONS;
  }, []);
  return {
    calculateWQI,
    saveToHistory,
    getHistory,
    clearHistory,
    getLocationData,
    getAllLocations
  };
}
export {
  Card as C,
  WQI_CATEGORY_COLORS as W,
  CardHeader as a,
  CardTitle as b,
  CardContent as c,
  calculateWQILocally as d,
  useBackend as u
};
