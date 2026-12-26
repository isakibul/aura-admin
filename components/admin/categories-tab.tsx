"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  ChevronDownIcon,
  FolderIcon,
  PackageIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "@/components/icons";
import {
  Badge,
  EmptyState,
  Modal,
  btnPrimaryCls,
  btnSecondaryCls,
  inputCls,
  selectCls,
  statusTone,
} from "@/components/ui";
import type { Category, Product } from "@/lib/types";

type CategoryPayload = {
  name: string;
  slug?: string;
  description?: string | null;
};

type CategoriesTabProps = {
  categories: Category[];
  products: Product[];
  onCreate: (payload: CategoryPayload) => Promise<Category | null>;
  onUpdate: (id: string, payload: CategoryPayload) => Promise<boolean>;
  onDelete: (id: string, reassignToId?: string) => Promise<boolean>;
  onAddProductInCategory: (categoryId: string) => void;
  onEditProduct: (product: Product) => void;
  onChangeProductCategory: (
    productId: string,
    categoryId: string | null,
  ) => Promise<void>;
};

export function CategoriesTab({
  categories,
  products,
  onCreate,
  onUpdate,
  onDelete,
  onAddProductInCategory,
  onEditProduct,
  onChangeProductCategory,
}: CategoriesTabProps) {
  // Create form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  // List filter & expand state
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [assignPick, setAssignPick] = useState<Record<string, string>>({});
  const [movingProductId, setMovingProductId] = useState<string | null>(null);

  // Edit modal state
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete modal state
  const [deletingCat, setDeletingCat] = useState<Category | null>(null);
  const [reassignToId, setReassignToId] = useState("");
  const [deleting, setDeleting] = useState(false);

  const productsByCategory = useMemo(() => {
    const map = new Map<string, Product[]>();
    for (const cat of categories) {
      map.set(cat.id, []);
    }
    const uncategorized: Product[] = [];
    for (const p of products) {
      if (p.categoryId && map.has(p.categoryId)) {
        map.get(p.categoryId)!.push(p);
      } else {
        uncategorized.push(p);
      }
    }
    return { map, uncategorized };
  }, [categories, products]);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.slug.toLowerCase().includes(q) ||
        (cat.description?.toLowerCase().includes(q) ?? false),
    );
  }, [categories, search]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const created = await onCreate({
        name: name.trim(),
        slug: slug.trim() || undefined,
        description: description.trim() || undefined,
      });
      if (created) {
        setName("");
        setSlug("");
        setDescription("");
        setExpandedId(created.id);
      }
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (cat: Category) => {
    setEditingCat(cat);
    setEditName(cat.name);
    setEditSlug(cat.slug);
    setEditDescription(cat.description || "");
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCat || !editName.trim()) return;
    setSavingEdit(true);
    try {
      const ok = await onUpdate(editingCat.id, {
        name: editName.trim(),
        slug: editSlug.trim() || undefined,
        description: editDescription.trim() || null,
      });
      if (ok) {
        setEditingCat(null);
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const openDeleteModal = (cat: Category) => {
    setDeletingCat(cat);
    setReassignToId("");
  };

  const handleConfirmDelete = async () => {
    if (!deletingCat) return;
    setDeleting(true);
    try {
      const ok = await onDelete(
        deletingCat.id,
        reassignToId ? reassignToId : undefined,
      );
      if (ok) {
        if (expandedId === deletingCat.id) setExpandedId(null);
        setDeletingCat(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleMoveProduct = async (
    productId: string,
    nextCategoryId: string | null,
  ) => {
    setMovingProductId(productId);
    try {
      await onChangeProductCategory(productId, nextCategoryId);
    } finally {
      setMovingProductId(null);
    }
  };

  const handleAssignExisting = async (categoryId: string) => {
    const productId = assignPick[categoryId];
    if (!productId) return;
    await handleMoveProduct(productId, categoryId);
    setAssignPick((prev) => ({ ...prev, [categoryId]: "" }));
  };

  const deletingProductsCount = deletingCat
    ? (productsByCategory.map.get(deletingCat.id)?.length ??
      deletingCat.productCount ??
      0)
    : 0;
  const otherCategoriesForDelete = deletingCat
    ? categories.filter((c) => c.id !== deletingCat.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Create Category Form */}
        <form
          onSubmit={(e) => void handleCreate(e)}
          className="glass-card rounded-2xl p-5 space-y-4 lg:col-span-4"
        >
          <div>
            <h3 className="text-sm font-semibold text-text">New Category</h3>
            <p className="mt-0.5 text-xs text-text-muted">
              Create a category, then add or assign products directly to it.
            </p>
          </div>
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
              URL Slug (Optional)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="auto-generated-from-name"
              className={`${inputCls} font-mono text-xs`}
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
            {saving ? "Adding..." : "Add Category"}
          </button>
        </form>

        {/* Categories List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <SearchIcon className="pointer-events-none absolute left-1 top-1/2 -translate-y-1/2 h-4 w-4 text-text-subtle" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories..."
                className={`${inputCls} pl-7`}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge tone="neutral">{categories.length} categories</Badge>
              <Badge tone="accent">
                {products.length - productsByCategory.uncategorized.length}{" "}
                categorized
              </Badge>
              {productsByCategory.uncategorized.length > 0 && (
                <Badge tone="warning">
                  {productsByCategory.uncategorized.length} uncategorized
                </Badge>
              )}
            </div>
          </div>

          {filteredCategories.length === 0 ? (
            <EmptyState
              icon={<FolderIcon className="h-5 w-5" />}
              title={
                categories.length === 0
                  ? "No categories yet"
                  : "No matching categories"
              }
              description={
                categories.length === 0
                  ? "Create categories to organize products and power storefront filters."
                  : "Try a different search keyword."
              }
            />
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden divide-y divide-border">
              {filteredCategories.map((cat) => {
                const catProducts = productsByCategory.map.get(cat.id) ?? [];
                const isExpanded = expandedId === cat.id;
                const assignableProducts = products.filter(
                  (p) => p.categoryId !== cat.id,
                );

                return (
                  <div key={cat.id} className="transition-colors">
                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-surface-hover/50">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : cat.id)
                        }
                        className="flex flex-1 min-w-[200px] items-start gap-2.5 text-left cursor-pointer"
                      >
                        <ChevronDownIcon
                          className={`mt-0.5 h-4 w-4 shrink-0 text-text-subtle transition-transform ${
                            isExpanded ? "rotate-180 text-accent-text" : ""
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-text">
                              {cat.name}
                            </span>
                            <Badge tone="neutral">{cat.slug}</Badge>
                            <Badge tone="accent">
                              {catProducts.length} products
                            </Badge>
                          </div>
                          {cat.description && (
                            <p className="mt-1 text-xs text-text-muted line-clamp-2">
                              {cat.description}
                            </p>
                          )}
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onAddProductInCategory(cat.id)}
                          className={`${btnSecondaryCls} text-xs py-1 px-2.5`}
                        >
                          <PlusIcon className="h-3.5 w-3.5" />
                          Add Product
                        </button>
                        <button
                          type="button"
                          aria-label={`Edit ${cat.name}`}
                          onClick={() => openEditModal(cat)}
                          className="rounded-lg p-1.5 text-text-subtle hover:bg-surface-hover hover:text-text transition-colors cursor-pointer"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${cat.name}`}
                          onClick={() => openDeleteModal(cat)}
                          className="rounded-lg p-1.5 text-text-subtle hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-border bg-surface-muted/40 px-5 py-4 space-y-3">
                        {catProducts.length === 0 ? (
                          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-surface/60 px-4 py-3 text-xs text-text-muted">
                            <span>No products in this category yet.</span>
                            <button
                              type="button"
                              onClick={() => onAddProductInCategory(cat.id)}
                              className={`${btnPrimaryCls} text-xs py-1.5 px-3`}
                            >
                              <PlusIcon className="h-3.5 w-3.5" />
                              Create First Product
                            </button>
                          </div>
                        ) : (
                          <div className="divide-y divide-border rounded-xl border border-border bg-surface-solid overflow-hidden">
                            {catProducts.map((p) => (
                              <div
                                key={p.id}
                                className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                              >
                                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                  {p.imageUrl || p.images?.[0] ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={p.imageUrl || p.images?.[0]}
                                      alt={p.name}
                                      className="h-8 w-8 shrink-0 rounded-md border border-border object-cover bg-surface-muted"
                                    />
                                  ) : (
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface-muted text-text-subtle">
                                      <PackageIcon className="h-3.5 w-3.5" />
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <div className="font-medium text-text truncate">
                                      {p.name}
                                    </div>
                                    <div className="flex items-center gap-2 text-[11px] text-text-subtle font-mono">
                                      <span>{p.sku}</span>
                                      <span>${Number(p.price).toFixed(2)}</span>
                                      <Badge tone={statusTone(p.status)}>
                                        {p.status}
                                      </Badge>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <select
                                    aria-label={`Change category for ${p.name}`}
                                    disabled={movingProductId === p.id}
                                    value={p.categoryId || ""}
                                    onChange={(e) =>
                                      void handleMoveProduct(
                                        p.id,
                                        e.target.value || null,
                                      )
                                    }
                                    className={`${selectCls} py-1 text-xs max-w-[170px]`}
                                  >
                                    <option value="">Uncategorized</option>
                                    {categories.map((c) => (
                                      <option key={c.id} value={c.id}>
                                        {c.name}
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    aria-label={`Edit ${p.name}`}
                                    onClick={() => onEditProduct(p)}
                                    className="rounded-lg p-1.5 text-text-subtle hover:bg-surface-hover hover:text-text transition-colors cursor-pointer"
                                  >
                                    <PencilIcon className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {assignableProducts.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <select
                              value={assignPick[cat.id] || ""}
                              onChange={(e) =>
                                setAssignPick((prev) => ({
                                  ...prev,
                                  [cat.id]: e.target.value,
                                }))
                              }
                              className={`${selectCls} flex-1 min-w-[200px] text-xs py-1.5`}
                            >
                              <option value="">
                                Assign an existing product to {cat.name}...
                              </option>
                              {assignableProducts.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} ({p.sku})
                                  {p.category?.name
                                    ? ` — currently in ${p.category.name}`
                                    : " — Uncategorized"}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={
                                !assignPick[cat.id] ||
                                movingProductId === assignPick[cat.id]
                              }
                              onClick={() => void handleAssignExisting(cat.id)}
                              className={`${btnSecondaryCls} text-xs py-1.5 px-3`}
                            >
                              Assign Product
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Uncategorized Products Quick Assignment */}
          {productsByCategory.uncategorized.length > 0 && (
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-border bg-amber-500/5 px-5 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    Uncategorized Products
                  </span>
                  <Badge tone="warning">
                    {productsByCategory.uncategorized.length}
                  </Badge>
                </div>
                <span className="text-xs text-text-muted">
                  Assign a category below
                </span>
              </div>
              <div className="divide-y divide-border">
                {productsByCategory.uncategorized.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-text truncate">
                        {p.name}
                      </div>
                      <div className="font-mono text-[11px] text-text-subtle">
                        {p.sku} · ${Number(p.price).toFixed(2)}
                      </div>
                    </div>
                    <select
                      aria-label={`Assign category for ${p.name}`}
                      disabled={movingProductId === p.id}
                      value=""
                      onChange={(e) => {
                        if (e.target.value) {
                          void handleMoveProduct(p.id, e.target.value);
                        }
                      }}
                      className={`${selectCls} py-1 text-xs`}
                    >
                      <option value="">Select category...</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Category Modal */}
      <Modal
        open={Boolean(editingCat)}
        onClose={() => setEditingCat(null)}
        title="Edit Category"
        subtitle={editingCat ? `Slug: ${editingCat.slug}` : undefined}
        maxWidth="max-w-md"
      >
        <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              URL Slug
            </label>
            <input
              type="text"
              value={editSlug}
              onChange={(e) => setEditSlug(e.target.value)}
              placeholder="auto-from-name"
              className={`${inputCls} font-mono text-xs`}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Description
            </label>
            <textarea
              rows={3}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Short description..."
              className={inputCls}
            />
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => setEditingCat(null)}
              className={btnSecondaryCls}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingEdit}
              className={btnPrimaryCls}
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Category Modal */}
      <Modal
        open={Boolean(deletingCat)}
        onClose={() => setDeletingCat(null)}
        title="Delete Category"
        subtitle={deletingCat ? deletingCat.name : undefined}
        maxWidth="max-w-md"
      >
        {deletingCat && (
          <div className="space-y-4">
            <p className="text-sm text-text-muted">
              Are you sure you want to delete{" "}
              <strong className="text-text">{deletingCat.name}</strong>?
              {deletingProductsCount > 0 ? (
                <>
                  {" "}
                  This category currently has{" "}
                  <strong className="text-text">
                    {deletingProductsCount} product
                    {deletingProductsCount === 1 ? "" : "s"}
                  </strong>
                  . Products will not be deleted.
                </>
              ) : (
                " It currently has no products."
              )}
            </p>

            {deletingProductsCount > 0 &&
              otherCategoriesForDelete.length > 0 && (
                <div className="space-y-1.5 rounded-xl border border-border bg-surface-muted/50 p-3">
                  <label className="block text-xs font-medium text-text">
                    What should happen to its {deletingProductsCount} product
                    {deletingProductsCount === 1 ? "" : "s"}?
                  </label>
                  <select
                    value={reassignToId}
                    onChange={(e) => setReassignToId(e.target.value)}
                    className={`${selectCls} w-full text-xs`}
                  >
                    <option value="">Leave as Uncategorized</option>
                    {otherCategoriesForDelete.map((c) => (
                      <option key={c.id} value={c.id}>
                        Move all to {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

            <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
              <button
                type="button"
                onClick={() => setDeletingCat(null)}
                className={btnSecondaryCls}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-medium capitalize text-white hover:bg-rose-700 active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer shadow-sm"
              >
                {deleting ? "Deleting..." : "Delete Category"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
