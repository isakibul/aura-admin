"use client";

import { FormEvent, useEffect, useState } from "react";
import { UploadIcon } from "@/components/icons";
import {
  Modal,
  btnPrimaryCls,
  btnSecondaryCls,
  inputCls,
  selectCls,
} from "@/components/ui";
import type { Product, ProductStatus } from "@/lib/types";

type ProductFormModalProps = {
  open: boolean;
  product: Product | null;
  onClose: () => void;
  onUploadImage: (file: File) => Promise<string | null>;
  onSubmit: (payload: {
    sku?: string;
    name: string;
    price: number;
    imageUrl?: string | null;
    description?: string;
    status: ProductStatus;
  }) => Promise<boolean>;
};

export function ProductFormModal({
  open,
  product,
  onClose,
  onUploadImage,
  onSubmit,
}: ProductFormModalProps) {
  const isEdit = Boolean(product);
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProductStatus>("PUBLISHED");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (product) {
      setSku(product.sku);
      setName(product.name);
      setPrice(String(product.price));
      setImageUrl(product.imageUrl || "");
      setDescription(product.description || "");
      setStatus(product.status);
    } else {
      setSku("");
      setName("");
      setPrice("");
      setImageUrl("");
      setDescription("");
      setStatus("PUBLISHED");
    }
  }, [open, product]);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await onUploadImage(file);
      if (url) setImageUrl(url);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const ok = await onSubmit({
        ...(isEdit ? {} : { sku }),
        name,
        price: Number(price),
        imageUrl: imageUrl ? imageUrl : isEdit ? null : undefined,
        description: description || (isEdit ? "" : undefined),
        status,
      });
      if (ok) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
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
                placeholder="AURA-001"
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

        <div className="grid gap-4 sm:grid-cols-2">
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

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-text-muted">
              Product image
            </label>
            <label className={`${btnSecondaryCls} text-xs py-1 px-2.5`}>
              <UploadIcon className="h-3.5 w-3.5" />
              {uploading ? "Uploading..." : "Upload file"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={uploading}
                onChange={(e) => void handleFileChange(e.target.files?.[0])}
                className="hidden"
              />
            </label>
          </div>
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://... or /products/item.jpg"
            className={inputCls}
          />
          {imageUrl && (
            <div className="overflow-hidden rounded-xl border border-border bg-surface-muted h-36 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt="Preview"
                className="h-full w-full object-contain"
              />
            </div>
          )}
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
