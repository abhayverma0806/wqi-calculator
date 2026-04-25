import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useBackend } from "@/hooks/use-backend";
import {
  type HistoryEntry,
  type WQICategory,
  WQI_CATEGORY_COLORS,
} from "@/types/wqi";
import { AlertTriangle, Clock, History, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  CartesianGrid,
  Dot,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// ── Category badge ────────────────────────────────────────────────────────────

function CategoryBadge({ category }: { category: WQICategory }) {
  const colorVar = WQI_CATEGORY_COLORS[category];
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap"
      style={{
        background: `oklch(${colorVar} / 0.15)`,
        color: `oklch(${colorVar})`,
        borderColor: `oklch(${colorVar} / 0.3)`,
      }}
    >
      {category}
    </span>
  );
}

// ── Chart helpers ─────────────────────────────────────────────────────────────

interface ChartPoint {
  index: number;
  dateLabel: string;
  score: number;
  category: WQICategory;
}

function formatDate(ts: bigint): string {
  return new Date(Number(ts)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(ts: bigint): string {
  return new Date(Number(ts)).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface CustomDotProps {
  cx?: number;
  cy?: number;
  payload?: ChartPoint;
  index?: number;
}

function WQIDot(props: CustomDotProps) {
  const { cx, cy, payload } = props;
  if (cx == null || cy == null || !payload) return null;
  const color = WQI_CATEGORY_COLORS[payload.category];
  return (
    <Dot
      cx={cx}
      cy={cy}
      r={4}
      fill={`oklch(${color})`}
      stroke={`oklch(${color} / 0.4)`}
      strokeWidth={2}
    />
  );
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
}

function ChartTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  const color = WQI_CATEGORY_COLORS[point.category];
  return (
    <div className="card-elevated px-3 py-2 text-sm shadow-elevated">
      <p className="text-muted-foreground text-xs mb-1">{point.dateLabel}</p>
      <p
        className="font-semibold font-display text-base"
        style={{ color: `oklch(${color})` }}
      >
        WQI {point.score}
      </p>
      <p className="text-muted-foreground text-xs">{point.category}</p>
    </div>
  );
}

// ── Skeletons ─────────────────────────────────────────────────────────────────

function ChartSkeleton() {
  return (
    <div className="flex items-end gap-1 px-4 h-48">
      {Array.from({ length: 15 }).map((_, i) => (
        <Skeleton
          // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder, no stable id
          key={i}
          className="flex-1 rounded-sm"
          style={{ height: `${28 + ((i * 17 + 31) % 55)}%` }}
        />
      ))}
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: 6 }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder, no stable id
        <Skeleton key={i} className="h-10 w-full rounded" />
      ))}
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div
      data-ocid="history.empty_state"
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <History className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="font-display font-semibold text-lg mb-2">
        No calculations yet
      </h3>
      <p className="text-muted-foreground text-sm max-w-xs">
        Head to the Calculator, enter your water quality parameters, and your
        first WQI result will appear here.
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-6"
        onClick={() => {
          window.location.href = "/";
        }}
        data-ocid="history.go_calculator_button"
      >
        Go to Calculator
      </Button>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export function HistoryPage() {
  const { getHistory, clearHistory } = useBackend();
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getHistory();
      // newest first
      setEntries(
        [...data].sort((a, b) => Number(b.timestamp) - Number(a.timestamp)),
      );
    } finally {
      setLoading(false);
    }
  }, [getHistory]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleClearHistory = useCallback(async () => {
    setClearing(true);
    try {
      await clearHistory();
      setEntries([]);
    } finally {
      setClearing(false);
    }
  }, [clearHistory]);

  // Chart: last 30 entries sorted oldest→newest
  const chartData: ChartPoint[] = entries
    .slice(0, 30)
    .reverse()
    .map((e, i) => ({
      index: i + 1,
      dateLabel: formatDate(e.timestamp),
      score: e.result.score,
      category: e.result.category,
    }));

  const lineColor = "oklch(0.6 0.15 170)";

  return (
    <div className="space-y-6" data-ocid="history.page">
      {/* ── Header ── */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Calculation History
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {loading
              ? "Loading records…"
              : entries.length === 0
                ? "No records yet"
                : `${entries.length} record${entries.length !== 1 ? "s" : ""} stored`}
          </p>
        </div>

        {entries.length > 0 && !loading && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={clearing}
                data-ocid="history.clear_button"
                className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
                {clearing ? "Clearing…" : "Clear History"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent data-ocid="history.dialog">
              <AlertDialogHeader>
                <AlertDialogTitle>Clear all history?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all {entries.length} history
                  entries. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-ocid="history.cancel_button">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleClearHistory}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-ocid="history.confirm_button"
                >
                  Clear All
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* ── Line Chart ── */}
      <Card className="card-elevated" data-ocid="history.chart_panel">
        <CardHeader className="pb-2">
          <CardTitle className="font-display text-base font-semibold flex items-center gap-2">
            <Clock className="w-4 h-4 text-accent" />
            WQI Trend — last 30 calculations
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <ChartSkeleton />
          ) : entries.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
              No data to display yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart
                data={chartData}
                margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(var(--border))"
                  opacity={0.5}
                />
                <XAxis
                  dataKey="dateLabel"
                  tick={{
                    fontSize: 11,
                    fill: "oklch(var(--muted-foreground))",
                  }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{
                    fontSize: 11,
                    fill: "oklch(var(--muted-foreground))",
                  }}
                  tickLine={false}
                  axisLine={false}
                  width={32}
                />
                <Tooltip content={<ChartTooltip />} />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke={lineColor}
                  strokeWidth={2.5}
                  dot={<WQIDot />}
                  activeDot={{
                    r: 6,
                    fill: lineColor,
                    strokeWidth: 0,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* ── Full History Table ── */}
      <Card className="card-elevated" data-ocid="history.table_panel">
        <CardHeader className="pb-2">
          <CardTitle className="font-display text-base font-semibold">
            Full History
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <TableSkeleton />
          ) : entries.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border">
                    <TableHead className="w-10 text-right">#</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className="text-right">pH</TableHead>
                    <TableHead className="text-right">DO (mg/L)</TableHead>
                    <TableHead className="text-right">BOD (mg/L)</TableHead>
                    <TableHead className="text-right">Turbidity</TableHead>
                    <TableHead className="text-right">TDS (mg/L)</TableHead>
                    <TableHead className="text-right">WQI</TableHead>
                    <TableHead>Category</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.map((entry, i) => (
                    <TableRow
                      key={String(entry.id)}
                      className="hover:bg-muted/40 transition-colors"
                      data-ocid={`history.item.${i + 1}`}
                    >
                      <TableCell className="text-right text-muted-foreground text-xs font-mono">
                        {i + 1}
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                        {formatDateTime(entry.timestamp)}
                      </TableCell>
                      <TableCell className="text-sm font-medium max-w-[160px] truncate">
                        {entry.locationName || "—"}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {entry.result.params.pH.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {entry.result.params.dissolvedOxygen.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {entry.result.params.bod.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {entry.result.params.turbidity.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {Math.round(entry.result.params.tds)}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold text-sm">
                        <span
                          style={{
                            color: `oklch(${WQI_CATEGORY_COLORS[entry.result.category]})`,
                          }}
                        >
                          {entry.result.score}
                        </span>
                      </TableCell>
                      <TableCell>
                        <CategoryBadge category={entry.result.category} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Capacity warning ── */}
      {!loading && entries.length >= 50 && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/40 border border-border rounded-lg px-4 py-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Showing the 50 most recent calculations. Clear history to make room.
        </div>
      )}
    </div>
  );
}
