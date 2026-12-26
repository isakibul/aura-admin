"use client";

import { FormEvent, useEffect, useState } from "react";
import { UploadIcon, XIcon } from "@/components/icons";
import {
  Modal,
  btnPrimaryCls,
  btnSecondaryCls,
  inputCls,
  selectCls,
} from "@/components/ui";
import type { Category, Product, ProductStatus } from "@/lib/types";

const IMAGE_SLOTS = ["Cover", "Angle 2", "Angle 3"] as const;

type ProductFormModalProps = {
  open: boolean;
  product: Product | null;
  defaultCategoryId?: string | null;
  categories: Category[];
  onClose: () => void;
  onUploadImage: (file: File) => Promise<string | null>;
  onSubmit: (payload: {
    sku?: string;
    slug?: string | null;
    name: string;
    brand?: string | null;
    categoryId?: string | null;
    price: number;
    compareAtPrice?: number | null;
    imageUrl?: string | null;
    images?: string[];
    description?: string;
    status: ProductStatus;
  }) => Promise<boolean>;
};

export function ProductFormModal({
  open,
  product,
  defaultCategoryId,
  categories,
  onClose,
  onUploadImage,
  onSubmit,
}: ProductFormModalProps) {
  const isEdit = Boolean(product);
  const [sku, setSku] = useState("");
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [images, setImages] = useState<string[]>(["", "", ""]);
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProductStatus>("PUBLISHED");
  const [uploadingSlot, setUploadingSlot] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (product) {
      setSku(product.sku);
      setSlug(product.slug || "");
      setName(product.name);
      setBrand(product.brand || "");
      setCategoryId(product.categoryId || "");
      setPrice(String(product.price));
      setCompareAtPrice(
        product.compareAtPrice ? String(product.compareAtPrice) : "",
      );
      const existing =
        product.images && product.images.length > 0
          ? product.images
          : product.imageUrl
            ? [product.imageUrl]
            : [];
      setImages(IMAGE_SLOTS.map((_, idx) => existing[idx] || ""));
      setDescription(product.description || "");
      setStatus(product.status);
    } else {
      setSku("");
      setSlug("");
      setName("");
      setBrand("Velocity Studio");
      setCategoryId(defaultCategoryId || "");
      setPrice("");
      setCompareAtPrice("");
      setImages(["", "", ""]);
      setDescription("");
      setStatus("PUBLISHED");
    }
  }, [open, product, defaultCategoryId]);

  const updateSlot = (idx: number, value: string) => {
    setImages((prev) => prev.map((item, i) => (i === idx ? value : item)));
  };

  const makeCover = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const next = [...prev];
      const [picked] = next.splice(idx, 1);
      next.unshift(picked);
      return next;
    });
  };

  const handleFileChange = async (idx: number, file: File | undefined) => {
    if (!file) return;
    setUploadingSlot(idx);
    try {
      const url = await onUploadImage(file);
      if (url) updateSlot(idx, url);
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const cleanedImages = images.map((url) => url.trim()).filter(Boolean);
    try {
      const ok = await onSubmit({
        ...(isEdit ? {} : { sku }),
        slug: slug.trim() || (isEdit ? null : undefined),
        name,
        brand: brand.trim() || (isEdit ? null : undefined),
        categoryId: categoryId || (isEdit ? null : undefined),
        price: Number(price),
        compareAtPrice: compareAtPrice
          ? Number(compareAtPrice)
          : isEdit
            ? null
            : undefined,
        imageUrl: cleanedImages[0] ?? (isEdit ? null : undefined),
        images: cleanedImages,
        description: description || (isEdit ? "" : undefined),
        status,
      });
      if (ok) onClose();
    } finally {
      setSaving(false);
    }
  };

  const uploading = uploadingSlot !== null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidth="max-w-xl"
      title={isEdit ? "Edit product" : "New product"}
      subtitle={isEdit ? `SKU: ${product?.sku}` : "Add a new item to the catalog"}
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {!isEdit && (
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                SKU
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={10}
                value={sku}
                onChange={(e) => setSku(e.target.value.toUpperCase())}
                placeholder="VELO-001"
                className={`${inputCls} font-mono uppercase`}
              />
            </div>
          )}
          <div className={`space-y-1 ${isEdit ? "sm:col-span-2" : ""}`}>
            <label className="block text-xs font-medium text-text-muted">
              Product name
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mechanical Keyboard"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Price (USD)
            </label>
            <input
              type="number"
              required
              min={0}
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="99.00"
              className={`${inputCls} font-mono`}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Compare-at price
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
              placeholder="Optional"
              className={`${inputCls} font-mono`}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProductStatus)}
              className={`${selectCls} w-full`}
            >
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="UNLISTED">Unlisted</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={`${selectCls} w-full`}
            >
              <option value="">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Brand
            </label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Velocity Studio"
              className={inputCls}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              URL Slug
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="auto-from-name"
              className={`${inputCls} font-mono text-xs`}
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-text-muted">
              Product images (3 angles)
            </label>
            <span className="font-mono text-[11px] text-text-subtle">
              {images.filter((u) => u.trim()).length}/3 added
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {IMAGE_SLOTS.map((label, idx) => {
              const url = images[idx];
              const isUploading = uploadingSlot === idx;
              return (
                <div
                  key={label}
                  className="rounded-xl border border-border bg-surface/60 p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-text-muted">
                      {label}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {idx > 0 && url.trim() && (
                        <button
                          type="button"
                          onClick={() => makeCover(idx)}
                          className="text-[11px] text-accent-text hover:underline cursor-pointer"
                        >
                          Set cover
                        </button>
                      )}
                      <label className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium capitalize text-text hover:bg-accent hover:text-accent-fg hover:border-accent transition-colors cursor-pointer">
                        <UploadIcon className="h-3 w-3" />
                        {isUploading ? "..." : "Upload"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          disabled={uploading}
                          onChange={(e) =>
                            void handleFileChange(idx, e.target.files?.[0])
                          }
                          className="hidden"
                        />
                      </label>
                      {url.trim() && (
                        <button
                          type="button"
                          aria-label={`Clear ${label}`}
                          onClick={() => updateSlot(idx, "")}
                          className="rounded p-0.5 text-text-subtle hover:bg-surface-hover hover:text-text cursor-pointer"
                        >
                          <XIcon className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="relative h-24 overflow-hidden rounded-lg border border-border bg-surface-muted flex items-center justify-center">
                    {url.trim() ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={url}
                        alt={label}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-[11px] text-text-subtle">
                        No image
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => updateSlot(idx, e.target.value)}
                    placeholder={
                      idx === 0
                        ? "/products/item.jpg"
                        : `/products/item-${idx + 1}.jpg`
                    }
                    className={`${inputCls} text-xs py-1`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-text-muted">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description of the product..."
            className={inputCls}
          />
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
          <button
            type="button"
            onClick={onClose}
            className={btnSecondaryCls}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className={btnPrimaryCls}
          >
            {saving
              ? isEdit
                ? "Saving..."
                : "Creating..."
              : isEdit
                ? "Save changes"
                : "Create product"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
