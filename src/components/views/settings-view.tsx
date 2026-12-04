"use client";

import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Database,
  Download,
  FileJson,
  HardDrive,
  Info,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { getCategory } from "@/lib/categories";
import {
  buildExportPayload,
  downloadJsonFile,
  exportFileName,
  formatBytes,
  parseImportPayload,
} from "@/lib/design-utils";
import { useDesignStore } from "@/lib/store";
import type { ImportReport } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

const STORAGE_NAME = "sdc-creative-hub-data";
const TYPICAL_QUOTA = 5 * 1024 * 1024; // ~5 MB localStorage budget

export function SettingsView() {
  const designs = useDesignStore((s) => s.designs);
  const customSubcategories = useDesignStore((s) => s.customSubcategories);
  const customTags = useDesignStore((s) => s.customTags);
  const mergeImport = useDesignStore((s) => s.mergeImport);
  const replaceAll = useDesignStore((s) => s.replaceAll);
  const clearAll = useDesignStore((s) => s.clearAll);
  const removeCustomTag = useDesignStore((s) => s.removeCustomTag);
  const removeCustomSubcategory = useDesignStore((s) => s.removeCustomSubcategory);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<ImportReport | null>(null);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [clearConfirmText, setClearConfirmText] = useState("");

  const payloadSize = useMemo(() => {
    const json = JSON.stringify({ designs, customSubcategories, customTags });
    return new Blob([json]).size;
  }, [designs, customSubcategories, customTags]);

  const thumbnailCount = designs.filter((d) => d.thumbnail).length;
  const customSubCount = Object.values(customSubcategories).reduce((n, l) => n + l.length, 0);
  const storageUsed = useMemo(() => {
    try {
      const raw = localStorage.getItem(STORAGE_NAME) ?? "";
      return new Blob([raw]).size;
    } catch {
      return payloadSize;
    }
  }, [payloadSize]);

  const storagePercent = Math.min(100, Math.round((storageUsed / TYPICAL_QUOTA) * 100));
  const storageTone =
    storagePercent < 60
      ? "bg-emerald-500"
      : storagePercent < 85
        ? "bg-amber-500"
        : "bg-red-500";

  const handleExport = () => {
    try {
      downloadJsonFile(exportFileName(), buildExportPayload(designs, customSubcategories, customTags));
      toast.success("Backup exported", {
        description: `${designs.length} design${designs.length === 1 ? "" : "s"} saved to JSON.`,
      });
    } catch {
      toast.error("Export failed. Please try again.");
    }
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const report = parseImportPayload(text, file.name, designs);
      if (report.valid.length === 0) {
        toast.warning("Nothing new to import", {
          description: `${report.invalid} invalid, ${report.duplicateIds + report.duplicateContent} duplicate record(s) were found.`,
        });
      } else {
        setPendingImport(report);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not read the selected file.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const runImport = (mode: "merge" | "replace") => {
    if (!pendingImport) return;
    const report = pendingImport;
    if (mode === "merge") {
      const { added } = mergeImport(report);
      toast.success(`Imported ${added} new design${added === 1 ? "" : "s"}`, {
        description: `${report.duplicateIds + report.duplicateContent} duplicate(s) skipped, ${report.invalid} invalid record(s) rejected.`,
      });
    } else {
      replaceAll(report);
      toast.success("Library replaced", {
        description: `${report.valid.length} design(s) imported. Previous data was removed.`,
      });
    }
    setPendingImport(null);
  };

  const storageSupported = useMemo(() => {
    try {
      localStorage.setItem("__sdc_test__", "1");
      localStorage.removeItem("__sdc_test__");
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Settings</h2>
        <p className="text-sm text-muted-foreground">
          Manage your saved data, storage, tags and custom subcategories.
        </p>
      </div>

      {/* Data management */}
      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm sm:p-6" aria-label="Data management">
        <SectionHeader icon={Database} title="Data Management" note="Backup, restore and reset your library" />
        <div className="grid gap-3 sm:grid-cols-3">
          <DataCard
            icon={Download}
            title="Export Data"
            description="Download all designs, tags and subcategories as a JSON backup."
            action={
              <Button variant="outline" size="sm" className="w-full gap-1.5" onClick={handleExport} disabled={designs.length === 0 && customTags.length === 0}>
                <Download className="size-3.5" /> Export JSON
              </Button>
            }
          />
          <DataCard
            icon={Upload}
            title="Import Data"
            description="Restore from an exported JSON file. Duplicates are detected before saving."
            action={
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => handleImportFile(e.target.files?.[0])}
                  aria-label="Import JSON file"
                />
                <Button variant="outline" size="sm" className="w-full gap-1.5" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="size-3.5" /> Import JSON
                </Button>
              </>
            }
          />
          <DataCard
            icon={Trash2}
            title="Clear All Data"
            description="Permanently remove every design, tag and custom subcategory."
            action={
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-1.5 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={() => {
                  setClearConfirmText("");
                  setClearDialogOpen(true);
                }}
                disabled={designs.length === 0 && customTags.length === 0 && customSubCount === 0}
              >
                <Trash2 className="size-3.5" /> Clear All…
              </Button>
            }
          />
        </div>
      </section>

      {/* Storage usage */}
      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm sm:p-6" aria-label="Storage usage">
        <SectionHeader icon={HardDrive} title="Storage Usage" note="Browser localStorage statistics" />
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">
              {formatBytes(storageUsed)} used of ~{formatBytes(TYPICAL_QUOTA)} typical quota
            </span>
            <span className={cn("font-semibold", storagePercent >= 85 ? "text-red-600" : "text-slate-500")}>
              {storagePercent}%
            </span>
          </div>
          <Progress value={storagePercent} className="h-2" aria-label="localStorage usage" />
          <div
            className={cn("h-1 rounded-full transition-all", storageTone, "hidden")}
            aria-hidden
          />
          <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4">
            <Stat label="Designs" value={String(designs.length)} />
            <Stat label="With thumbnails" value={String(thumbnailCount)} />
            <Stat label="Favorites" value={String(designs.filter((d) => d.favorite).length)} />
            <Stat label="Backup size" value={formatBytes(payloadSize)} />
          </div>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Info className="size-3.5 shrink-0" />
            {storageSupported
              ? "localStorage is available and working in this browser."
              : "localStorage is unavailable — data will not persist in this browser (private mode?)."}
          </p>
        </div>
      </section>

      {/* Custom tags */}
      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm sm:p-6" aria-label="Custom tags">
        <SectionHeader icon={Tag} title="Custom Tags" note="Suggestions shown in the design form" />
        {customTags.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No custom tags yet. Tags you type in the design form are saved here automatically.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {customTags.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1 rounded-full py-1 pl-3 pr-1.5 font-normal">
                {tag}
                <button
                  type="button"
                  onClick={() => {
                    removeCustomTag(tag);
                    toast.success(`Tag suggestion "${tag}" removed`, {
                      description: "Designs keep their existing tags — nothing was deleted from your designs.",
                    });
                  }}
                  aria-label={`Remove tag suggestion ${tag}`}
                  className="rounded-full p-0.5 hover:bg-slate-200"
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </section>

      {/* Custom subcategories */}
      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm sm:p-6" aria-label="Custom subcategories">
        <SectionHeader
          icon={FileJson}
          title="Custom Subcategories"
          note="Extra subcategories you created while saving designs"
        />
        {customSubCount === 0 ? (
          <p className="text-sm text-muted-foreground">
            No custom subcategories yet. Choose &ldquo;Custom subcategory…&rdquo; in the design form to create one.
          </p>
        ) : (
          <div className="space-y-4">
            {Object.entries(customSubcategories)
              .filter(([, list]) => list.length > 0)
              .map(([catId, list]) => {
                const cat = getCategory(catId);
                return (
                  <div key={catId} className="space-y-2">
                    <p className={cn("text-xs font-semibold", cat.color.text)}>{cat.title}</p>
                    <div className="flex flex-wrap gap-2">
                      {list.map((sub) => (
                        <Badge key={sub} variant="secondary" className="gap-1 rounded-full py-1 pl-3 pr-1.5 font-normal">
                          {sub}
                          <button
                            type="button"
                            onClick={() => {
                              removeCustomSubcategory(catId, sub);
                              toast.success(`Subcategory suggestion "${sub}" removed`, {
                                description: "Designs keep their existing subcategory — nothing was deleted from your designs.",
                              });
                            }}
                            aria-label={`Remove custom subcategory ${sub}`}
                            className="rounded-full p-0.5 hover:bg-slate-200"
                          >
                            <X className="size-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </section>

      {/* About storage */}
      <section className="rounded-xl border border-blue-100 bg-brand-soft/60 p-5 sm:p-6" aria-label="About local storage">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 size-5 shrink-0 text-brand" />
          <div className="space-y-2 text-sm leading-relaxed text-slate-600">
            <p className="font-semibold text-navy">How your data is stored</p>
            <p>
              All designs are saved in this browser&apos;s <strong>localStorage</strong> under the key{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs text-navy">{STORAGE_NAME}</code>.
              Local storage does <strong>not synchronize</strong> between devices or browsers — data you
              save on this computer stays on this computer. Use <strong>Export Data</strong> regularly to
              keep a JSON backup, and <strong>Import Data</strong> to restore it anywhere.
            </p>
            <p>
              The architecture is ready for a future upgrade to a database with authentication; the data
              model already matches a portable JSON format.
            </p>
          </div>
        </div>
      </section>

      {/* Import confirmation dialog */}
      <Dialog open={!!pendingImport} onOpenChange={(o) => !o && setPendingImport(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Review import</DialogTitle>
            <DialogDescription>
              Found in &ldquo;{pendingImport?.fileName}&rdquo;:
            </DialogDescription>
          </DialogHeader>
          {pendingImport && (
            <ul className="space-y-1.5 rounded-lg border bg-muted/50 p-4 text-sm">
              <li className="flex justify-between">
                <span>New designs to add</span>
                <strong className="text-navy">{pendingImport.valid.length}</strong>
              </li>
              <li className="flex justify-between">
                <span>Duplicates skipped</span>
                <span>{pendingImport.duplicateIds + pendingImport.duplicateContent}</span>
              </li>
              <li className="flex justify-between">
                <span>Invalid records rejected</span>
                <span>{pendingImport.invalid}</span>
              </li>
              <li className="flex justify-between">
                <span>Custom tags in file</span>
                <span>{pendingImport.customTags.length}</span>
              </li>
            </ul>
          )}
          <p className="text-xs text-muted-foreground">
            <strong>Merge</strong> keeps your current designs and adds the new ones.{" "}
            <strong>Replace</strong> deletes your current library before importing — this cannot be
            undone.
          </p>
          <DialogFooter className="flex-col gap-2 sm:flex-col sm:stretch">
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => runImport("merge")}>
                Merge (safe)
              </Button>
              <Button
                variant="outline"
                className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={() => runImport("replace")}
              >
                Replace All
              </Button>
            </div>
            <Button variant="ghost" onClick={() => setPendingImport(null)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Clear-all confirmation with typed confirmation */}
      <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-red-600" />
              Clear all saved data?
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>
                  This permanently deletes all {designs.length} design(s), {customTags.length} custom
                  tag(s) and {customSubCount} custom subcategor{customSubCount === 1 ? "y" : "ies"} from
                  this browser. This action cannot be undone.
                </p>
                <p className="font-medium text-foreground">
                  Type <span className="font-mono text-red-600">DELETE</span> to confirm:
                </p>
                <Input
                  value={clearConfirmText}
                  onChange={(e) => setClearConfirmText(e.target.value)}
                  placeholder="DELETE"
                  aria-label="Type DELETE to confirm"
                  autoComplete="off"
                />
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={clearConfirmText !== "DELETE"}
              className="bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              onClick={() => {
                clearAll();
                toast.success("All data cleared", {
                  description: "Your workspace is empty. You can import a backup anytime.",
                });
              }}
            >
              Delete Everything
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ------------------------------ small pieces ------------------------------ */

function SectionHeader({
  icon: Icon,
  title,
  note,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  note: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-9 items-center justify-center rounded-lg bg-muted text-slate-500">
        <Icon className="size-4" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground">{note}</p>
      </div>
    </div>
  );
}

function DataCard({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border p-4">
      <div className="flex items-center gap-2">
        <Icon className="size-4 text-brand" />
        <p className="text-sm font-semibold text-foreground">{title}</p>
      </div>
      <p className="flex-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-muted/40 px-3 py-2">
      <p className="text-sm font-bold text-navy">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}
