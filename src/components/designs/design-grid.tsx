"use client";

import { LayoutGrid, List } from "lucide-react";
import { useDesignStore } from "@/lib/store";
import type { Design } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DesignCard } from "./design-card";
import { EmptyState } from "./empty-state";

interface DesignGridProps {
  designs: Design[];
  emptyState: {
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    title: string;
    message: string;
    supportingText?: string;
    actionLabel?: string;
    onAction?: () => void;
  };
  /** Hide the built-in toggle when the parent view already provides one. */
  showToggle?: boolean;
}

/** Renders designs in grid or list view, with the shared view-mode toggle. */
export function DesignGrid({ designs, emptyState, showToggle = true }: DesignGridProps) {
  const viewMode = useDesignStore((s) => s.viewMode);
  const setViewMode = useDesignStore((s) => s.setViewMode);

  return (
    <div className="space-y-4">
      {showToggle && designs.length > 0 && (
        <div className="flex justify-end">
          <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
        </div>
      )}

      {designs.length === 0 ? (
        <EmptyState
          icon={emptyState.icon}
          title={emptyState.title}
          message={emptyState.message}
          supportingText={emptyState.supportingText}
          actionLabel={emptyState.actionLabel}
          onAction={emptyState.onAction}
          tone="brand"
        />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {designs.map((design) => (
            <DesignCard key={design.id} design={design} viewMode="grid" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {designs.map((design) => (
            <DesignCard key={design.id} design={design} viewMode="list" />
          ))}
        </div>
      )}
    </div>
  );
}

export function ViewModeToggle({
  viewMode,
  onChange,
}: {
  viewMode: "grid" | "list";
  onChange: (mode: "grid" | "list") => void;
}) {
  return (
    <div className="flex items-center rounded-lg border bg-card p-0.5" role="group" aria-label="View mode">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "size-7 rounded-md",
              viewMode === "grid" ? "bg-accent text-accent-foreground" : "text-muted-foreground"
            )}
            onClick={() => onChange("grid")}
            aria-label="Grid view"
            aria-pressed={viewMode === "grid"}
          >
            <LayoutGrid className="size-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Grid view</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "size-7 rounded-md",
              viewMode === "list" ? "bg-accent text-accent-foreground" : "text-muted-foreground"
            )}
            onClick={() => onChange("list")}
            aria-label="List view"
            aria-pressed={viewMode === "list"}
          >
            <List className="size-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>List view</TooltipContent>
      </Tooltip>
    </div>
  );
}
