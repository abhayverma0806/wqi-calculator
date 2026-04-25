import { Skeleton } from "@/components/ui/skeleton";
import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { Layout } from "./components/Layout";

// Lazy load pages
const CalculatorPage = lazy(() =>
  import("./pages/Calculator").then((m) => ({ default: m.CalculatorPage })),
);
const MapPage = lazy(() =>
  import("./pages/MapPage").then((m) => ({ default: m.MapPage })),
);
const HistoryPage = lazy(() =>
  import("./pages/History").then((m) => ({ default: m.HistoryPage })),
);
const ExportPage = lazy(() =>
  import("./pages/Export").then((m) => ({ default: m.ExportPage })),
);

function PageLoader() {
  return (
    <div className="space-y-4 p-2">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-48" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <Skeleton className="h-48 rounded-lg" />
        <Skeleton className="h-48 rounded-lg" />
        <Skeleton className="h-48 rounded-lg" />
      </div>
    </div>
  );
}

// Root route wraps everything in Layout
const rootRoute = createRootRoute({
  component: Layout,
});

const calculatorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <CalculatorPage />
    </Suspense>
  ),
});

const mapRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/map",
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <MapPage />
    </Suspense>
  ),
});

const historyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/history",
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <HistoryPage />
    </Suspense>
  ),
});

const exportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/export",
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <ExportPage />
    </Suspense>
  ),
});

const routeTree = rootRoute.addChildren([
  calculatorRoute,
  mapRoute,
  historyRoute,
  exportRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
