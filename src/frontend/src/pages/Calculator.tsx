import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Droplets, RefreshCw, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useBackend } from "../hooks/use-backend";
import type { WQIResult, WaterParams } from "../types/wqi";
import { WQI_CATEGORY_COLORS } from "../types/wqi";

const STORAGE_KEY = "wqi-calculator-last-params";

const DEFAULT_PARAMS: WaterParams = {
  pH: 7.0,
  dissolvedOxygen: 8.5,
  bod: 2.0,
  turbidity: 2.5,
  tds: 250,
};

const PARAM_CONFIGS = [
  {
    key: "pH" as keyof WaterParams,
    label: "pH",
    unit: "",
    min: 0,
    max: 14,
    step: 0.1,
    description: "Acidity/alkalinity level (ideal: 6.5–8.5)",
  },
  {
    key: "dissolvedOxygen" as keyof WaterParams,
    label: "Dissolved Oxygen",
    unit: "mg/L",
    min: 0,
    max: 20,
    step: 0.1,
    description: "Oxygen available for aquatic life (ideal: >7)",
  },
  {
    key: "bod" as keyof WaterParams,
    label: "BOD",
    unit: "mg/L",
    min: 0,
    max: 30,
    step: 0.1,
    description: "Biological Oxygen Demand (ideal: <2)",
  },
  {
    key: "turbidity" as keyof WaterParams,
    label: "Turbidity",
    unit: "NTU",
    min: 0,
    max: 50,
    step: 0.1,
    description: "Water clarity (ideal: <1 NTU)",
  },
  {
    key: "tds" as keyof WaterParams,
    label: "Total Dissolved Solids",
    unit: "mg/L",
    min: 0,
    max: 1000,
    step: 1,
    description: "Dissolved minerals/salts (ideal: <300)",
  },
];

type FieldErrors = Partial<Record<keyof WaterParams, string>>;

function validateParams(
  values: Record<keyof WaterParams, string>,
): FieldErrors {
  const errors: FieldErrors = {};
  for (const config of PARAM_CONFIGS) {
    const raw = values[config.key];
    if (raw === "" || raw === undefined) {
      errors[config.key] = "This field is required";
      continue;
    }
    const num = Number(raw);
    if (Number.isNaN(num)) {
      errors[config.key] = "Must be a numeric value";
      continue;
    }
    if (num < config.min || num > config.max) {
      errors[config.key] = `Must be between ${config.min} and ${config.max}`;
    }
  }
  return errors;
}

// ── WQI Gauge using RadialBarChart ───────────────────────────────────────────

const GAUGE_COLORS: Record<string, string> = {
  Excellent: "oklch(0.6 0.16 150)",
  Good: "oklch(0.72 0.15 85)",
  Medium: "oklch(0.65 0.18 50)",
  Poor: "oklch(0.6 0.2 25)",
  "Very Poor": "oklch(0.35 0.22 25)",
};

function WQIGauge({ score, category }: { score: number; category: string }) {
  const fillColor = GAUGE_COLORS[category] ?? "oklch(0.6 0.16 150)";
  const data = [
    { name: "WQI", value: score, fill: fillColor },
    { name: "Remainder", value: 100 - score, fill: "transparent" },
  ];

  return (
    <div className="relative flex items-center justify-center">
      <ResponsiveContainer width="100%" height={180}>
        <RadialBarChart
          cx="50%"
          cy="85%"
          innerRadius="60%"
          outerRadius="95%"
          startAngle={180}
          endAngle={0}
          data={data}
          barSize={18}
        >
          <RadialBar
            dataKey="value"
            cornerRadius={8}
            background={{ fill: "oklch(var(--muted))" }}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.fill} />
            ))}
          </RadialBar>
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute bottom-6 flex flex-col items-center">
        <span
          className="text-5xl font-bold font-display leading-none"
          style={{ color: fillColor }}
        >
          {score}
        </span>
        <span className="text-xs text-muted-foreground mt-1 font-medium tracking-wide uppercase">
          WQI Score
        </span>
      </div>
    </div>
  );
}

// ── Parameter Bar Chart ───────────────────────────────────────────────────────

interface BarDataItem {
  name: string;
  qi: number;
  fill: string;
}

function SubIndexBarChart({ data }: { data: BarDataItem[] }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart
        data={data}
        margin={{ top: 4, right: 8, left: -16, bottom: 4 }}
        barSize={28}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="oklch(var(--border))"
          vertical={false}
        />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: "oklch(var(--muted-foreground))" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 11, fill: "oklch(var(--muted-foreground))" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "oklch(var(--card))",
            border: "1px solid oklch(var(--border))",
            borderRadius: "0.5rem",
            fontSize: "12px",
            color: "oklch(var(--foreground))",
          }}
          formatter={(value: number) => [`${value.toFixed(1)}`, "Sub-index"]}
          cursor={{ fill: "oklch(var(--muted) / 0.4)" }}
        />
        <Bar dataKey="qi" radius={[4, 4, 0, 0]}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── CategoryBadge ─────────────────────────────────────────────────────────────

function CategoryBadge({ category }: { category: string }) {
  const styleMap: Record<string, React.CSSProperties> = {
    Excellent: {
      background: "oklch(0.6 0.16 150 / 0.15)",
      color: "oklch(0.6 0.16 150)",
      borderColor: "oklch(0.6 0.16 150 / 0.35)",
    },
    Good: {
      background: "oklch(0.72 0.15 85 / 0.15)",
      color: "oklch(0.72 0.15 85)",
      borderColor: "oklch(0.72 0.15 85 / 0.35)",
    },
    Medium: {
      background: "oklch(0.65 0.18 50 / 0.15)",
      color: "oklch(0.65 0.18 50)",
      borderColor: "oklch(0.65 0.18 50 / 0.35)",
    },
    Poor: {
      background: "oklch(0.6 0.2 25 / 0.15)",
      color: "oklch(0.6 0.2 25)",
      borderColor: "oklch(0.6 0.2 25 / 0.35)",
    },
    "Very Poor": {
      background: "oklch(0.35 0.22 25 / 0.15)",
      color: "oklch(0.35 0.22 25)",
      borderColor: "oklch(0.35 0.22 25 / 0.35)",
    },
  };

  return (
    <span
      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border"
      style={styleMap[category] ?? {}}
    >
      {category}
    </span>
  );
}

// ── Sub-index bar color by value ──────────────────────────────────────────────

function subIndexColor(qi: number): string {
  if (qi >= 90) return "oklch(0.6 0.16 150)";
  if (qi >= 70) return "oklch(0.72 0.15 85)";
  if (qi >= 50) return "oklch(0.65 0.18 50)";
  if (qi >= 25) return "oklch(0.6 0.2 25)";
  return "oklch(0.35 0.22 25)";
}

// ── Main Calculator Page ──────────────────────────────────────────────────────

export function CalculatorPage() {
  const { calculateWQI, saveToHistory } = useBackend();

  // Restore from localStorage or use defaults
  const [fieldValues, setFieldValues] = useState<
    Record<keyof WaterParams, string>
  >(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<
          Record<keyof WaterParams, string>
        >;
        return {
          pH: parsed.pH ?? String(DEFAULT_PARAMS.pH),
          dissolvedOxygen:
            parsed.dissolvedOxygen ?? String(DEFAULT_PARAMS.dissolvedOxygen),
          bod: parsed.bod ?? String(DEFAULT_PARAMS.bod),
          turbidity: parsed.turbidity ?? String(DEFAULT_PARAMS.turbidity),
          tds: parsed.tds ?? String(DEFAULT_PARAMS.tds),
        };
      }
    } catch {
      /* ignore */
    }
    return {
      pH: String(DEFAULT_PARAMS.pH),
      dissolvedOxygen: String(DEFAULT_PARAMS.dissolvedOxygen),
      bod: String(DEFAULT_PARAMS.bod),
      turbidity: String(DEFAULT_PARAMS.turbidity),
      tds: String(DEFAULT_PARAMS.tds),
    };
  });

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof WaterParams, boolean>>
  >({});
  const [locationName, setLocationName] = useState("Manual Entry");
  const [result, setResult] = useState<WQIResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);

  // Persist to localStorage whenever field values change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fieldValues));
    } catch {
      /* ignore */
    }
  }, [fieldValues]);

  function handleFieldChange(key: keyof WaterParams, value: string) {
    setFieldValues((prev) => ({ ...prev, [key]: value }));
    if (touched[key]) {
      const errs = validateParams({ ...fieldValues, [key]: value });
      setFieldErrors((prev) => ({ ...prev, [key]: errs[key] }));
    }
  }

  function handleBlur(key: keyof WaterParams) {
    setTouched((prev) => ({ ...prev, [key]: true }));
    const errs = validateParams(fieldValues);
    setFieldErrors((prev) => ({ ...prev, [key]: errs[key] }));
  }

  async function handleCalculate() {
    // Touch all fields and validate
    const allTouched = Object.fromEntries(
      PARAM_CONFIGS.map((c) => [c.key, true]),
    ) as Record<keyof WaterParams, boolean>;
    setTouched(allTouched);
    const errors = validateParams(fieldValues);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const params: WaterParams = {
      pH: Number(fieldValues.pH),
      dissolvedOxygen: Number(fieldValues.dissolvedOxygen),
      bod: Number(fieldValues.bod),
      turbidity: Number(fieldValues.turbidity),
      tds: Number(fieldValues.tds),
    };

    setIsCalculating(true);
    setCalcError(null);
    try {
      const res = await calculateWQI(params);
      setResult(res);
      await saveToHistory(res, locationName);
    } catch (err) {
      setCalcError(
        err instanceof Error
          ? err.message
          : "Calculation failed. Please try again.",
      );
    } finally {
      setIsCalculating(false);
    }
  }

  function handleReset() {
    const defaults: Record<keyof WaterParams, string> = {
      pH: String(DEFAULT_PARAMS.pH),
      dissolvedOxygen: String(DEFAULT_PARAMS.dissolvedOxygen),
      bod: String(DEFAULT_PARAMS.bod),
      turbidity: String(DEFAULT_PARAMS.turbidity),
      tds: String(DEFAULT_PARAMS.tds),
    };
    setFieldValues(defaults);
    setFieldErrors({});
    setTouched({});
    setResult(null);
    setCalcError(null);
    setLocationName("Manual Entry");
    localStorage.removeItem(STORAGE_KEY);
  }

  // Build chart data from result
  const barChartData: BarDataItem[] = result
    ? result.subIndices.map((si) => ({
        name:
          si.parameter === "Dissolved Oxygen"
            ? "DO"
            : si.parameter === "Total Dissolved Solids"
              ? "TDS"
              : si.parameter,
        qi: +si.subIndex.toFixed(1),
        fill: subIndexColor(si.subIndex),
      }))
    : [];

  const scoreColor = result ? GAUGE_COLORS[result.category] : undefined;

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-ocid="calculator.page">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold font-display text-foreground tracking-tight">
          WQI Calculator
        </h2>
        <p className="text-muted-foreground mt-1">
          Enter water quality parameters to calculate the Water Quality Index
          score
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Input Form ─────────────────────────────────────── */}
        <Card className="card-elevated" data-ocid="calculator.input_card">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Droplets className="w-4 h-4 text-primary" />
              Water Parameters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Location name */}
            <div>
              <Label
                htmlFor="location-name"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
              >
                Location Name
              </Label>
              <Input
                id="location-name"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g. River Station A"
                className="mt-1"
                data-ocid="calculator.location_input"
              />
            </div>

            {/* Parameter inputs */}
            {PARAM_CONFIGS.map((config) => {
              const error = fieldErrors[config.key];
              const isTouched = touched[config.key];
              return (
                <div key={config.key}>
                  <Label
                    htmlFor={config.key}
                    className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
                  >
                    {config.label}
                    {config.unit && (
                      <span className="normal-case ml-1">({config.unit})</span>
                    )}
                  </Label>
                  <p className="text-xs text-muted-foreground mb-1">
                    {config.description}
                  </p>
                  <Input
                    id={config.key}
                    type="number"
                    min={config.min}
                    max={config.max}
                    step={config.step}
                    value={fieldValues[config.key]}
                    onChange={(e) =>
                      handleFieldChange(config.key, e.target.value)
                    }
                    onBlur={() => handleBlur(config.key)}
                    className={
                      isTouched && error
                        ? "border-destructive focus-visible:ring-destructive"
                        : ""
                    }
                    data-ocid={`calculator.param.${config.key}`}
                    aria-invalid={isTouched && !!error}
                    aria-describedby={
                      isTouched && error ? `${config.key}-error` : undefined
                    }
                  />
                  {isTouched && error && (
                    <p
                      id={`${config.key}-error`}
                      className="text-xs text-destructive mt-1 flex items-center gap-1"
                      data-ocid={`calculator.${config.key}.field_error`}
                    >
                      <AlertCircle className="w-3 h-3" />
                      {error}
                    </p>
                  )}
                </div>
              );
            })}

            {/* Calc error */}
            {calcError && (
              <div
                className="flex items-start gap-2 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-sm text-destructive"
                data-ocid="calculator.error_state"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                {calcError}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                onClick={handleCalculate}
                disabled={isCalculating}
                className="flex-1"
                data-ocid="calculator.calculate_button"
              >
                {isCalculating ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Calculating…
                  </>
                ) : (
                  <>
                    <Droplets className="w-4 h-4 mr-2" />
                    Calculate WQI
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                data-ocid="calculator.reset_button"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* ── Results Panel ──────────────────────────────────── */}
        <div className="space-y-4">
          {isCalculating ? (
            <Card
              className="card-elevated"
              data-ocid="calculator.loading_state"
            >
              <CardContent className="pt-6 space-y-4">
                <Skeleton className="h-[180px] w-full rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </CardContent>
            </Card>
          ) : result ? (
            <>
              {/* Score Card with Gauge */}
              <Card
                className="card-elevated"
                data-ocid="calculator.result_card"
              >
                <CardContent className="pt-4 pb-2">
                  <WQIGauge score={result.score} category={result.category} />
                  <div className="flex flex-col items-center gap-2 pb-4">
                    <CategoryBadge category={result.category} />
                    {/* Score scale */}
                    <div className="w-full mt-4 px-1">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>0</span>
                        <span>25</span>
                        <span>50</span>
                        <span>70</span>
                        <span>90</span>
                        <span>100</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${result.score}%`,
                            background: scoreColor,
                          }}
                          data-ocid="calculator.wqi_score"
                        />
                      </div>
                      <div className="flex justify-between text-xs mt-1 text-muted-foreground">
                        <span>Very Poor</span>
                        <span>Poor</span>
                        <span>Medium</span>
                        <span>Good</span>
                        <span>Excellent</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Sub-index Bar Chart */}
              <Card
                className="card-elevated"
                data-ocid="calculator.barchart_card"
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">
                    Sub-Index Scores (Qᵢ)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <SubIndexBarChart data={barChartData} />
                </CardContent>
              </Card>

              {/* Sub-index Breakdown Table */}
              <Card
                className="card-elevated"
                data-ocid="calculator.subindices_card"
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">
                    Parameter Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {result.subIndices.map((si, idx) => (
                    <div
                      key={si.parameter}
                      className="flex items-center gap-3"
                      data-ocid={`calculator.subindex.item.${idx + 1}`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center text-xs mb-1">
                          <span className="font-medium text-foreground truncate">
                            {si.parameter}
                          </span>
                          <div className="flex items-center gap-2 shrink-0 ml-2">
                            <span className="text-muted-foreground">
                              {si.value} {si.unit !== "pH" ? si.unit : ""}
                            </span>
                            <Badge
                              variant="outline"
                              className="text-xs px-1.5 py-0 tabular-nums"
                            >
                              {si.subIndex.toFixed(0)}
                            </Badge>
                          </div>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${si.subIndex}%`,
                              background: subIndexColor(si.subIndex),
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </>
          ) : (
            /* Empty state */
            <Card
              className="card-elevated h-full min-h-72"
              data-ocid="calculator.empty_state"
            >
              <CardContent className="flex flex-col items-center justify-center h-full min-h-72 text-center space-y-4 py-10">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Droplets className="w-8 h-8 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-foreground text-lg">
                    Ready to Analyze
                  </p>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    Enter water quality parameters on the left and click{" "}
                    <span className="font-medium text-foreground">
                      Calculate WQI
                    </span>{" "}
                    to see the full analysis with charts.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 w-full max-w-xs">
                  {["Gauge Chart", "Bar Chart", "Breakdown"].map((label) => (
                    <div
                      key={label}
                      className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted/60"
                    >
                      <div className="w-6 h-6 rounded bg-muted" />
                      <span className="text-xs text-muted-foreground">
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
