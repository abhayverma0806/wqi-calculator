import { Button } from "@/components/ui/button";
import { Droplets, Moon, Sun } from "lucide-react";
import { useTheme } from "../hooks/use-theme";

interface HeaderProps {
  onMenuToggle?: () => void;
  sidebarOpen?: boolean;
}

export function Header({
  onMenuToggle,
  sidebarOpen: _sidebarOpen,
}: HeaderProps) {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <header
      className="h-14 bg-card border-b border-border flex items-center px-4 gap-3 shadow-subtle sticky top-0 z-30"
      data-ocid="header"
    >
      {onMenuToggle && (
        <button
          type="button"
          onClick={onMenuToggle}
          className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
          aria-label="Toggle menu"
          data-ocid="header.menu_toggle"
        >
          <svg
            aria-hidden="true"
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      )}

      <div className="flex items-center gap-2 flex-1 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <Droplets className="w-4 h-4 text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-bold font-display text-foreground tracking-tight truncate">
            WQI Calculator
          </h1>
          <p className="text-xs text-muted-foreground hidden sm:block truncate">
            Water Quality Index Analysis
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={
            resolvedTheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          data-ocid="header.theme_toggle"
          className="text-muted-foreground hover:text-foreground"
        >
          {resolvedTheme === "dark" ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </Button>
      </div>
    </header>
  );
}
