"use client";

import {
  Clock3,
  FolderOpen,
  Heart,
  LayoutDashboard,
  Palette,
  Settings,
} from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { useDesignStore, useUIStore } from "@/lib/store";
import type { View } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  view: View;
  count?: number;
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-3 pb-1.5 pt-4 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
      {children}
    </p>
  );
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const view = useUIStore((s) => s.view);
  const navigate = useUIStore((s) => s.navigate);
  const designs = useDesignStore((s) => s.designs);

  const countsByCategory: Record<string, number> = {};
  for (const d of designs) {
    countsByCategory[d.categoryId] = (countsByCategory[d.categoryId] ?? 0) + 1;
  }

  const mainItems: NavItem[] = [
    { label: "Dashboard", icon: LayoutDashboard, view: { name: "dashboard" } },
    { label: "All Designs", icon: FolderOpen, view: { name: "all-designs" } },
  ];

  const categoryItems: NavItem[] = CATEGORIES.map((cat) => ({
    label: cat.title,
    icon: cat.icon,
    view: { name: "category", categoryId: cat.id } as View,
    count: countsByCategory[cat.id] ?? 0,
  }));

  const libraryItems: NavItem[] = [
    {
      label: "Favorites",
      icon: Heart,
      view: { name: "favorites" },
      count: designs.filter((d) => d.favorite).length,
    },
    { label: "Recently Added", icon: Clock3, view: { name: "recent" } },
  ];

  const systemItems: NavItem[] = [
    { label: "Settings", icon: Settings, view: { name: "settings" } },
  ];

  const isActive = (item: NavItem): boolean => {
    if (item.view.name !== view.name) return false;
    if (item.view.name === "category" && view.name === "category") {
      return item.view.categoryId === view.categoryId;
    }
    return true;
  };

  const renderItems = (items: NavItem[]) => (
    <ul className="space-y-0.5">
      {items.map((item) => {
        const active = isActive(item);
        return (
          <li key={item.label}>
            <button
              type="button"
              onClick={() => {
                navigate(item.view);
                onNavigate?.();
              }}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] transition-colors",
                active
                  ? "bg-brand-soft font-medium text-navy"
                  : "text-slate-600 hover:bg-slate-50 hover:text-navy"
              )}
            >
              <item.icon
                className={cn("size-4 shrink-0", active ? "text-brand" : "text-slate-400")}
                strokeWidth={1.8}
              />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {typeof item.count === "number" && item.count > 0 && (
                <span
                  className={cn(
                    "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none",
                    active ? "bg-navy text-white" : "bg-slate-100 text-slate-500"
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <nav aria-label="Main navigation" className="flex h-full flex-col overflow-y-auto scrollbar-thin px-3 pb-6">
      <SectionLabel>Overview</SectionLabel>
      {renderItems(mainItems)}

      <SectionLabel>Internship Categories</SectionLabel>
      {renderItems(categoryItems)}

      <SectionLabel>Library</SectionLabel>
      {renderItems(libraryItems)}

      <SectionLabel>System</SectionLabel>
      {renderItems(systemItems)}
    </nav>
  );
}
export function SidebarLogo() {
  return (
    <div className="flex items-center gap-2.5 px-5 py-5">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy text-white shadow-sm">
        <Palette className="size-5" strokeWidth={1.8} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold tracking-tight text-navy">SDC Creative Hub</p>
        <p className="truncate text-[10px] font-medium uppercase tracking-wider text-slate-400">
          Design Portfolio
        </p>
      </div>
    </div>
  );
}

/** Desktop sidebar (fixed, hidden below lg). */
export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-sidebar lg:flex">
      <SidebarLogo />
      <SidebarContent />
      <div className="border-t px-5 py-3">
        <p className="text-[10px] leading-relaxed text-slate-400">
          Data is stored locally in your browser.
        </p>
      </div>
    </aside>
  );
}
