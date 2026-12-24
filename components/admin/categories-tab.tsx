"use client";

import { FormEvent, useState } from "react";
import { FolderIcon, PlusIcon, TrashIcon } from "@/components/icons";
import {
  Badge,
  EmptyState,
  btnPrimaryCls,
  inputCls,
} from "@/components/ui";
import type { Category } from "@/lib/types";

type CategoriesTabProps = {
  categories: Category[];
  onCreate: (payload: { name: string; description?: string }) => Promise<boolean>;
  onDelete: (id: string) => Promise<void>;
};

export function CategoriesTab({
  categories,
  onCreate,
  onDelete,
}: CategoriesTabProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const ok = await onCreate({
        name: name.trim(),
        description: description.trim() || undefined,
      });
      if (ok) {
        setName("");
        setDescription("");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="glass-card rounded-2xl p-5 space-y-4 lg:col-span-4"
      >
        <h3 className="text-sm font-semibold text-text">New Category</h3>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-text-muted">
            Name
          </label>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Desk Architecture"
            className={inputCls}
          />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-text-muted">
            Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description..."
            className={inputCls}
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className={`${btnPrimaryCls} w-full`}
        >
          <PlusIcon className="h-4 w-4" />
          {saving ? "Adding..." : "Add category"}
        </button>
      </form>

      <div className="lg:col-span-8">
        {categories.length === 0 ? (
          <EmptyState
            icon={<FolderIcon className="h-5 w-5" />}
            title="No categories"
            description="Create categories to organize products and power storefront filters."
          />
        ) : (
          <div className="glass-card rounded-2xl overflow-hidden divide-y divide-border">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-surface-hover/50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-text">
                      {cat.name}
                    </span>
                    <Badge tone="neutral">{cat.slug}</Badge>
                    <Badge tone="accent">
                      {cat.productCount ?? 0} products
                    </Badge>
                  </div>
                  {cat.description && (
                    <p className="mt-1 text-xs text-text-muted truncate">
                      {cat.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`Delete ${cat.name}`}
                  onClick={() => void onDelete(cat.id)}
                  className="rounded-lg p-1.5 text-text-subtle hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
