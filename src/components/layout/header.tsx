"use client";

import { useRef } from "react";
import { Menu, Plus, Search, X } from "lucide-react";
import { getCategory } from "@/lib/categories";
import { useUIStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SidebarContent, SidebarLogo } from "./sidebar";

export function Header() {
  const view = useUIStore((s) => s.view);
  const navigate = useUIStore((s) => s.navigate);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const mobileSearchOpen = useUIStore((s) => s.mobileSearchOpen);
  const setMobileSearchOpen = useUIStore((s) => s.setMobileSearchOpen);
  const mobileNavOpen = useUIStore((s) => s.mobileNavOpen);
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);
  const openAddDesign = useUIStore((s) => s.openAddDesign);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const pageTitle = (() => {
    switch (view.name) {
      case "dashboard":
        return "Dashboard";
      case "all-designs":
        return "All Designs";
      case "favorites":
        return "Favorites";
      case "recent":
        return "Recently Added";
      case "settings":
        return "Settings";
      case "category":
        return getCategory(view.categoryId).title;
    }
  })();

  const showInlineSearch = view.name !== "settings";

  return (
    <header className="sticky top-0 z-40 border-b bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="flex h-14 items-center gap-3 px-4 lg:px-6">
        {/* Mobile nav trigger */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu className="size-5" />
        </Button>

        <h1 className="min-w-0 flex-1 truncate text-base font-semibold text-navy sm:text-lg">
          {pageTitle}
        </h1>

        {/* Desktop global search */}
        {showInlineSearch && (
          <div className="relative hidden w-full max-w-sm md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              ref={searchInputRef}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search designs, tags, categories…"
              className="rounded-full bg-muted pl-9 pr-8 text-sm"
              aria-label="Global search"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Mobile search trigger */}
        {showInlineSearch && (
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
            aria-label="Toggle search"
            aria-expanded={mobileSearchOpen}
          >
            <Search className="size-5" />
          </Button>
        )}

        <Button onClick={() => openAddDesign()} className="hidden gap-1.5 sm:inline-flex">
          <Plus className="size-4" />
          Add New Design
        </Button>
        <Button
          onClick={() => openAddDesign()}
          className="inline-flex sm:hidden"
          size="icon"
          aria-label="Add new design"
        >
          <Plus className="size-4" />
        </Button>

        {/* Portfolio avatar */}
        <div
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy to-navy-light text-[11px] font-bold text-white shadow-sm"
          title="My design portfolio"
        >
          SDC
        </div>
      </div>

      {/* Mobile expanding search row */}
      {mobileSearchOpen && showInlineSearch && (
        <div className="border-t bg-white px-4 py-2.5 md:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search designs, tags, categories…"
              className="rounded-full bg-muted pl-9 pr-8 text-sm"
              aria-label="Global search"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile navigation drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="border-b p-0">
            <SheetTitle asChild>
              <div>
                <SidebarLogo />
              </div>
            </SheetTitle>
            <SheetDescription className="sr-only">
              SDC Creative Hub main navigation menu
            </SheetDescription>
          </SheetHeader>
          <div className={cn("h-[calc(100%-4.5rem)]")}>
            <SidebarContent onNavigate={() => setMobileNavOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

export function AppFooter() {
  return (
    <footer className="mt-auto border-t bg-white">
      <div className="flex flex-col items-center justify-between gap-1 px-4 py-3 text-[11px] text-slate-400 sm:flex-row lg:px-6">
        <p>SDC Creative Hub — Graphic Design Internship Portfolio &amp; Resource Hub</p>
        <p>All data is stored locally in your browser and never leaves your device.</p>
      </div>
    </footer>
  );
}
