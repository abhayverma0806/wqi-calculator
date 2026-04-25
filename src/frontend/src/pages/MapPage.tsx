import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import { Droplets, ExternalLink, Loader2, MapPin } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBackend } from "../hooks/use-backend";
import type { Location, WQICategory, WQIResult } from "../types/wqi";
import { WQI_CATEGORY_COLORS, calculateWQILocally } from "../types/wqi";

// ─── Predefined world locations ─────────────────────────────────────────────

interface PredefinedLocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  params: {
    pH: number;
    dissolvedOxygen: number;
    bod: number;
    turbidity: number;
    tds: number;
  };
}

const PREDEFINED_LOCATIONS: PredefinedLocation[] = [
  {
    id: "amazon",
    name: "Amazon River",
    lat: -3.47,
    lng: -62.22,
    params: {
      pH: 6.5,
      dissolvedOxygen: 7.8,
      bod: 1.4,
      turbidity: 3.2,
      tds: 48,
    },
  },
  {
    id: "thames",
    name: "Thames River",
    lat: 51.5,
    lng: -0.12,
    params: {
      pH: 7.4,
      dissolvedOxygen: 8.6,
      bod: 2.1,
      turbidity: 4.8,
      tds: 310,
    },
  },
  {
    id: "baikal",
    name: "Lake Baikal",
    lat: 53.5,
    lng: 108.17,
    params: {
      pH: 7.9,
      dissolvedOxygen: 11.5,
      bod: 0.5,
      turbidity: 0.4,
      tds: 95,
    },
  },
  {
    id: "ganges",
    name: "Ganges River",
    lat: 25.32,
    lng: 83.0,
    params: {
      pH: 7.1,
      dissolvedOxygen: 4.2,
      bod: 4.6,
      turbidity: 9.8,
      tds: 480,
    },
  },
  {
    id: "colorado",
    name: "Colorado River",
    lat: 36.1,
    lng: -111.88,
    params: {
      pH: 8.1,
      dissolvedOxygen: 9.0,
      bod: 0.8,
      turbidity: 1.9,
      tds: 640,
    },
  },
];

// ─── Leaflet dynamic loader ──────────────────────────────────────────────────

let leafletModule: typeof import("leaflet") | null = null;

async function getLeaflet() {
  if (leafletModule) return leafletModule;
  const mod = await import("leaflet");
  await import("leaflet/dist/leaflet.css");
  leafletModule = mod.default ?? (mod as unknown as typeof import("leaflet"));
  return leafletModule;
}

// ─── Category badge ──────────────────────────────────────────────────────────

const CATEGORY_CLASS: Record<WQICategory, string> = {
  Excellent: "bg-chart-1/20 text-chart-1 border-chart-1/30",
  Good: "bg-chart-2/20 text-chart-2 border-chart-2/30",
  Medium: "bg-chart-3/20 text-chart-3 border-chart-3/30",
  Poor: "bg-chart-4/20 text-chart-4 border-chart-4/30",
  "Very Poor": "bg-destructive/20 text-destructive border-destructive/30",
};

function CategoryBadge({ category }: { category: WQICategory }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${CATEGORY_CLASS[category]}`}
    >
      {category}
    </span>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function isDarkMode() {
  return (
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark")
  );
}

/** Resolve CSS var tokens to actual color hex for Leaflet (which can't use oklch vars) */
const CATEGORY_HEX: Record<WQICategory, string> = {
  Excellent: "#22c55e",
  Good: "#eab308",
  Medium: "#f97316",
  Poor: "#ef4444",
  "Very Poor": "#7f1d1d",
};

// ─── Main component ──────────────────────────────────────────────────────────

interface MarkerData {
  location: PredefinedLocation;
  result: WQIResult;
}

export function MapPage() {
  const navigate = useNavigate();
  const { calculateWQI } = useBackend();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<import("leaflet").Map | null>(null);
  const markersRef = useRef<import("leaflet").CircleMarker[]>([]);

  const [markerData, setMarkerData] = useState<MarkerData[]>([]);
  const [selectedMarker, setSelectedMarker] = useState<MarkerData | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  // Pre-compute WQI for all predefined locations once
  useEffect(() => {
    Promise.all(
      PREDEFINED_LOCATIONS.map(async (loc) => {
        const result = await calculateWQI(loc.params);
        return { location: loc, result };
      }),
    ).then(setMarkerData);
  }, [calculateWQI]);

  // Initialize the Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    let mounted = true;

    getLeaflet().then((L) => {
      if (!mounted || !mapContainerRef.current) return;

      const dark = isDarkMode();

      const map = L.map(mapContainerRef.current, {
        center: [20, 0],
        zoom: 2,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      // Tile layer — dark variant on dark mode
      if (dark) {
        L.tileLayer(
          "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
          {
            attribution:
              '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>',
            maxZoom: 18,
          },
        ).addTo(map);
      } else {
        L.tileLayer(
          "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
          {
            attribution:
              '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>',
            maxZoom: 18,
          },
        ).addTo(map);
      }

      mapInstanceRef.current = map;
      setIsMapReady(true);
    });

    return () => {
      mounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markersRef.current = [];
      }
    };
  }, []);

  // Add / refresh markers whenever markerData or map becomes ready
  useEffect(() => {
    if (!isMapReady || !mapInstanceRef.current || markerData.length === 0)
      return;

    getLeaflet().then((L) => {
      if (!mapInstanceRef.current) return;

      // Remove old markers
      for (const m of markersRef.current) m.remove();
      markersRef.current = [];

      for (const data of markerData) {
        const { location, result } = data;
        const color = CATEGORY_HEX[result.category] ?? "#3b82f6";

        const circle = L.circleMarker([location.lat, location.lng], {
          radius: 14,
          fillColor: color,
          color: "#ffffff",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.85,
        }).addTo(mapInstanceRef.current);

        // Tooltip with location name
        circle.bindTooltip(
          `<strong>${location.name}</strong><br/>WQI: ${result.score} — ${result.category}`,
          { sticky: true, offset: [0, -8] },
        );

        circle.on("click", () => {
          setSelectedMarker(data);
        });

        markersRef.current.push(circle);
      }
    });
  }, [isMapReady, markerData]);

  const handleMarkerPanelClick = useCallback(
    async (data: MarkerData) => {
      if (pendingId === data.location.id) return;
      setPendingId(data.location.id);
      setIsCalculating(true);
      try {
        const result = await calculateWQI(data.location.params);
        setSelectedMarker({ location: data.location, result });
      } finally {
        setIsCalculating(false);
        setPendingId(null);
      }
    },
    [calculateWQI, pendingId],
  );

  const handleLoadInCalculator = useCallback(
    (data: MarkerData) => {
      localStorage.setItem(
        "wqi_preloaded_params",
        JSON.stringify({
          params: data.location.params,
          locationName: data.location.name,
        }),
      );
      navigate({ to: "/" });
    },
    [navigate],
  );

  return (
    <div
      className="flex flex-col gap-4"
      style={{ height: "calc(100vh - 64px - 56px)" }}
      data-ocid="map.page"
    >
      {/* Header row */}
      <div className="flex-shrink-0 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-display text-foreground tracking-tight">
            Interactive Water Quality Map
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Click a marker to view real-time WQI analysis for major water bodies
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="w-3.5 h-3.5" />
          <span>5 monitored locations worldwide</span>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-0">
        {/* Map panel */}
        <div className="lg:col-span-2 flex flex-col min-h-0">
          <Card className="card-elevated overflow-hidden flex-1 flex flex-col">
            {!isMapReady && (
              <div className="flex-1 flex items-center justify-center">
                <Skeleton className="w-full h-full absolute inset-0 rounded-lg" />
                <div className="relative flex items-center gap-2 text-muted-foreground text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading map…
                </div>
              </div>
            )}
            <div
              ref={mapContainerRef}
              className="w-full flex-1 min-h-[320px]"
              data-ocid="map.canvas_target"
              style={{ display: isMapReady ? "block" : "none" }}
            />
          </Card>
          <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            Markers are colored by WQI category. Click any marker for detailed
            analysis.
          </p>
        </div>

        {/* Side panel */}
        <div className="flex flex-col gap-3 overflow-y-auto">
          {/* Selected location detail */}
          {isCalculating ? (
            <Card className="card-elevated" data-ocid="map.loading_state">
              <CardContent className="flex items-center justify-center py-8 gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">
                  Calculating WQI…
                </span>
              </CardContent>
            </Card>
          ) : selectedMarker ? (
            <Card
              className="card-elevated"
              data-ocid="map.selected_location_card"
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <span className="truncate">
                    {selectedMarker.location.name}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Score */}
                <div className="text-center py-2">
                  <div
                    className="text-5xl font-bold font-display"
                    style={{
                      color: CATEGORY_HEX[selectedMarker.result.category],
                    }}
                    data-ocid="map.wqi_score"
                  >
                    {selectedMarker.result.score}
                  </div>
                  <div className="mt-2">
                    <CategoryBadge category={selectedMarker.result.category} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Water Quality Index
                  </p>
                </div>

                {/* Parameter grid */}
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: "pH", value: selectedMarker.location.params.pH },
                    {
                      label: "DO (mg/L)",
                      value: selectedMarker.location.params.dissolvedOxygen,
                    },
                    {
                      label: "BOD (mg/L)",
                      value: selectedMarker.location.params.bod,
                    },
                    {
                      label: "Turb. (NTU)",
                      value: selectedMarker.location.params.turbidity,
                    },
                    {
                      label: "TDS (mg/L)",
                      value: selectedMarker.location.params.tds,
                    },
                  ].map((p) => (
                    <div
                      key={p.label}
                      className="bg-muted/40 rounded-md p-2 text-center"
                    >
                      <div className="text-sm font-mono font-semibold text-foreground">
                        {p.value}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {p.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <Button
                  type="button"
                  className="w-full gap-2"
                  onClick={() => handleLoadInCalculator(selectedMarker)}
                  data-ocid="map.load_in_calculator_button"
                >
                  <ExternalLink className="w-4 h-4" />
                  Load in Calculator
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="card-elevated" data-ocid="map.empty_state">
              <CardContent className="flex flex-col items-center justify-center py-10 text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Droplets className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Select a Location
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Click a colored marker on the map to view detailed WQI data
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Location list */}
          <Card className="card-elevated" data-ocid="map.stations_card">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Monitored Locations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 p-3 pt-0">
              {markerData.length === 0
                ? Array.from({ length: 5 }).map((_, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
                    <Skeleton key={i} className="h-9 rounded-md" />
                  ))
                : markerData.map((data, i) => (
                    <button
                      type="button"
                      key={data.location.id}
                      onClick={() => handleMarkerPanelClick(data)}
                      data-ocid={`map.station.${i + 1}`}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-md hover:bg-muted/50 transition-smooth text-left group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-white/20"
                          style={{
                            background:
                              CATEGORY_HEX[data.result.category] ?? "#3b82f6",
                          }}
                        />
                        <span className="text-xs text-foreground truncate">
                          {data.location.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-xs font-mono font-semibold text-foreground">
                          {data.result.score}
                        </span>
                        <span className="text-xs text-muted-foreground hidden group-hover:inline">
                          ›
                        </span>
                      </div>
                    </button>
                  ))}
            </CardContent>
          </Card>

          {/* Legend */}
          <Card className="card-elevated" data-ocid="map.legend_card">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                WQI Scale
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 p-3 pt-0">
              {(
                [
                  ["Excellent", "90–100", "#22c55e"],
                  ["Good", "70–89", "#eab308"],
                  ["Medium", "50–69", "#f97316"],
                  ["Poor", "25–49", "#ef4444"],
                  ["Very Poor", "0–24", "#7f1d1d"],
                ] as const
              ).map(([label, range, color]) => (
                <div
                  key={label}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ background: color }}
                    />
                    <span className="text-foreground">{label}</span>
                  </div>
                  <span className="font-mono text-muted-foreground">
                    {range}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
