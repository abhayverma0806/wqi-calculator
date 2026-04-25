import { Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "./Header";
import { MobileNav, Sidebar } from "./Sidebar";

export function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div
      className="min-h-screen bg-background flex flex-col"
      data-ocid="layout"
    >
      <Header
        onMenuToggle={() => setMobileNavOpen((v) => !v)}
        sidebarOpen={mobileNavOpen}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        />
        <MobileNav
          open={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
        />
        <main
          className="flex-1 overflow-y-auto bg-background"
          data-ocid="layout.main"
        >
          <div className="min-h-full flex flex-col">
            <div className="flex-1 p-6">
              <Outlet />
            </div>
            <footer
              className="px-6 py-4 bg-muted/40 border-t border-border mt-auto"
              data-ocid="layout.footer"
            >
              <p className="text-xs text-muted-foreground text-center">
                © {new Date().getFullYear()}.{" "}
                <a
                  href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground transition-colors duration-200"
                >
                  Built with love using caffeine.ai
                </a>
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
