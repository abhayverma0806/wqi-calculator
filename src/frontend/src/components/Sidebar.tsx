import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Calculator,
  ChevronLeft,
  ChevronRight,
  Download,
  History,
  Map as MapIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  dataOcid: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Calculator",
    href: "/",
    icon: Calculator,
    dataOcid: "sidebar.nav.calculator",
  },
  { label: "Map", href: "/map", icon: MapIcon, dataOcid: "sidebar.nav.map" },
  {
    label: "History",
    href: "/history",
    icon: History,
    dataOcid: "sidebar.nav.history",
  },
  {
    label: "Export",
    href: "/export",
    icon: Download,
    dataOcid: "sidebar.nav.export",
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col bg-sidebar border-r border-sidebar-border transition-smooth flex-shrink-0",
        collapsed ? "w-16" : "w-56",
      )}
      data-ocid="sidebar"
    >
      {/* Nav items */}
      <nav className="flex-1 py-4 px-2 space-y-1" data-ocid="sidebar.nav">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? currentPath === "/"
              : currentPath.startsWith(item.href);

          return (
            <Link
              key={item.href}
              to={item.href}
              data-ocid={item.dataOcid}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/20 hover:text-sidebar-foreground",
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="px-2 pb-4">
        <button
          type="button"
          onClick={onToggleCollapse}
          data-ocid="sidebar.collapse_toggle"
          className="flex items-center justify-center w-full px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent/20 transition-smooth"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <div className="flex items-center gap-3 w-full">
              <ChevronLeft className="w-4 h-4 flex-shrink-0" />
              <span className="text-xs text-muted-foreground">Collapse</span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}

// Mobile drawer navigation
interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  if (!open) return null;

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 bg-foreground/20 z-40 md:hidden cursor-default"
        onClick={onClose}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        aria-label="Close navigation menu"
      />
      <div
        className="fixed left-0 top-0 bottom-0 w-64 bg-sidebar border-r border-sidebar-border z-50 md:hidden flex flex-col shadow-elevated"
        data-ocid="sidebar.mobile_drawer"
      >
        <div className="h-14 flex items-center px-4 border-b border-sidebar-border">
          <span className="font-display font-bold text-sm text-sidebar-foreground">
            Navigation
          </span>
        </div>
        <nav className="flex-1 py-4 px-2 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? currentPath === "/"
                : currentPath.startsWith(item.href);

            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={onClose}
                data-ocid={`mobile.${item.dataOcid}`}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/20",
                )}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
