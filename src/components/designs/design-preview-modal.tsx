"use client";

import { useMemo } from "react";
import { ExternalLink, Info } from "lucide-react";
import { useDesignStore, useUIStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * Optional embed preview. Canva may block embedding via X-Frame-Options, so the
 * modal always offers a clear fallback: opening the design in Canva.
 */
export function DesignPreviewModal() {
  const previewDesignId = useUIStore((s) => s.previewDesignId);
  const setPreviewDesign = useUIStore((s) => s.setPreviewDesign);
  const designs = useDesignStore((s) => s.designs);

  const design = useMemo(
    () => designs.find((d) => d.id === previewDesignId) ?? null,
    [designs, previewDesignId]
  );

  const openInCanva = () => {
    if (design) window.open(design.canvaUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <Dialog
      open={!!design}
      onOpenChange={(o) => {
        if (!o) setPreviewDesign(null);
      }}
    >
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="pr-6">{design ? design.title : "Preview"}</DialogTitle>
          <DialogDescription>
            Embed preview — Canva restricts embedding on some designs.
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-hidden rounded-lg border">
          <div className="flex items-start gap-2 border-b bg-amber-50 px-3 py-2 text-xs text-amber-800">
            <Info className="mt-0.5 size-3.5 shrink-0" />
            <p>
              This is a live embed attempt of your Canva link. If the area below stays
              blank or shows an error, Canva has blocked embedding for this design — use
              &ldquo;Open in Canva&rdquo; instead.
            </p>
          </div>
          {design && (
            <iframe
              src={design.canvaUrl}
              title={`Embed preview of ${design.title}`}
              className="h-[60vh] w-full bg-slate-50"
              referrerPolicy="no-referrer"
              loading="lazy"
            />
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => setPreviewDesign(null)}>
            Close
          </Button>
          <Button onClick={openInCanva} className="gap-1.5">
            <ExternalLink className="size-4" />
            Open in Canva
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
