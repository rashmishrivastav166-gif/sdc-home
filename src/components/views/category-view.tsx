"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  FolderOpen,
  Plus,
  SearchX,
  Target,
} from "lucide-react";
import { getCategory } from "@/lib/categories";
import { searchDesigns, sortDesigns, useDesignStore, useUIStore } from "@/lib/store";
import type { SortOption } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DesignGrid, ViewModeToggle } from "@/components/designs/design-grid";
import { EmptyState } from "@/components/designs/empty-state";

export function CategoryView({ categoryId }: { categoryId: string }) {
  const category = getCategory(categoryId);
  const Icon = category.icon;

  const designs = useDesignStore((s) => s.designs);
  const viewMode = useDesignStore((s) => s.viewMode);
  const setViewMode = useDesignStore((s) => s.setViewMode);
  const navigate = useUIStore((s) => s.navigate);
  const openAddDesign = useUIStore((s) => s.openAddDesign);
  const searchQuery = useUIStore((s) => s.searchQuery);

  const [subcategoryFilter, setSubcategoryFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortOption>("newest");

  const categoryDesigns = useMemo(
    () => designs.filter((d) => d.categoryId === categoryId),
    [designs, categoryId]
  );

  const usedSubcategories = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of categoryDesigns) {
      const key = d.subcategory || "Uncategorized";
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [categoryDesigns]);

  const filtered = useMemo(() => {
    let list = categoryDesigns;
    if (subcategoryFilter !== "all") {
      list =
        subcategoryFilter === "Uncategorized"
          ? list.filter((d) => !d.subcategory)
          : list.filter((d) => d.subcategory === subcategoryFilter);
    }
    list = searchDesigns(list, searchQuery);
    return sortDesigns(list, sort);
  }, [categoryDesigns, subcategoryFilter, searchQuery, sort]);

  const count = categoryDesigns.length;
  const progress = category.target
    ? Math.min(100, Math.round((count / category.target) * 100))
    : null;
  const targetReached = !!category.target && count >= category.target;

  const chips: { value: string; label: string; count: number }[] = [
    { value: "all", label: "All", count: count },
    ...Array.from(usedSubcategories.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([sub, c]) => ({ value: sub, label: sub, count: c })),
  ];

  return (
    <div className="space-y-5">
      <Button
        variant="ghost"
        size="sm"
        className="gap-1.5 -ml-2 text-muted-foreground"
        onClick={() => navigate({ name: "dashboard" })}
      >
        <ArrowLeft className="size-4" />
        Back to Dashboard
      </Button>

      {/* Category header */}
      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:gap-5 sm:p-6">
          <div
            className={cn(
              "flex size-14 shrink-0 items-center justify-center rounded-2xl",
              category.color.bg,
              category.color.text
            )}
          >
            <Icon className="size-7" strokeWidth={1.6} />
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <h2 className="text-xl font-semibold text-foreground">{category.title}</h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {category.description}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                {count} design{count === 1 ? "" : "s"} saved
              </span>
              <span>{category.subcategories.length} subcategories</span>
              <span>
                {usedSubcategories.size} subcategor{usedSubcategories.size === 1 ? "y" : "ies"} in use
              </span>
            </div>
            {category.target && (
              <div className="max-w-md space-y-1.5 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-slate-600">
                    <Target className="size-3.5 text-brand" />
                    {count} / {category.target} templates added
                  </span>
                  <span
                    className={cn(
                      "font-semibold",
                      targetReached ? "text-emerald-600" : "text-slate-500"
                    )}
                  >
                    {targetReached ? "Target reached — keep going!" : `${progress}%`}
                  </span>
                </div>
                <Progress
                  value={progress ?? 0}
                  className="h-2"
                  aria-label={`${count} of ${category.target} templates added`}
                />
              </div>
            )}
          </div>
          <Button
            onClick={() => openAddDesign({ categoryId })}
            className="shrink-0 gap-1.5"
          >
            <Plus className="size-4" />
            Add Design
          </Button>
        </div>
      </section>

      {/* Subcategory chips + sort */}
      {count > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="scrollbar-thin flex max-w-full items-center gap-2 overflow-x-auto pb-1">
            {chips.map((chip) => (
              <button
                key={chip.value}
                type="button"
                onClick={() => setSubcategoryFilter(chip.value)}
                aria-pressed={subcategoryFilter === chip.value}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  subcategoryFilter === chip.value
                    ? "border-navy bg-navy text-white"
                    : "border-border bg-card text-slate-600 hover:border-brand hover:text-brand"
                )}
              >
                {chip.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none",
                    subcategoryFilter === chip.value
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500"
                  )}
                >
                  {chip.count}
                </span>
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
              <SelectTrigger className="h-9 w-[150px] text-xs" aria-label="Sort designs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="oldest">Oldest first</SelectItem>
                <SelectItem value="title">Title (A–Z)</SelectItem>
              </SelectContent>
            </Select>
            <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
          </div>
        </div>
      )}

      {/* Designs */}
      {count === 0 ? (
        <EmptyState
          icon={Icon}
          title="No designs added yet."
          message="Add your Canva link to organize your work here."
          supportingText={`Everything you save here stays inside the ${category.title} category.`}
          actionLabel="Add Your First Design"
          onAction={() => openAddDesign({ categoryId })}
          tone="brand"
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No matching designs"
          message="No designs match your current subcategory, search or sort filters."
          actionLabel="Show All Designs"
          onAction={() => setSubcategoryFilter("all")}
        />
      ) : (
        <DesignGrid
          designs={filtered}
          showToggle={false}
          emptyState={{ icon: FolderOpen, title: "", message: "" }}
        />
      )}
    </div>
  );
}
