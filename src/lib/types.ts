import type { LucideIcon } from "lucide-react";

/** A single saved design entry (a Canva link with metadata). */
export interface Design {
  id: string;
  title: string;
  categoryId: string;
  subcategory: string;
  canvaUrl: string;
  description: string;
  /** Data URL (resized upload) or remote image URL. Empty string = no thumbnail. */
  thumbnail: string;
  tags: string[];
  favorite: boolean;
  /** ISO 8601 timestamps */
  createdAt: string;
  updatedAt: string;
}

/** Payload used when creating or editing a design. */
export type DesignInput = Omit<Design, "id" | "createdAt" | "updatedAt">;

export type SortOption = "newest" | "oldest" | "title";
export type ViewMode = "grid" | "list";

/** Client-side navigation target (single-page app, no routes needed). */
export type View =
  | { name: "dashboard" }
  | { name: "all-designs" }
  | { name: "category"; categoryId: string }
  | { name: "favorites" }
  | { name: "recent" }
  | { name: "settings" };

export interface CategoryColor {
  /** Tailwind bg class for soft tinted surface, e.g. "bg-blue-50" */
  bg: string;
  /** Tailwind text class, e.g. "text-blue-700" */
  text: string;
  /** Tailwind border class, e.g. "border-blue-200" */
  border: string;
}

export interface CategoryDef {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  icon: LucideIcon;
  color: CategoryColor;
  subcategories: string[];
  /** Optional numeric goal, e.g. 50 templates. Progress is always computed from real data. */
  target?: number;
}

export interface ExportPayload {
  app: "sdc-creative-hub";
  version: number;
  exportedAt: string;
  designs: Design[];
  customSubcategories: Record<string, string[]>;
  customTags: string[];
}

export interface ImportReport {
  valid: Design[];
  invalid: number;
  duplicateIds: number;
  duplicateContent: number;
  customSubcategories: Record<string, string[]>;
  customTags: string[];
  fileName: string;
}
