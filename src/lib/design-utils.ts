import { CATEGORY_MAP } from "./categories";
import type { Design, ExportPayload, ImportReport } from "./types";

/* ---------------------------------- ids ---------------------------------- */

export function uid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/* ------------------------------- validation ------------------------------ */

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function isLikelyCanvaUrl(value: string): boolean {
  try {
    const host = new URL(value.trim()).hostname.toLowerCase();
    return host.includes("canva.com") || host.includes("canva.cn");
  } catch {
    return false;
  }
}

/* --------------------------------- dates --------------------------------- */

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/* --------------------------------- files --------------------------------- */

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Reads an image file and downscales it to a compressed JPEG data URL so that
 * thumbnails stay small enough for localStorage (typically 50–150 KB each).
 */
export function fileToResizedDataUrl(
  file: File,
  maxDim = 900,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose an image file (PNG, JPG or WebP)."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not load the selected image."));
      img.onload = () => {
        try {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas is not available in this browser."));
            return;
          }
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", quality));
        } catch {
          reject(new Error("Could not process the image. Try a smaller file."));
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/* -------------------------------- clipboard ------------------------------- */

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

export function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ------------------------------ tags parsing ------------------------------ */

export function parseTagsInput(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[,\n]/)
        .map((t) => t.trim().replace(/^#/, ""))
        .filter((t) => t.length > 0 && t.length <= 30)
    )
  ).slice(0, 10);
}

/* --------------------------- import / export ------------------------------ */

export function buildExportPayload(
  designs: Design[],
  customSubcategories: Record<string, string[]>,
  customTags: string[]
): ExportPayload {
  return {
    app: "sdc-creative-hub",
    version: 1,
    exportedAt: new Date().toISOString(),
    designs,
    customSubcategories,
    customTags,
  };
}

export function exportFileName(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `sdc-creative-hub-backup-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate()
  )}.json`;
}

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

/** Validates one raw record. Returns a normalized Design, or null if invalid. */
export function validateDesignRecord(
  raw: unknown
): Design | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;

  const title = asString(r.title).trim();
  const canvaUrl = asString(r.canvaUrl).trim();
  const categoryId = asString(r.categoryId).trim();

  if (!title || title.length > 120) return null;
  if (!isValidHttpUrl(canvaUrl)) return null;
  if (!CATEGORY_MAP[categoryId]) return null;

  let tags: string[] = [];
  if (Array.isArray(r.tags)) {
    tags = r.tags
      .filter((t): t is string => typeof t === "string")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 12);
  }

  const now = new Date().toISOString();
  const createdAt = asString(r.createdAt) || now;
  const updatedAt = asString(r.updatedAt) || createdAt;

  return {
    id: asString(r.id) || uid(),
    title,
    categoryId,
    subcategory: asString(r.subcategory).slice(0, 80),
    canvaUrl,
    description: asString(r.description).slice(0, 600),
    thumbnail: asString(r.thumbnail),
    tags,
    favorite: r.favorite === true,
    createdAt,
    updatedAt,
  };
}

/** Parses an imported JSON payload (full export or plain array). */
export function parseImportPayload(
  text: string,
  fileName: string,
  existingDesigns: Design[]
): ImportReport {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("The file is not valid JSON.");
  }

  const container = parsed as Record<string, unknown>;
  const rawList: unknown =
    Array.isArray(parsed) ? parsed : Array.isArray(container?.designs) ? container.designs : null;

  if (!Array.isArray(rawList)) {
    throw new Error(
      "No design records found. Expected an SDC Creative Hub export file with a \"designs\" array."
    );
  }

  const existingIds = new Set(existingDesigns.map((d) => d.id));
  const existingContent = new Set(
    existingDesigns.map((d) => `${d.title.toLowerCase()}::${d.canvaUrl}`)
  );
  const seenIds = new Set<string>();
  const seenContent = new Set<string>();

  const valid: Design[] = [];
  let invalid = 0;
  let duplicateIds = 0;
  let duplicateContent = 0;

  for (const raw of rawList) {
    const design = validateDesignRecord(raw);
    if (!design) {
      invalid += 1;
      continue;
    }
    if (existingIds.has(design.id) || seenIds.has(design.id)) {
      duplicateIds += 1;
      continue;
    }
    const contentKey = `${design.title.toLowerCase()}::${design.canvaUrl}`;
    if (existingContent.has(contentKey) || seenContent.has(contentKey)) {
      duplicateContent += 1;
      continue;
    }
    seenIds.add(design.id);
    seenContent.add(contentKey);
    valid.push(design);
  }

  // Merge custom subcategories / tags if present in a full export.
  const customSubcategories: Record<string, string[]> = {};
  if (container && typeof container.customSubcategories === "object" && container.customSubcategories !== null) {
    for (const [catId, list] of Object.entries(
      container.customSubcategories as Record<string, unknown>
    )) {
      if (CATEGORY_MAP[catId] && Array.isArray(list)) {
        customSubcategories[catId] = list
          .filter((s): s is string => typeof s === "string")
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 30);
      }
    }
  }

  const customTags: string[] = Array.isArray(container?.customTags)
    ? (container.customTags as unknown[])
        .filter((t): t is string => typeof t === "string")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 60)
    : [];

  return {
    valid,
    invalid,
    duplicateIds,
    duplicateContent,
    customSubcategories,
    customTags,
    fileName,
  };
}
