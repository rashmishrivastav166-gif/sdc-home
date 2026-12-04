"use client";

import { useEffect } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header, AppFooter } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { DashboardView } from "@/components/views/dashboard-view";
import { AllDesignsView } from "@/components/views/all-designs-view";
import { CategoryView } from "@/components/views/category-view";
import { FavoritesView, RecentlyAddedView } from "@/components/views/library-views";
import { SettingsView } from "@/components/views/settings-view";
import { DesignFormModal } from "@/components/designs/design-form-modal";
import { DesignPreviewModal } from "@/components/designs/design-preview-modal";
import { useUIStore } from "@/lib/store";

export function AppShell() {
  const view = useUIStore((s) => s.view);

  // Scroll to top on every navigation.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  return (
    <TooltipProvider delayDuration={250}>
      <div className="flex min-h-screen bg-muted/60">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header />
          <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full max-w-7xl">
              {view.name === "dashboard" && <DashboardView />}
              {view.name === "all-designs" && <AllDesignsView />}
              {view.name === "category" && (
                <CategoryView key={view.categoryId} categoryId={view.categoryId} />
              )}
              {view.name === "favorites" && <FavoritesView />}
              {view.name === "recent" && <RecentlyAddedView />}
              {view.name === "settings" && <SettingsView />}
            </div>
          </main>
          <AppFooter />
        </div>
      </div>

      {/* Global modals */}
      <DesignFormModal />
      <DesignPreviewModal />
    </TooltipProvider>
  );
}
