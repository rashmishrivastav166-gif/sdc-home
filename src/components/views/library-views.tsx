"use client";

import { useMemo } from "react";
import { FolderOpen, Heart, Plus } from "lucide-react";
import { searchDesigns, sortDesigns, useDesignStore, useUIStore } from "@/lib/store";
import type { SortOption } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { DesignGrid } from "@/components/designs/design-grid";

export function FavoritesView() {
  const designs = useDesignStore((s) => s.designs);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const openAddDesign = useUIStore((s) => s.openAddDesign);
  const [sort, setSort] = useState<SortOption>("newest");

  const favorites = useMemo(
    () => sortDesigns(searchDesigns(designs.filter((d) => d.favorite), searchQuery), sort),
    [designs, searchQuery, sort]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            Favorites{" "}
            <span className="ml-1 align-middle text-sm font-normal text-muted-foreground">
              {favorites.length} design{favorites.length === 1 ? "" : "s"}
            </span>
          </h2>
          <p className="text-sm text-muted-foreground">
            Every design you have starred across all categories.
          </p>
        </div>
        <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
          <SelectTrigger className="h-9 w-[150px] text-xs" aria-label="Sort favorites">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="oldest">Oldest first</SelectItem>
            <SelectItem value="title">Title (A–Z)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DesignGrid
        designs={favorites}
        showToggle={false}
        emptyState={{
          icon: Heart,
          title: "No favorites yet",
          message:
            searchQuery.trim()
              ? "No favorites match your current search."
              : "Star a design with the heart icon to keep it close at hand.",
          supportingText: searchQuery.trim() ? "Try different keywords or clear the search." : undefined,
          actionLabel: searchQuery.trim() ? undefined : "Add New Design",
          onAction: searchQuery.trim() ? undefined : () => openAddDesign(),
        }}
      />
    </div>
  );
}

export function RecentlyAddedView() {
  const designs = useDesignStore((s) => s.designs);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const openAddDesign = useUIStore((s) => s.openAddDesign);

  const recent = useMemo(
    () =>
      sortDesigns(searchDesigns(designs, searchQuery), "newest").slice(0, 24),
    [designs, searchQuery]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            Recently Added{" "}
            <span className="ml-1 align-middle text-sm font-normal text-muted-foreground">
              newest {recent.length} of {designs.length}
            </span>
          </h2>
          <p className="text-sm text-muted-foreground">
            Your most recently saved designs, ordered by creation date.
          </p>
        </div>
      </div>

      <DesignGrid
        designs={recent}
        showToggle={false}
        emptyState={{
          icon: FolderOpen,
          title: searchQuery.trim() ? "No matching designs" : "Nothing added yet",
          message: searchQuery.trim()
            ? "No designs match your current search."
            : "Add your Canva link to organize your work here.",
          actionLabel: searchQuery.trim() ? undefined : "Add Your First Design",
          onAction: searchQuery.trim() ? undefined : () => openAddDesign(),
        }}
      />
    </div>
  );
}
