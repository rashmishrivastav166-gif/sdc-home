"use client";

import { useMemo, useState } from "react";
import { FilterX, FolderOpen, Heart, Plus, SearchX } from "lucide-react";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { searchDesigns, sortDesigns, useDesignStore, useUIStore } from "@/lib/store";
import type { SortOption } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DesignGrid, ViewModeToggle } from "@/components/designs/design-grid";
import { cn } from "@/lib/utils";

export function AllDesignsView() {
  const designs = useDesignStore((s) => s.designs);
  const viewMode = useDesignStore((s) => s.viewMode);
  const setViewMode = useDesignStore((s) => s.setViewMode);
  const customTags = useDesignStore((s) => s.customTags);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const openAddDesign = useUIStore((s) => s.openAddDesign);

  const [categoryFilter, setCategoryFilter] = useState("all");
  const [subcategoryFilter, setSubcategoryFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>("newest");

  const filtersActive =
    categoryFilter !== "all" ||
    subcategoryFilter !== "all" ||
    tagFilter !== "all" ||
    favoritesOnly ||
    !!searchQuery.trim();

  // Subcategory options follow the selected category (or the whole library).
  const subcategoryOptions = useMemo(() => {
    const source =
      categoryFilter === "all"
        ? designs
        : designs.filter((d) => d.categoryId === categoryFilter);
    return Array.from(new Set(source.map((d) => d.subcategory).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [designs, categoryFilter]);

  const tagOptions = useMemo(() => {
    const fromDesigns = designs.flatMap((d) => d.tags);
    return Array.from(new Set([...fromDesigns, ...customTags])).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [designs, customTags]);

  const filtered = useMemo(() => {
    let list = designs;
    if (categoryFilter !== "all") list = list.filter((d) => d.categoryId === categoryFilter);
    if (subcategoryFilter !== "all")
      list = list.filter((d) => d.subcategory === subcategoryFilter);
    if (tagFilter !== "all") list = list.filter((d) => d.tags.includes(tagFilter));
    if (favoritesOnly) list = list.filter((d) => d.favorite);
    list = searchDesigns(list, searchQuery);
    return sortDesigns(list, sort);
  }, [designs, categoryFilter, subcategoryFilter, tagFilter, favoritesOnly, searchQuery, sort]);

  const clearFilters = () => {
    setCategoryFilter("all");
    setSubcategoryFilter("all");
    setTagFilter("all");
    setFavoritesOnly(false);
    setSearchQuery("");
  };

  return (
    <div className="space-y-5">
      {/* Page head */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            All Designs{" "}
            <span className="ml-1 align-middle text-sm font-normal text-muted-foreground">
              {designs.length} total
            </span>
          </h2>
          <p className="text-sm text-muted-foreground">
            Every saved design from all ten categories, in one gallery.
          </p>
        </div>
        <Button onClick={() => openAddDesign()} className="gap-1.5">
          <Plus className="size-4" />
          Add New Design
        </Button>
      </div>

      {/* Filters toolbar */}
      <div className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
        {/* Mobile search (desktop search lives in the header) */}
        <div className="relative md:hidden">
          <SearchMobile />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Category</Label>
            <Select
              value={categoryFilter}
              onValueChange={(v) => {
                setCategoryFilter(v);
                setSubcategoryFilter("all");
              }}
            >
              <SelectTrigger aria-label="Filter by category">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Subcategory</Label>
            <Select
              value={subcategoryFilter}
              onValueChange={setSubcategoryFilter}
              disabled={subcategoryOptions.length === 0}
            >
              <SelectTrigger aria-label="Filter by subcategory">
                <SelectValue placeholder="All subcategories" />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                <SelectItem value="all">All subcategories</SelectItem>
                {subcategoryOptions.map((sub) => (
                  <SelectItem key={sub} value={sub}>
                    {sub}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Tag</Label>
            <Select value={tagFilter} onValueChange={setTagFilter} disabled={tagOptions.length === 0}>
              <SelectTrigger aria-label="Filter by tag">
                <SelectValue placeholder="All tags" />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                <SelectItem value="all">All tags</SelectItem>
                {tagOptions.map((tag) => (
                  <SelectItem key={tag} value={tag}>
                    {tag}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Sort by</Label>
            <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
              <SelectTrigger aria-label="Sort designs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="oldest">Oldest first</SelectItem>
                <SelectItem value="title">Title (A–Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={favoritesOnly ? "default" : "outline"}
              size="sm"
              className={cn("h-8 gap-1.5", favoritesOnly && "bg-rose-600 hover:bg-rose-700")}
              onClick={() => setFavoritesOnly(!favoritesOnly)}
              aria-pressed={favoritesOnly}
            >
              <Heart className={cn("size-3.5", favoritesOnly && "fill-white")} />
              Favorites only
            </Button>
            {filtersActive && (
              <Button variant="ghost" size="sm" className="h-8 gap-1.5" onClick={clearFilters}>
                <FilterX className="size-3.5" />
                Clear filters
              </Button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <p className="text-xs text-muted-foreground" aria-live="polite">
              Showing {filtered.length} of {designs.length}
            </p>
            <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
          </div>
        </div>
      </div>

      {/* Results */}
      {designs.length === 0 ? (
        <DesignGrid
          designs={[]}
          emptyState={{
            icon: FolderOpen,
            title: "No designs added yet",
            message: "Add your Canva link to organize your work here.",
            actionLabel: "Add Your First Design",
            onAction: () => openAddDesign(),
          }}
        />
      ) : filtered.length === 0 ? (
        <DesignGrid
          designs={[]}
          emptyState={{
            icon: SearchX,
            title: "No matching designs",
            message: "No designs match your current search and filters.",
            supportingText: "Try different keywords or clear the filters.",
            actionLabel: "Clear All Filters",
            onAction: clearFilters,
          }}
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

function SearchMobile() {
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  return (
    <>
      <Input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search designs…"
        className="rounded-full bg-muted text-sm"
        aria-label="Search designs"
      />
    </>
  );
}
