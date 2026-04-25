const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/leaflet-src-Bm9SCuh2.js","assets/index-Cx7kRxmB.js","assets/index-BggLBr-8.css","assets/leaflet-Bvr-Ab8i.css"])))=>i.map(i=>d[i]);
import { c as createLucideIcon, u as useNavigate, r as reactExports, j as jsxRuntimeExports, S as Skeleton, B as Button, D as Droplets, _ as __vitePreload } from "./index-Cx7kRxmB.js";
import { u as useBackend, C as Card, c as CardContent, a as CardHeader, b as CardTitle } from "./use-backend-BdHemvI8.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
  ["path", { d: "M10 14 21 3", key: "gplh6r" }],
  ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
];
const ExternalLink = createLucideIcon("external-link", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]];
const LoaderCircle = createLucideIcon("loader-circle", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  [
    "path",
    {
      d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
      key: "1r0f0z"
    }
  ],
  ["circle", { cx: "12", cy: "10", r: "3", key: "ilqhr7" }]
];
const MapPin = createLucideIcon("map-pin", __iconNode);
const PREDEFINED_LOCATIONS = [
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
      tds: 48
    }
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
      tds: 310
    }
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
      tds: 95
    }
  },
  {
    id: "ganges",
    name: "Ganges River",
    lat: 25.32,
    lng: 83,
    params: {
      pH: 7.1,
      dissolvedOxygen: 4.2,
      bod: 4.6,
      turbidity: 9.8,
      tds: 480
    }
  },
  {
    id: "colorado",
    name: "Colorado River",
    lat: 36.1,
    lng: -111.88,
    params: {
      pH: 8.1,
      dissolvedOxygen: 9,
      bod: 0.8,
      turbidity: 1.9,
      tds: 640
    }
  }
];
let leafletModule = null;
async function getLeaflet() {
  if (leafletModule) return leafletModule;
  const mod = await __vitePreload(() => import("./leaflet-src-Bm9SCuh2.js").then((n) => n.l), true ? __vite__mapDeps([0,1,2]) : void 0);
  await __vitePreload(() => Promise.resolve({}), true ? __vite__mapDeps([3]) : void 0);
  leafletModule = mod.default ?? mod;
  return leafletModule;
}
const CATEGORY_CLASS = {
  Excellent: "bg-chart-1/20 text-chart-1 border-chart-1/30",
  Good: "bg-chart-2/20 text-chart-2 border-chart-2/30",
  Medium: "bg-chart-3/20 text-chart-3 border-chart-3/30",
  Poor: "bg-chart-4/20 text-chart-4 border-chart-4/30",
  "Very Poor": "bg-destructive/20 text-destructive border-destructive/30"
};
function CategoryBadge({ category }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "span",
    {
      className: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${CATEGORY_CLASS[category]}`,
      children: category
    }
  );
}
function isDarkMode() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("dark");
}
const CATEGORY_HEX = {
  Excellent: "#22c55e",
  Good: "#eab308",
  Medium: "#f97316",
  Poor: "#ef4444",
  "Very Poor": "#7f1d1d"
};
function MapPage() {
  const navigate = useNavigate();
  const { calculateWQI } = useBackend();
  const mapContainerRef = reactExports.useRef(null);
  const mapInstanceRef = reactExports.useRef(null);
  const markersRef = reactExports.useRef([]);
  const [markerData, setMarkerData] = reactExports.useState([]);
  const [selectedMarker, setSelectedMarker] = reactExports.useState(null);
  const [isCalculating, setIsCalculating] = reactExports.useState(false);
  const [pendingId, setPendingId] = reactExports.useState(null);
  const [isMapReady, setIsMapReady] = reactExports.useState(false);
  reactExports.useEffect(() => {
    Promise.all(
      PREDEFINED_LOCATIONS.map(async (loc) => {
        const result = await calculateWQI(loc.params);
        return { location: loc, result };
      })
    ).then(setMarkerData);
  }, [calculateWQI]);
  reactExports.useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;
    let mounted = true;
    getLeaflet().then((L) => {
      if (!mounted || !mapContainerRef.current) return;
      const dark = isDarkMode();
      const map = L.map(mapContainerRef.current, {
        center: [20, 0],
        zoom: 2,
        zoomControl: true,
        scrollWheelZoom: true
      });
      if (dark) {
        L.tileLayer(
          "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
          {
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>',
            maxZoom: 18
          }
        ).addTo(map);
      } else {
        L.tileLayer(
          "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
          {
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>',
            maxZoom: 18
          }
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
  reactExports.useEffect(() => {
    if (!isMapReady || !mapInstanceRef.current || markerData.length === 0)
      return;
    getLeaflet().then((L) => {
      if (!mapInstanceRef.current) return;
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
          fillOpacity: 0.85
        }).addTo(mapInstanceRef.current);
        circle.bindTooltip(
          `<strong>${location.name}</strong><br/>WQI: ${result.score} — ${result.category}`,
          { sticky: true, offset: [0, -8] }
        );
        circle.on("click", () => {
          setSelectedMarker(data);
        });
        markersRef.current.push(circle);
      }
    });
  }, [isMapReady, markerData]);
  const handleMarkerPanelClick = reactExports.useCallback(
    async (data) => {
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
    [calculateWQI, pendingId]
  );
  const handleLoadInCalculator = reactExports.useCallback(
    (data) => {
      localStorage.setItem(
        "wqi_preloaded_params",
        JSON.stringify({
          params: data.location.params,
          locationName: data.location.name
        })
      );
      navigate({ to: "/" });
    },
    [navigate]
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex flex-col gap-4",
      style: { height: "calc(100vh - 64px - 56px)" },
      "data-ocid": "map.page",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-shrink-0 flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-2xl font-bold font-display text-foreground tracking-tight", children: "Interactive Water Quality Map" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground mt-0.5", children: "Click a marker to view real-time WQI analysis for major water bodies" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hidden sm:flex items-center gap-2 text-xs text-muted-foreground", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "5 monitored locations worldwide" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-2 flex flex-col min-h-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "card-elevated overflow-hidden flex-1 flex flex-col", children: [
              !isMapReady && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 flex items-center justify-center", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "w-full h-full absolute inset-0 rounded-lg" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex items-center gap-2 text-muted-foreground text-sm", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-4 h-4 animate-spin" }),
                  "Loading map…"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  ref: mapContainerRef,
                  className: "w-full flex-1 min-h-[320px]",
                  "data-ocid": "map.canvas_target",
                  style: { display: isMapReady ? "block" : "none" }
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground mt-1.5 flex items-center gap-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-3 h-3" }),
              "Markers are colored by WQI category. Click any marker for detailed analysis."
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3 overflow-y-auto", children: [
            isCalculating ? /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "card-elevated", "data-ocid": "map.loading_state", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "flex items-center justify-center py-8 gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-5 h-5 animate-spin text-primary" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm text-muted-foreground", children: "Calculating WQI…" })
            ] }) }) : selectedMarker ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Card,
              {
                className: "card-elevated",
                "data-ocid": "map.selected_location_card",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-sm font-semibold flex items-start gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-4 h-4 text-primary mt-0.5 shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: selectedMarker.location.name })
                  ] }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-4", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "div",
                        {
                          className: "text-5xl font-bold font-display",
                          style: {
                            color: CATEGORY_HEX[selectedMarker.result.category]
                          },
                          "data-ocid": "map.wqi_score",
                          children: selectedMarker.result.score
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CategoryBadge, { category: selectedMarker.result.category }) }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-1", children: "Water Quality Index" })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-1.5", children: [
                      { label: "pH", value: selectedMarker.location.params.pH },
                      {
                        label: "DO (mg/L)",
                        value: selectedMarker.location.params.dissolvedOxygen
                      },
                      {
                        label: "BOD (mg/L)",
                        value: selectedMarker.location.params.bod
                      },
                      {
                        label: "Turb. (NTU)",
                        value: selectedMarker.location.params.turbidity
                      },
                      {
                        label: "TDS (mg/L)",
                        value: selectedMarker.location.params.tds
                      }
                    ].map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "div",
                      {
                        className: "bg-muted/40 rounded-md p-2 text-center",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-mono font-semibold text-foreground", children: p.value }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-muted-foreground", children: p.label })
                        ]
                      },
                      p.label
                    )) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      Button,
                      {
                        type: "button",
                        className: "w-full gap-2",
                        onClick: () => handleLoadInCalculator(selectedMarker),
                        "data-ocid": "map.load_in_calculator_button",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "w-4 h-4" }),
                          "Load in Calculator"
                        ]
                      }
                    )
                  ] })
                ]
              }
            ) : /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "card-elevated", "data-ocid": "map.empty_state", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "flex flex-col items-center justify-center py-10 text-center gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Droplets, { className: "w-6 h-6 text-primary" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-foreground", children: "Select a Location" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-1", children: "Click a colored marker on the map to view detailed WQI data" })
              ] })
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "card-elevated", "data-ocid": "map.stations_card", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground", children: "Monitored Locations" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "space-y-1 p-3 pt-0", children: markerData.length === 0 ? Array.from({ length: 5 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
                /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-9 rounded-md" }, i)
              )) : markerData.map((data, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => handleMarkerPanelClick(data),
                  "data-ocid": `map.station.${i + 1}`,
                  className: "w-full flex items-center justify-between px-2.5 py-2 rounded-md hover:bg-muted/50 transition-smooth text-left group",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: "w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-white/20",
                          style: {
                            background: CATEGORY_HEX[data.result.category] ?? "#3b82f6"
                          }
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-foreground truncate", children: data.location.name })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 shrink-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono font-semibold text-foreground", children: data.result.score }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground hidden group-hover:inline", children: "›" })
                    ] })
                  ]
                },
                data.location.id
              )) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "card-elevated", "data-ocid": "map.legend_card", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground", children: "WQI Scale" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "space-y-1.5 p-3 pt-0", children: [
                ["Excellent", "90–100", "#22c55e"],
                ["Good", "70–89", "#eab308"],
                ["Medium", "50–69", "#f97316"],
                ["Poor", "25–49", "#ef4444"],
                ["Very Poor", "0–24", "#7f1d1d"]
              ].map(([label, range, color]) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: "flex items-center justify-between text-xs",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: "w-3 h-3 rounded-full shrink-0",
                          style: { background: color }
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground", children: label })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-muted-foreground", children: range })
                  ]
                },
                label
              )) })
            ] })
          ] })
        ] })
      ]
    }
  );
}
export {
  MapPage
};
