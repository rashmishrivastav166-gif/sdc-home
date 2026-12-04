"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { getCategory } from "@/lib/categories";
import type { Design } from "@/lib/types";
import { cn } from "@/lib/utils";

interface DesignThumbnailProps {
  design: Design;
  className?: string;
  iconSize?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

/**
 * Thumbnail with a graceful, category-tinted placeholder fallback.
 * Handles missing thumbnails and broken image URLs.
 */
export function DesignThumbnail({
  design,
  className,
  iconSize = "md",
  showLabel = true,
}: DesignThumbnailProps) {
  const category = getCategory(design.categoryId);
  const Icon = category.icon;
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  const hasImage = design.thumbnail && design.thumbnail !== brokenSrc;
  const iconPx =
    iconSize === "sm" ? "size-6" : iconSize === "lg" ? "size-12" : "size-9";

  if (!hasImage) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 select-none",
          category.color.bg,
          category.color.text,
          className
        )}
        aria-label={`${category.title} placeholder`}
      >
        <Icon className={cn(iconPx, "opacity-80")} strokeWidth={1.6} />
        {showLabel && (
          <span className="text-[11px] font-medium tracking-wide opacity-80 px-2 text-center leading-tight">
            {category.shortTitle}
            {design.subcategory ? ` · ${design.subcategory}` : ""}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={design.thumbnail}
      alt={`Thumbnail for ${design.title}`}
      loading="lazy"
      onError={() => setBrokenSrc(design.thumbnail)}
      className={cn("object-cover", className)}
    />
  );
}

/** Small helper for showing a broken/empty image note inside forms. */
export function InlineImageFallback({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-amber-600">
      <ImageIcon className="size-3.5" />
      <span>{message}</span>
    </div>
  );
}
