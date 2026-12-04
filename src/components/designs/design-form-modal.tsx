"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { CATEGORIES, getCategory } from "@/lib/categories";
import {
  fileToResizedDataUrl,
  isLikelyCanvaUrl,
  isValidHttpUrl,
  parseTagsInput,
} from "@/lib/design-utils";
import { useDesignStore, useUIStore } from "@/lib/store";
import { cn } from "@/lib/utils";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const CUSTOM = "__custom__";

interface Errors {
  title?: string;
  categoryId?: string;
  subcategory?: string;
  canvaUrl?: string;
  thumbnail?: string;
}

export function DesignFormModal() {
  const { open, editingId, presetCategoryId, presetSubcategory } = useUIStore(
    (s) => s.formModal
  );
  const closeFormModal = useUIStore((s) => s.closeFormModal);

  const designs = useDesignStore((s) => s.designs);
  const customSubcategories = useDesignStore((s) => s.customSubcategories);
  const customTags = useDesignStore((s) => s.customTags);
  const addDesign = useDesignStore((s) => s.addDesign);
  const updateDesign = useDesignStore((s) => s.updateDesign);
  const addCustomSubcategory = useDesignStore((s) => s.addCustomSubcategory);
  const addCustomTag = useDesignStore((s) => s.addCustomTag);

  const editing = useMemo(
    () => designs.find((d) => d.id === editingId) ?? null,
    [designs, editingId]
  );

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [customSubcategory, setCustomSubcategory] = useState("");
  const [canvaUrl, setCanvaUrl] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [thumbUrlDraft, setThumbUrlDraft] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [favorite, setFavorite] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset form state whenever the dialog opens for add or edit.
  useEffect(() => {
    if (!open) return;
    setErrors({});
    setTagInput("");
    setThumbUrlDraft("");
    setUploading(false);
    if (editing) {
      setTitle(editing.title);
      setCategoryId(editing.categoryId);
      const cat = getCategory(editing.categoryId);
      const standard = cat.subcategories.includes(editing.subcategory);
      const custom = (customSubcategories[editing.categoryId] ?? []).includes(
        editing.subcategory
      );
      if (editing.subcategory && !standard && !custom) {
        setSubcategory(CUSTOM);
        setCustomSubcategory(editing.subcategory);
      } else {
        setSubcategory(editing.subcategory);
        setCustomSubcategory("");
      }
      setCanvaUrl(editing.canvaUrl);
      setDescription(editing.description);
      setThumbnail(editing.thumbnail);
      setTags([...editing.tags]);
      setFavorite(editing.favorite);
    } else {
      setTitle("");
      setCategoryId(presetCategoryId ?? "");
      setSubcategory(presetSubcategory ?? "");
      setCustomSubcategory("");
      setCanvaUrl("");
      setDescription("");
      setThumbnail("");
      setTags([]);
      setFavorite(false);
    }
  }, [open, editingId]);

  const selectedCategory = categoryId ? getCategory(categoryId) : null;
  const subcategoryOptions = useMemo(() => {
    if (!categoryId) return [];
    const standard = getCategory(categoryId).subcategories;
    const custom = customSubcategories[categoryId] ?? [];
    return [...standard, ...custom];
  }, [categoryId, customSubcategories]);

  const validate = (): boolean => {
    const next: Errors = {};
    if (!title.trim()) next.title = "Design title is required.";
    else if (title.trim().length > 120) next.title = "Title must be 120 characters or fewer.";

    if (!categoryId) next.categoryId = "Please select a main category.";

    if (subcategory === CUSTOM && !customSubcategory.trim())
      next.subcategory = "Enter a name for the custom subcategory.";

    if (!canvaUrl.trim()) next.canvaUrl = "Canva design URL is required.";
    else if (!isValidHttpUrl(canvaUrl))
      next.canvaUrl = "Enter a valid URL starting with http:// or https://";

    if (thumbnail && thumbnail.startsWith("http") && !isValidHttpUrl(thumbnail))
      next.thumbnail = "Thumbnail URL must be a valid http(s) URL.";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await fileToResizedDataUrl(file);
      setThumbnail(dataUrl);
      setErrors((e) => ({ ...e, thumbnail: undefined }));
      toast.success("Thumbnail added and optimized for storage");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not process the image.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const commitTagInput = () => {
    const parsed = parseTagsInput(tagInput);
    if (parsed.length > 0) {
      setTags((prev) => Array.from(new Set([...prev, ...parsed])).slice(0, 10));
    }
    setTagInput("");
  };

  const handleSave = () => {
    if (!validate()) {
      toast.error("Please fix the highlighted fields before saving.");
      return;
    }
    const finalSubcategory =
      subcategory === CUSTOM ? customSubcategory.trim() : subcategory;

    if (subcategory === CUSTOM && finalSubcategory && categoryId) {
      addCustomSubcategory(categoryId, finalSubcategory);
    }
    tags.forEach((t) => addCustomTag(t));

    const payload = {
      title: title.trim(),
      categoryId,
      subcategory: finalSubcategory,
      canvaUrl: canvaUrl.trim(),
      description: description.trim(),
      thumbnail,
      tags,
      favorite,
    };

    if (editing) {
      updateDesign(editing.id, payload);
      toast.success("Design updated successfully");
    } else {
      const cat = getCategory(categoryId);
      addDesign(payload);
      toast.success(`Design added to ${cat.title}`);
    }
    closeFormModal();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && closeFormModal()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Design" : "Add New Design"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Update the details of your saved Canva design."
              : "Save an existing Canva design link into your workspace. The design itself stays in Canva."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="design-title">
              Design Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="design-title"
              placeholder="e.g. SDC Workshop Poster — Web Development"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={140}
              aria-invalid={!!errors.title}
            />
            {errors.title && <FieldError message={errors.title} />}
          </div>

          {/* Category + Subcategory */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>
                Main Category <span className="text-red-500">*</span>
              </Label>
              <Select
                value={categoryId}
                onValueChange={(v) => {
                  setCategoryId(v);
                  setSubcategory("");
                  setCustomSubcategory("");
                }}
              >
                <SelectTrigger aria-label="Main category" aria-invalid={!!errors.categoryId}>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.categoryId && <FieldError message={errors.categoryId} />}
            </div>

            <div className="space-y-1.5">
              <Label>Subcategory</Label>
              {selectedCategory ? (
                <Select
                  value={subcategory}
                  onValueChange={(v) => {
                    setSubcategory(v);
                    if (v !== CUSTOM) setCustomSubcategory("");
                  }}
                >
                  <SelectTrigger aria-label="Subcategory">
                    <SelectValue placeholder="Select a subcategory" />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {subcategoryOptions.map((sub) => (
                      <SelectItem key={sub} value={sub}>
                        {sub}
                      </SelectItem>
                    ))}
                    <SelectItem value={CUSTOM} className="text-brand">
                      <span className="flex items-center gap-1.5">
                        <Plus className="size-3.5" /> Custom subcategory…
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Select disabled value="">
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a category first" />
                  </SelectTrigger>
                </Select>
              )}
              {subcategory === CUSTOM && (
                <Input
                  placeholder="Enter custom subcategory name"
                  value={customSubcategory}
                  onChange={(e) => setCustomSubcategory(e.target.value)}
                  maxLength={80}
                  className="mt-1.5"
                  aria-invalid={!!errors.subcategory}
                />
              )}
              {errors.subcategory && <FieldError message={errors.subcategory} />}
            </div>
          </div>

          {/* Canva URL */}
          <div className="space-y-1.5">
            <Label htmlFor="canva-url">
              Canva Design URL <span className="text-red-500">*</span>
            </Label>
            <Input
              id="canva-url"
              type="url"
              inputMode="url"
              placeholder="https://www.canva.com/design/..."
              value={canvaUrl}
              onChange={(e) => setCanvaUrl(e.target.value)}
              aria-invalid={!!errors.canvaUrl}
            />
            {errors.canvaUrl && <FieldError message={errors.canvaUrl} />}
            {!errors.canvaUrl && canvaUrl.trim() && !isLikelyCanvaUrl(canvaUrl) && (
              <p className="text-xs text-amber-600">
                Tip: this doesn&apos;t look like a canva.com link — you can still save it.
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="design-description">Short Description</Label>
            <Textarea
              id="design-description"
              placeholder="What is this design for? (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={600}
            />
          </div>

          {/* Thumbnail */}
          <div className="space-y-1.5">
            <Label>Thumbnail Image</Label>
            <div className="flex flex-wrap items-start gap-3">
              {thumbnail ? (
                <div className="relative">
                  <img
                    src={thumbnail}
                    alt="Thumbnail preview"
                    className="h-20 w-36 rounded-lg border object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setThumbnail("")}
                    aria-label="Remove thumbnail"
                    className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-red-600 text-white shadow-sm transition hover:bg-red-700"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex h-20 w-36 flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-muted-foreground transition hover:border-brand hover:text-brand"
                >
                  {uploading ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    <>
                      <ImagePlus className="size-5" />
                      <span className="text-[11px]">Upload image</span>
                    </>
                  )}
                </button>
              )}
              <div className="min-w-[12rem] flex-1 space-y-1.5">
                <Input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                />
                <Input
                  type="url"
                  placeholder="…or paste an image URL"
                  value={thumbUrlDraft}
                  onChange={(e) => setThumbUrlDraft(e.target.value)}
                  onBlur={() => {
                    if (!thumbUrlDraft.trim()) return;
                    if (isValidHttpUrl(thumbUrlDraft)) {
                      setThumbnail(thumbUrlDraft.trim());
                      setErrors((er) => ({ ...er, thumbnail: undefined }));
                    } else {
                      setErrors((er) => ({
                        ...er,
                        thumbnail: "Thumbnail URL must be a valid http(s) URL.",
                      }));
                    }
                  }}
                  aria-invalid={!!errors.thumbnail}
                />
                <p className="text-[11px] text-muted-foreground">
                  Uploads are resized and stored locally in your browser. Optional.
                </p>
                {errors.thumbnail && <FieldError message={errors.thumbnail} />}
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <Label htmlFor="design-tags">Tags</Label>
            <Input
              id="design-tags"
              placeholder="Type a tag and press Enter (e.g. poster, workshop)"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  commitTagInput();
                }
              }}
              onBlur={commitTagInput}
            />
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="gap-1 rounded-full pr-1.5 font-normal"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                      aria-label={`Remove tag ${tag}`}
                      className="rounded-full p-0.5 hover:bg-slate-200"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
            {customTags.length > 0 && tags.length === 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] text-muted-foreground">Suggestions:</span>
                {customTags.slice(0, 8).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTags((prev) => Array.from(new Set([...prev, t])).slice(0, 10))}
                    className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground transition hover:border-brand hover:text-brand"
                  >
                    + {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Favorite + date */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/50 px-4 py-3">
            <div className="flex items-center gap-3">
              <Switch checked={favorite} onCheckedChange={setFavorite} id="favorite-toggle" />
              <Label htmlFor="favorite-toggle" className="cursor-pointer text-sm font-normal">
                Mark as favorite
              </Label>
            </div>
            <p className="text-xs text-muted-foreground">
              {editing ? (
                <>
                  Date added:{" "}
                  {new Date(editing.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </>
              ) : (
                "Date added is set automatically."
              )}
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" onClick={closeFormModal}>
            Cancel
          </Button>
          <Button onClick={handleSave} className={cn("min-w-28")}>
            {editing ? "Save Changes" : "Save Design"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FieldError({ message }: { message: string }) {
  return (
    <p role="alert" className="text-xs font-medium text-red-600">
      {message}
    </p>
  );
}
