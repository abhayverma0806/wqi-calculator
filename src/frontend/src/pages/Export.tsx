import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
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
  type CSVRow,
  type WQICategory,
  type WaterParams,
  calculateWQILocally,
} from "@/types/wqi";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileDown,
  FileText,
  Table2,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

interface ParsedRow {
  rowIndex: number;
  params: WaterParams;
  location: string;
  raw: CSVRow;
}

interface ProcessedRow extends ParsedRow {
  wqi: number;
  category: WQICategory;
  error?: string;
}

interface ParseError {
  row: number;
  message: string;
}

interface UploadStats {
  total: number;
  success: number;
  errors: number;
}

const REQUIRED_COLUMNS = ["ph", "do", "bod", "turbidity", "tds"];

const SAMPLE_CSV = `ph,do,bod,turbidity,tds,location
7.2,8.1,1.8,2.1,180,Lake Victoria Station A
6.2,4.5,4.1,8.2,420,Nairobi River Point B
7.5,9.2,0.9,1.2,95,Tana River Monitoring Site
7.8,6.8,2.9,3.8,280,Mombasa Port Inlet
5.5,2.8,4.8,12.5,680,Rift Valley Reservoir
7.1,9.8,0.6,0.8,55,Aberdare Forest Stream`;

function getCategoryBadgeClass(category: WQICategory): string {
  if (category === "Excellent" || category === "Good") return "badge-success";
  if (category === "Medium") return "badge-warning";
  return "badge-destructive";
}

function parseCSVText(text: string): { rows: CSVRow[]; error?: string } {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) {
    return {
      rows: [],
      error: "CSV must have a header row and at least one data row.",
    };
  }
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const missing = REQUIRED_COLUMNS.filter((col) => !headers.includes(col));
  if (missing.length > 0) {
    return {
      rows: [],
      error: `Missing required columns: ${missing.join(", ")}`,
    };
  }
  const rows: CSVRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const values = line.split(",");
    const row: CSVRow = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx]?.trim() ?? "";
    });
    rows.push(row);
  }
  return { rows };
}

function rowToParams(
  row: CSVRow,
  rowIndex: number,
): { params: WaterParams; location: string } | { error: string } {
  const fields: Array<{ key: keyof WaterParams; col: string; label: string }> =
    [
      { key: "pH", col: "ph", label: "pH" },
      { key: "dissolvedOxygen", col: "do", label: "DO" },
      { key: "bod", col: "bod", label: "BOD" },
      { key: "turbidity", col: "turbidity", label: "Turbidity" },
      { key: "tds", col: "tds", label: "TDS" },
    ];
  const params: Partial<WaterParams> = {};
  for (const { key, col, label } of fields) {
    const raw = row[col];
    if (raw === undefined || raw === "") {
      return { error: `Row ${rowIndex}: missing value for ${label}` };
    }
    const num = Number(raw);
    if (Number.isNaN(num)) {
      return {
        error: `Row ${rowIndex}: "${raw}" is not a valid number for ${label}`,
      };
    }
    params[key] = num;
  }
  return {
    params: params as WaterParams,
    location: row.location || `Row ${rowIndex}`,
  };
}

function downloadBlob(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExportPage() {
  const { getHistory, calculateWQI, saveToHistory } = useBackend();

  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [parseErrors, setParseErrors] = useState<ParseError[]>([]);
  const [parseGlobalError, setParseGlobalError] = useState<string | null>(null);
  const [processedRows, setProcessedRows] = useState<ProcessedRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processProgress, setProcessProgress] = useState(0);
  const [uploadStats, setUploadStats] = useState<UploadStats | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.error("Please upload a .csv file");
      return;
    }
    setFileName(file.name);
    setParsedRows([]);
    setProcessedRows([]);
    setParseErrors([]);
    setParseGlobalError(null);
    setUploadStats(null);
    setProcessProgress(0);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const { rows, error } = parseCSVText(text);
      if (error) {
        setParseGlobalError(error);
        return;
      }
      const parsed: ParsedRow[] = [];
      const errors: ParseError[] = [];
      rows.forEach((row, i) => {
        const result = rowToParams(row, i + 2);
        if ("error" in result) {
          errors.push({ row: i + 2, message: result.error });
        } else {
          parsed.push({
            rowIndex: i + 2,
            params: result.params,
            location: result.location,
            raw: row,
          });
        }
      });
      setParsedRows(parsed);
      setParseErrors(errors);
    };
    reader.readAsText(file);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleCalculateAll = useCallback(async () => {
    if (parsedRows.length === 0) return;
    setIsProcessing(true);
    setProcessProgress(0);
    setProcessedRows([]);

    const results: ProcessedRow[] = [];
    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < parsedRows.length; i++) {
      const row = parsedRows[i];
      try {
        const wqiResult = await calculateWQI(row.params);
        await saveToHistory(wqiResult, row.location);
        results.push({
          ...row,
          wqi: wqiResult.score,
          category: wqiResult.category,
        });
        successCount++;
      } catch {
        const fallback = calculateWQILocally(row.params);
        results.push({
          ...row,
          wqi: fallback.score,
          category: fallback.category,
          error: "Calculation error",
        });
        errorCount++;
      }
      setProcessProgress(Math.round(((i + 1) / parsedRows.length) * 100));
    }

    setProcessedRows(results);
    setUploadStats({
      total: parsedRows.length,
      success: successCount,
      errors: errorCount,
    });
    setIsProcessing(false);
    toast.success(`Processed ${successCount} of ${parsedRows.length} rows`);
  }, [parsedRows, calculateWQI, saveToHistory]);

  const handleExportHistory = useCallback(async () => {
    setIsExporting(true);
    try {
      const history = await getHistory();
      if (history.length === 0) {
        toast.error("No history to export. Calculate some WQI results first.");
        return;
      }
      const header =
        "timestamp,location,ph,do,bod,turbidity,tds,wqi_score,category";
      const csvRows = history.map((entry) => {
        const ts = new Date(Number(entry.timestamp)).toISOString();
        const p = entry.result.params;
        return [
          ts,
          `"${entry.locationName.replace(/"/g, '""')}"`,
          p.pH,
          p.dissolvedOxygen,
          p.bod,
          p.turbidity,
          p.tds,
          entry.result.score,
          entry.result.category,
        ].join(",");
      });
      downloadBlob(
        `${header}\n${csvRows.join("\n")}`,
        "wqi_history_export.csv",
      );
      toast.success(`Exported ${history.length} records`);
    } finally {
      setIsExporting(false);
    }
  }, [getHistory]);

  const handleExportBatchResults = useCallback(() => {
    if (processedRows.length === 0) return;
    const header =
      "row,location,ph,do,bod,turbidity,tds,wqi_score,category,status";
    const csvRows = processedRows.map((r) =>
      [
        r.rowIndex,
        `"${r.location.replace(/"/g, '""')}"`,
        r.params.pH,
        r.params.dissolvedOxygen,
        r.params.bod,
        r.params.turbidity,
        r.params.tds,
        r.error ? "" : r.wqi,
        r.error ? "" : r.category,
        r.error ? "Error" : "Success",
      ].join(","),
    );
    downloadBlob(`${header}\n${csvRows.join("\n")}`, "wqi_batch_results.csv");
    toast.success("Batch results downloaded");
  }, [processedRows]);

  const handleDownloadSample = useCallback(() => {
    downloadBlob(SAMPLE_CSV, "wqi_sample.csv");
  }, []);

  const handleClearUpload = useCallback(() => {
    setFileName(null);
    setParsedRows([]);
    setProcessedRows([]);
    setParseErrors([]);
    setParseGlobalError(null);
    setUploadStats(null);
    setProcessProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  return (
    <div className="space-y-8" data-ocid="export.page">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-display font-semibold text-foreground">
          Export &amp; Import
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Batch calculate WQI from CSV files and export your results
        </p>
      </div>

      {/* ── Section 1: CSV Upload ── */}
      <section data-ocid="export.upload.section">
        <div className="flex items-center gap-2 mb-4">
          <Upload className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-display font-semibold text-foreground">
            CSV Upload
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Drop zone card */}
          <div className="lg:col-span-2">
            <Card className="card-elevated">
              <CardContent className="p-6">
                <button
                  type="button"
                  data-ocid="export.upload.dropzone"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={[
                    "w-full border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-smooth",
                    isDragging
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-muted/30",
                  ].join(" ")}
                >
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    {fileName ? (
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">
                          {fileName}
                        </span>
                        <button
                          type="button"
                          data-ocid="export.upload.clear_button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleClearUpload();
                          }}
                          className="h-5 w-5 rounded-full bg-muted flex items-center justify-center hover:bg-destructive/20 transition-smooth"
                        >
                          <X className="h-3 w-3 text-muted-foreground" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <p className="font-medium text-foreground">
                          Drop your CSV file here
                        </p>
                        <p className="text-sm text-muted-foreground">
                          or click to browse
                        </p>
                      </>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Accepts .csv files only
                    </p>
                  </div>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  data-ocid="export.upload.input"
                  onChange={onFileChange}
                />

                {parseGlobalError && (
                  <div
                    data-ocid="export.upload.error_state"
                    className="mt-4 flex items-start gap-2 p-3 rounded-lg border"
                    style={{
                      background: "oklch(var(--destructive) / 0.08)",
                      borderColor: "oklch(var(--destructive) / 0.25)",
                    }}
                  >
                    <AlertCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                    <p className="text-sm text-destructive">
                      {parseGlobalError}
                    </p>
                  </div>
                )}

                {parseErrors.length > 0 && (
                  <div className="mt-4 space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Row warnings ({parseErrors.length} skipped)
                    </p>
                    <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                      {parseErrors.map((e) => (
                        <div
                          key={e.row}
                          className="flex items-center gap-1.5 text-xs text-destructive"
                        >
                          <AlertCircle className="h-3 w-3 shrink-0" />
                          {e.message}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Side panel */}
          <div className="space-y-4">
            <Card className="card-elevated">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <FileDown className="h-4 w-4 text-accent" />
                  Sample Format
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Required columns:{" "}
                  <code className="text-xs text-foreground/80 bg-muted px-1 rounded">
                    ph, do, bod, turbidity, tds
                  </code>
                  <br />
                  Optional:{" "}
                  <code className="text-xs text-foreground/80 bg-muted px-1 rounded">
                    location
                  </code>
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  data-ocid="export.sample.download_button"
                  onClick={handleDownloadSample}
                >
                  <Download className="h-3.5 w-3.5 mr-2" />
                  Download Sample CSV
                </Button>
              </CardContent>
            </Card>

            {parsedRows.length > 0 &&
              !isProcessing &&
              processedRows.length === 0 && (
                <Card
                  className="card-elevated"
                  style={{ borderColor: "oklch(var(--primary) / 0.35)" }}
                >
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-accent" />
                      <span className="text-sm font-semibold text-foreground">
                        {parsedRows.length} rows ready
                      </span>
                    </div>
                    {parseErrors.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        {parseErrors.length} rows skipped due to errors
                      </p>
                    )}
                    <Button
                      type="button"
                      className="w-full"
                      data-ocid="export.upload.calculate_all_button"
                      onClick={handleCalculateAll}
                    >
                      Calculate WQI for All {parsedRows.length} Rows
                    </Button>
                  </CardContent>
                </Card>
              )}

            {isProcessing && (
              <Card className="card-elevated">
                <CardContent
                  className="p-4 space-y-3"
                  data-ocid="export.upload.loading_state"
                >
                  <p className="text-sm font-medium text-foreground">
                    Processing… {processProgress}%
                  </p>
                  <Progress value={processProgress} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {Math.round((processProgress / 100) * parsedRows.length)} of{" "}
                    {parsedRows.length} rows
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Preview table — before calculate */}
        {parsedRows.length > 0 &&
          processedRows.length === 0 &&
          !isProcessing && (
            <Card className="card-elevated mt-6">
              <CardHeader className="pb-2 flex-row items-center justify-between">
                <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Table2 className="h-4 w-4 text-primary" />
                  Preview — {parsedRows.length} Valid Rows
                </CardTitle>
                <Badge variant="secondary">{parsedRows.length} rows</Badge>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto max-h-64 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs w-12">#</TableHead>
                        <TableHead className="text-xs">Location</TableHead>
                        <TableHead className="text-xs text-right">pH</TableHead>
                        <TableHead className="text-xs text-right">DO</TableHead>
                        <TableHead className="text-xs text-right">
                          BOD
                        </TableHead>
                        <TableHead className="text-xs text-right">
                          Turbidity
                        </TableHead>
                        <TableHead className="text-xs text-right">
                          TDS
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parsedRows.map((row, i) => (
                        <TableRow
                          key={row.rowIndex}
                          data-ocid={`export.preview.item.${i + 1}`}
                        >
                          <TableCell className="text-xs text-muted-foreground">
                            {row.rowIndex}
                          </TableCell>
                          <TableCell className="text-xs font-medium truncate max-w-[140px]">
                            {row.location}
                          </TableCell>
                          <TableCell className="text-xs text-right font-mono">
                            {row.params.pH}
                          </TableCell>
                          <TableCell className="text-xs text-right font-mono">
                            {row.params.dissolvedOxygen}
                          </TableCell>
                          <TableCell className="text-xs text-right font-mono">
                            {row.params.bod}
                          </TableCell>
                          <TableCell className="text-xs text-right font-mono">
                            {row.params.turbidity}
                          </TableCell>
                          <TableCell className="text-xs text-right font-mono">
                            {row.params.tds}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}

        {/* Results table — after calculate */}
        {processedRows.length > 0 && (
          <Card className="card-elevated mt-6">
            <CardHeader className="pb-2 flex-row items-center justify-between flex-wrap gap-2">
              <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                Batch Results
              </CardTitle>
              <div className="flex items-center gap-2 flex-wrap">
                {uploadStats && (
                  <>
                    <span
                      data-ocid="export.stats.success"
                      className="badge-success"
                    >
                      ✓ {uploadStats.success} success
                    </span>
                    {uploadStats.errors > 0 && (
                      <span
                        data-ocid="export.stats.error_state"
                        className="badge-destructive"
                      >
                        ✗ {uploadStats.errors} errors
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {uploadStats.total} total
                    </span>
                  </>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-ocid="export.results.download_button"
                  onClick={handleExportBatchResults}
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  Export Batch CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto max-h-80 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs w-12">#</TableHead>
                      <TableHead className="text-xs">Location</TableHead>
                      <TableHead className="text-xs text-right">pH</TableHead>
                      <TableHead className="text-xs text-right">DO</TableHead>
                      <TableHead className="text-xs text-right">BOD</TableHead>
                      <TableHead className="text-xs text-right">
                        Turbidity
                      </TableHead>
                      <TableHead className="text-xs text-right">TDS</TableHead>
                      <TableHead className="text-xs text-right">WQI</TableHead>
                      <TableHead className="text-xs">Category</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {processedRows.map((row, i) => (
                      <TableRow
                        key={row.rowIndex}
                        data-ocid={`export.results.item.${i + 1}`}
                        className={row.error ? "opacity-60" : ""}
                      >
                        <TableCell className="text-xs text-muted-foreground">
                          {row.rowIndex}
                        </TableCell>
                        <TableCell className="text-xs font-medium truncate max-w-[140px]">
                          {row.location}
                        </TableCell>
                        <TableCell className="text-xs text-right font-mono">
                          {row.params.pH}
                        </TableCell>
                        <TableCell className="text-xs text-right font-mono">
                          {row.params.dissolvedOxygen}
                        </TableCell>
                        <TableCell className="text-xs text-right font-mono">
                          {row.params.bod}
                        </TableCell>
                        <TableCell className="text-xs text-right font-mono">
                          {row.params.turbidity}
                        </TableCell>
                        <TableCell className="text-xs text-right font-mono">
                          {row.params.tds}
                        </TableCell>
                        <TableCell className="text-xs text-right font-mono font-semibold">
                          {row.error ? (
                            <span className="text-destructive text-xs">—</span>
                          ) : (
                            row.wqi
                          )}
                        </TableCell>
                        <TableCell>
                          {row.error ? (
                            <span className="text-xs text-muted-foreground">
                              {row.error}
                            </span>
                          ) : (
                            <span
                              className={getCategoryBadgeClass(row.category)}
                            >
                              {row.category}
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </section>

      <Separator />

      {/* ── Section 2: Export Results ── */}
      <section data-ocid="export.history.section">
        <div className="flex items-center gap-2 mb-4">
          <FileDown className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-display font-semibold text-foreground">
            Export Results
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="card-elevated">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground">
                Download History as CSV
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Export all your saved WQI calculation history to a CSV file.
                Includes timestamps, locations, water parameters, WQI scores,
                and quality categories.
              </p>
              <div className="rounded-lg bg-muted/40 border border-border p-3">
                <code className="text-xs text-muted-foreground font-mono leading-relaxed">
                  timestamp, location, ph, do, bod,
                  <br />
                  turbidity, tds, wqi_score, category
                </code>
              </div>
              <Button
                type="button"
                className="w-full"
                data-ocid="export.history.download_button"
                onClick={handleExportHistory}
                disabled={isExporting}
              >
                <Download className="h-4 w-4 mr-2" />
                {isExporting ? "Exporting…" : "Export Full History as CSV"}
              </Button>
            </CardContent>
          </Card>

          <Card className="card-elevated bg-muted/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground">
                How It Works
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                {
                  step: "1",
                  title: "Upload CSV",
                  desc: "Drop a CSV with required water parameter columns",
                },
                {
                  step: "2",
                  title: "Preview & Validate",
                  desc: "Review parsed rows and fix any warnings",
                },
                {
                  step: "3",
                  title: "Batch Calculate",
                  desc: "WQI scores computed for every valid row",
                },
                {
                  step: "4",
                  title: "Export Results",
                  desc: "Download batch results or full history as CSV",
                },
              ].map(({ step, title, desc }) => (
                <div key={step} className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-primary/15 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-primary">
                      {step}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {title}
                    </p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
