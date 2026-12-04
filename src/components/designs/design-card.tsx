"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Copy,
  ExternalLink,
  Eye,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { getCategory } from "@/lib/categories";
import { copyToClipboard, formatDate } from "@/lib/design-utils";
import { useDesignStore, useUIStore } from "@/lib/store";
import type { Design } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { DesignThumbnail } from "./design-thumbnail";

interface DesignCardProps {
  design: Design;
  viewMode?: "grid" | "list";
}

export function DesignCard({ design, viewMode = "grid" }: DesignCardProps) {
  const category = getCategory(design.categoryId);
  const toggleFavorite = useDesignStore((s) => s.toggleFavorite);
  const openEdit = useUIStore((s) => s.openEditDesign);
  const openPreview = useUIStore((s) => s.setPreviewDesign);

  const handleCopy = async () => {
    const ok = await copyToClipboard(design.canvaUrl);
    if (ok) toast.success("Link copied to clipboard");
    else toast.error("Could not copy the link. Please copy it manually.");
  };

  const handleOpen = () => {
    window.open(design.canvaUrl, "_blank", "noopener,noreferrer");
  };

  const favoriteButton = (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => toggleFavorite(design.id)}
          aria-label={design.favorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={design.favorite}
          className={cn(
            "flex size-8 items-center justify-center rounded-full backdrop-blur transition-colors",
            design.favorite
              ? "bg-amber-50/95 text-amber-500 shadow-sm"
              : "bg-white/90 text-slate-500 hover:text-amber-500 shadow-sm"
          )}
        >
          <Star className={cn("size-4", design.favorite && "fill-amber-400 text-amber-400")} />
        </button>
      </TooltipTrigger>
      <TooltipContent>{design.favorite ? "Remove from favorites" : "Mark as favorite"}</TooltipContent>
    </Tooltip>
  );

  const actionButtons = (
    <div className="flex items-center gap-1">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button size="sm" className="h-8 gap-1.5 px-3" onClick={handleOpen}>
            <ExternalLink className="size-3.5" />
            Open
          </Button>
        </TooltipTrigger>
        <TooltipContent>Open in Canva (new tab)</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8" onClick={handleCopy} aria-label="Copy link">
            <Copy className="size-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Copy Canva link</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8" onClick={() => openPreview(design.id)} aria-label="Preview">
            <Eye className="size-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Embed preview</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8" onClick={() => openEdit(design.id)} aria-label="Edit design">
            <Pencil className="size-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Edit details</TooltipContent>
      </Tooltip>
      <DeleteButton designId={design.id} designTitle={design.title} />
    </div>
  );

  const meta = (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
      <span className={cn("font-medium", category.color.text)}>{category.shortTitle}</span>
      {design.subcategory && (
        <>
          <span aria-hidden>·</span>
          <span className="truncate max-w-[16rem]">{design.subcategory}</span>
        </>
      )}
      <span aria-hidden>·</span>
      <span>{formatDate(design.createdAt)}</span>
    </p>
  );

  const tagBadges =
    design.tags.length > 0 ? (
      <div className="flex flex-wrap items-center gap-1.5">
        {design.tags.slice(0, 3).map((tag) => (
          <Badge key={tag} variant="secondary" className="rounded-full px-2 py-0 text-[11px] font-normal">
            {tag}
          </Badge>
        ))}
        {design.tags.length > 3 && (
          <span className="text-[11px] text-muted-foreground">+{design.tags.length - 3} more</span>
        )}
      </div>
    ) : null;

  if (viewMode === "list") {
    return (
      <article className="group flex gap-4 rounded-xl border bg-card p-3 shadow-sm transition-all hover:shadow-md sm:items-center">
        <DesignThumbnail
          design={design}
          iconSize="sm"
          showLabel={false}
          className="h-20 w-32 shrink-0 rounded-lg border sm:h-16 sm:w-24"
        />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
              {design.title}
            </h3>
            <div className="shrink-0">{favoriteButton}</div>
          </div>
          {meta}
          {design.description && (
            <p className="line-clamp-1 hidden text-xs text-muted-foreground sm:block">
              {design.description}
            </p>
          )}
          {tagBadges}
        </div>
        <div className="flex shrink-0 items-center self-end sm:self-center">{actionButtons}</div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative">
        <DesignThumbnail design={design} className="aspect-video w-full border-b" />
        <div className="absolute right-2 top-2">{favoriteButton}</div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="space-y-1">
          <h3 className="line-clamp-1 text-sm font-semibold text-foreground group-hover:text-primary">
            {design.title}
          </h3>
          {meta}
        </div>
        {design.description && (
          <p className="line-clamp-2 min-h-[2rem] text-xs leading-5 text-muted-foreground">
            {design.description}
          </p>
        )}
        <div className="min-h-[1.375rem]">{tagBadges}</div>
        <div className="mt-auto flex items-center justify-between gap-2 border-t pt-3">
          {actionButtons}
        </div>
      </div>
    </article>
  );
}

/* ------------------------------ delete button ----------------------------- */

function DeleteButton({ designId, designTitle }: { designId: string; designTitle: string }) {
  const deleteDesign = useDesignStore((s) => s.deleteDesign);
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground hover:bg-red-50 hover:text-red-600"
              aria-label={`Delete ${designTitle}`}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Delete</TooltipContent>
      </Tooltip>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this design?</AlertDialogTitle>
          <AlertDialogDescription>
            &ldquo;{designTitle}&rdquo; will be permanently removed from your workspace. This
            action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-600 text-white hover:bg-red-700"
            onClick={() => {
              deleteDesign(designId);
              toast.success("Design deleted");
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
