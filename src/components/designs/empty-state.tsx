"use client";

import type { LucideIcon } from "lucide-react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  supportingText?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: "neutral" | "brand";
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  message,
  supportingText,
  actionLabel,
  onAction,
  tone = "neutral",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-14 text-center",
        className
      )}
    >
      <div
        className={cn(
          "mb-4 flex size-14 items-center justify-center rounded-2xl",
          tone === "brand" ? "bg-brand-soft text-brand" : "bg-muted text-muted-foreground"
        )}
      >
        <Icon className="size-7" strokeWidth={1.6} />
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{message}</p>
      {supportingText && (
        <p className="mt-0.5 max-w-sm text-xs text-muted-foreground/80">{supportingText}</p>
      )}
      {actionLabel && onAction && (
        <Button className="mt-5 gap-2" onClick={onAction}>
          <Plus className="size-4" />
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
