# SDC Creative Hub — Graphic Design Portfolio & Resource Hub

A modern, light-themed workspace to organize, manage, and showcase all Graphic Design
internship work. Every design lives in Canva — this hub is the central place where you
save each Canva link, categorize it, and present it to your internship supervisor or
teachers.

## What it does

- **Dashboard** — welcome banner, four live statistics (Total Categories, Total Designs,
  Completed Categories, Favorites) and all **10 internship task categories** as cards
  with real counts and the “X / 50 templates added” progress for the Canva Template
  Library (computed from your actual entries — never auto-completed).
- **10 categories with subcategories** — Brand Kit, Canva Template Library, Social Media
  Kit, Video Template Library, Motion Graphics Pack, Certificate System, Presentation
  Kit, Department Resource Icons, SDC Website Media, Event Documentation Kit. Each opens
  a dedicated view with subcategory chips, sorting and its own designs.
- **Add / Edit designs** — modal form with title, main category, subcategory (standard
  or custom), Canva URL (validated), description, thumbnail (device upload — resized and
  stored locally — or image URL), tags, favorite toggle, automatic date added.
- **Design cards** — thumbnail with category-tinted placeholder fallback, open in Canva
  (new tab, safe `noopener noreferrer`), copy link, optional embed preview (with a clear
  fallback because Canva often blocks embedding), edit, delete (with confirmation),
  favorite star.
- **All Designs** — global search plus category / subcategory / tag / favorites filters,
  sorting (newest, oldest, title), grid & list view toggle.
- **Search** — the header search runs live across titles, categories, subcategories,
  descriptions and tags.
- **Favorites & Recently Added** — dedicated pages; every card action works there too.
- **Settings** — export data as JSON, import JSON (validated; duplicates are detected
  and reported before saving — nothing is imported silently), clear all data behind a
  typed “DELETE” confirmation, storage usage statistics, manage custom tags and custom
  subcategories (removing a suggestion never deletes it from your saved designs).
- **Empty states** — every empty category shows the proper “No designs added yet.”
  message with an “Add Your First Design” button. The app ships **empty** — no fake
  designs pretend to be your work.

## Tech stack

Next.js (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Lucide
icons · Zustand with `persist` (localStorage) · Sonner toasts.

The whole experience is a single-page application on the `/` route; navigation between
views is client-side state, so switching is instant.

## ⚠️ Important: how your data is stored (README storage notice)

All saved designs are persisted in **your browser’s localStorage** under the key
`sdc-creative-hub-data`.

- Local storage **does not synchronize** between devices, browsers, or browser
  profiles. Data saved on one computer stays on that computer and in that browser.
- If you clear the browser’s site data, your saved designs are gone.
- **Use Settings → Export Data regularly** to download a JSON backup. Use
  **Import Data** on any other device/browser to restore it (merge or replace, with
  validation and duplicate detection).
- Typical localStorage quota is ~5 MB. Uploaded thumbnails are automatically resized
  (max 900 px, JPEG) before being stored, and the Settings page shows live usage.
- The data model is a portable JSON shape, so the app is ready for a future upgrade to
  a real database with authentication without changing your workflow.

## Getting started (development)

```bash
bun install
bun run dev      # development server on port 3000
bun run lint     # ESLint
```

Open the app through the sandbox preview panel — everything (add, edit, delete, search,
filter, favorite, import, export) works against browser-local persistence.

## Project structure

```
src/
  app/                 layout.tsx, page.tsx, globals.css (theme tokens)
  lib/
    types.ts           Design, View, Import/Export types
    categories.ts      the 10 categories + subcategory definitions
    store.ts           zustand stores (persisted data + UI state)
    design-utils.ts    validation, image resize, clipboard, export/import
  components/
    layout/            app shell, sidebar, header, footer
    designs/           form modal, preview modal, cards, grid, empty state
    views/             dashboard, all designs, category, favorites/recent, settings
```
