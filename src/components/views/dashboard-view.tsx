"use client";

import { useMemo } from "react";
import {
  ArrowRight,
  BadgeCheck,
  FolderKanban,
  Heart,
  Layers,
  Plus,
  Sparkles,
} from "lucide-react";
import { CATEGORIES, TOTAL_CATEGORIES } from "@/lib/categories";
import { useDesignStore, useUIStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DesignCard } from "@/components/designs/design-card";

export function DashboardView() {
  const designs = useDesignStore((s) => s.designs);
  const openAddDesign = useUIStore((s) => s.openAddDesign);
  const navigate = useUIStore((s) => s.navigate);

  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const d of designs) map[d.categoryId] = (map[d.categoryId] ?? 0) + 1;
    return map;
  }, [designs]);

  const completedCategories = Object.keys(countsByCategory).length;
  const favorites = designs.filter((d) => d.favorite).length;
  const recentDesigns = useMemo(
    () =>
      [...designs]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 4),
    [designs]
  );

  const stats = [
    {
      label: "Total Categories",
      value: TOTAL_CATEGORIES,
      icon: FolderKanban,
      tint: "bg-blue-50 text-blue-700",
      note: "Internship task categories",
    },
    {
      label: "Total Designs",
      value: designs.length,
      icon: Layers,
      tint: "bg-violet-50 text-violet-700",
      note: "Saved Canva design links",
    },
    {
      label: "Completed Categories",
      value: completedCategories,
      icon: BadgeCheck,
      tint: "bg-emerald-50 text-emerald-700",
      note: "Categories with 1+ designs",
    },
    {
      label: "Favorites",
      value: favorites,
      icon: Heart,
      tint: "bg-rose-50 text-rose-700",
      note: "Designs starred as favorite",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy via-navy to-navy-light px-6 py-8 text-white shadow-sm sm:px-8 sm:py-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-brand/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 right-40 size-72 rounded-full bg-lavender/20 blur-3xl"
        />
        <div className="relative max-w-2xl">
          <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-blue-100">
            <Sparkles className="size-3" />
            SDC Internship Workspace
          </p>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            My Graphic Design Workspace
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-blue-100/90 sm:text-base">
            All my internship projects, Canva templates, and creative assets in one place.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Button
              onClick={() => openAddDesign()}
              className="gap-1.5 bg-white text-navy hover:bg-blue-50"
            >
              <Plus className="size-4" />
              Add New Design
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate({ name: "all-designs" })}
              className="gap-1.5 border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              Browse All Designs
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section aria-label="Statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", stat.tint)}>
                <stat.icon className="size-5" strokeWidth={1.8} />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold leading-none text-navy">{stat.value}</p>
                <p className="mt-1.5 truncate text-sm font-medium text-foreground">{stat.label}</p>
                <p className="truncate text-[11px] text-muted-foreground">{stat.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section aria-label="Internship task categories">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Internship Task Categories</h3>
            <p className="text-sm text-muted-foreground">
              Ten dedicated spaces to organize your completed Canva work.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {CATEGORIES.map((cat) => {
            const count = countsByCategory[cat.id] ?? 0;
            const progress =
              cat.target ? Math.min(100, Math.round((count / cat.target) * 100)) : null;
            return (
              <article
                key={cat.id}
                className="group flex flex-col rounded-xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center rounded-xl",
                      cat.color.bg,
                      cat.color.text
                    )}
                  >
                    <cat.icon className="size-5" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="truncate text-sm font-semibold text-foreground">{cat.title}</h4>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          count > 0
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-slate-100 text-slate-500"
                        )}
                      >
                        {count > 0 ? "Active" : "Empty"}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-xs leading-5 text-muted-foreground">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">
                      {cat.target
                        ? `${count} / ${cat.target} templates added`
                        : `${count} design${count === 1 ? "" : "s"} saved`}
                    </span>
                    <span className="text-muted-foreground">
                      {cat.subcategories.length} subcategories
                    </span>
                  </div>
                  {cat.target && (
                    <Progress value={progress ?? 0} className="h-1.5" aria-label={`${count} of ${cat.target} templates`} />
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2 border-t pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 flex-1 gap-1.5"
                    onClick={() => navigate({ name: "category", categoryId: cat.id })}
                  >
                    Open Category
                    <ArrowRight className="size-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 gap-1 px-2.5 text-brand hover:bg-brand-soft hover:text-brand"
                    onClick={() => openAddDesign({ categoryId: cat.id })}
                  >
                    <Plus className="size-3.5" />
                    Add Design
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recent designs */}
      {recentDesigns.length > 0 && (
        <section aria-label="Recently added designs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Recently Added</h3>
              <p className="text-sm text-muted-foreground">Your latest saved Canva designs.</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 text-brand hover:bg-brand-soft hover:text-brand"
              onClick={() => navigate({ name: "recent" })}
            >
              View all
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {recentDesigns.map((design) => (
              <DesignCard key={design.id} design={design} viewMode="grid" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
