"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  Design,
  DesignInput,
  ImportReport,
  SortOption,
  View,
  ViewMode,
} from "./types";
import { uid } from "./design-utils";

/* ------------------------------ data store ------------------------------- */

interface DesignStore {
  designs: Design[];
  customSubcategories: Record<string, string[]>;
  customTags: string[];
  viewMode: ViewMode;

  addDesign: (input: DesignInput) => Design;
  updateDesign: (id: string, input: DesignInput) => void;
  deleteDesign: (id: string) => void;
  toggleFavorite: (id: string) => void;
  setViewMode: (mode: ViewMode) => void;

  addCustomSubcategory: (categoryId: string, name: string) => void;
  removeCustomSubcategory: (categoryId: string, name: string) => void;
  addCustomTag: (tag: string) => void;
  removeCustomTag: (tag: string) => void;

  mergeImport: (report: ImportReport) => { added: number };
  replaceAll: (report: ImportReport) => void;
  clearAll: () => void;
}

function touchCustomSubcategories(
  prev: Record<string, string[]>,
  categoryId: string,
  name: string
): Record<string, string[]> {
  const list = prev[categoryId] ?? [];
  if (list.includes(name)) return prev;
  return { ...prev, [categoryId]: [...list, name].slice(0, 30) };
}

export const useDesignStore = create<DesignStore>()(
  persist(
    (set) => ({
      designs: [],
      customSubcategories: {},
      customTags: [],
      viewMode: "grid",

      addDesign: (input) => {
        const now = new Date().toISOString();
        const design: Design = { id: uid(), ...input, createdAt: now, updatedAt: now };
        set((s) => ({ designs: [design, ...s.designs] }));
        return design;
      },

      updateDesign: (id, input) => {
        set((s) => ({
          designs: s.designs.map((d) =>
            d.id === id ? { ...d, ...input, updatedAt: new Date().toISOString() } : d
          ),
        }));
      },

      deleteDesign: (id) =>
        set((s) => ({ designs: s.designs.filter((d) => d.id !== id) })),

      toggleFavorite: (id) =>
        set((s) => ({
          designs: s.designs.map((d) =>
            d.id === id ? { ...d, favorite: !d.favorite, updatedAt: d.updatedAt } : d
          ),
        })),

      setViewMode: (mode) => set({ viewMode: mode }),

      addCustomSubcategory: (categoryId, name) =>
        set((s) => ({
          customSubcategories: touchCustomSubcategories(
            s.customSubcategories,
            categoryId,
            name
          ),
        })),

      removeCustomSubcategory: (categoryId, name) =>
        set((s) => {
          const list = (s.customSubcategories[categoryId] ?? []).filter((n) => n !== name);
          const next = { ...s.customSubcategories, [categoryId]: list };
          if (list.length === 0) delete next[categoryId];
          return { customSubcategories: next };
        }),

      addCustomTag: (tag) =>
        set((s) => {
          const t = tag.trim();
          if (!t || s.customTags.includes(t)) return s;
          return { customTags: [...s.customTags, t].slice(0, 60) };
        }),

      removeCustomTag: (tag) =>
        set((s) => ({ customTags: s.customTags.filter((t) => t !== tag) })),

      mergeImport: (report) => {
        set((s) => {
          const subcats = { ...s.customSubcategories };
          for (const [catId, names] of Object.entries(report.customSubcategories)) {
            subcats[catId] = Array.from(new Set([...(subcats[catId] ?? []), ...names]));
          }
          const tags = Array.from(new Set([...s.customTags, ...report.customTags]));
          return {
            designs: [...report.valid, ...s.designs],
            customSubcategories: subcats,
            customTags: tags.slice(0, 60),
          };
        });
        return { added: report.valid.length };
      },

      replaceAll: (report) =>
        set(() => ({
          designs: report.valid,
          customSubcategories: report.customSubcategories,
          customTags: report.customTags,
        })),

      clearAll: () =>
        set(() => ({ designs: [], customSubcategories: {}, customTags: [] })),
    }),
    {
      name: "sdc-creative-hub-data",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
);

/* -------------------------------- ui store -------------------------------- */

interface FormModalState {
  open: boolean;
  editingId: string | null;
  presetCategoryId?: string;
  presetSubcategory?: string;
}

interface UIStore {
  view: View;
  searchQuery: string;
  mobileSearchOpen: boolean;
  mobileNavOpen: boolean;
  formModal: FormModalState;
  previewDesignId: string | null;

  navigate: (view: View) => void;
  setSearchQuery: (q: string) => void;
  setMobileSearchOpen: (open: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;

  openAddDesign: (preset?: { categoryId?: string; subcategory?: string }) => void;
  openEditDesign: (designId: string) => void;
  closeFormModal: () => void;
  setPreviewDesign: (id: string | null) => void;
}

export const useUIStore = create<UIStore>((set, get) => ({
  view: { name: "dashboard" },
  searchQuery: "",
  mobileSearchOpen: false,
  mobileNavOpen: false,
  formModal: { open: false, editingId: null },
  previewDesignId: null,

  navigate: (view) => set({ view, mobileNavOpen: false, mobileSearchOpen: false }),

  setSearchQuery: (q) => {
    set({ searchQuery: q });
    if (q.trim() && get().view.name !== "all-designs" && get().view.name !== "settings") {
      set({ view: { name: "all-designs" } });
    }
  },

  setMobileSearchOpen: (open) => set({ mobileSearchOpen: open }),
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),

  openAddDesign: (preset) =>
    set({
      formModal: {
        open: true,
        editingId: null,
        presetCategoryId: preset?.categoryId,
        presetSubcategory: preset?.subcategory,
      },
    }),

  openEditDesign: (designId) =>
    set({ formModal: { open: true, editingId: designId } }),

  closeFormModal: () => set({ formModal: { open: false, editingId: null } }),

  setPreviewDesign: (id) => set({ previewDesignId: id }),
}));

/* ------------------------------- selectors -------------------------------- */

export function sortDesigns(designs: Design[], sort: SortOption): Design[] {
  const list = [...designs];
  switch (sort) {
    case "newest":
      return list.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    case "oldest":
      return list.sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    case "title":
      return list.sort((a, b) =>
        a.title.localeCompare(b.title, undefined, { sensitivity: "base" })
      );
  }
}

/** Case-insensitive search across title, category, subcategory, description and tags. */
export function searchDesigns(designs: Design[], query: string): Design[] {
  const q = query.trim().toLowerCase();
  if (!q) return designs;
  return designs.filter((d) => {
    const haystack = [
      d.title,
      d.subcategory,
      d.description,
      d.tags.join(" "),
      d.categoryId,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}
