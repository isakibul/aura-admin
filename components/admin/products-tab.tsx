"use client";

import { useMemo, useState } from "react";
import {
  HistoryIcon,
  PackageIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "@/components/icons";
import {
  Badge,
  EmptyState,
  btnPrimaryCls,
  btnSecondaryCls,
  inputCls,
  selectCls,
  statusTone,
} from "@/components/ui";
import type { Category, Product, ProductStatus } from "@/lib/types";

type StockFilter = "ALL" | "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

type ProductsTabProps = {
  products: Product[];
  categories: Category[];
  stockMap: Record<string, number>;
  onOpenCreate: () => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onChangeCategory: (
    productId: string,
    categoryId: string | null,
  ) => Promise<void>;
  onInitInventory: (product: Product) => void;
  onAdjustStock: (inventoryId: string, action: "In" | "Out", qty: number) => void;
  onInspectInventory: (inventoryId: string) => void;
};

export function ProductsTab({
  products,
  categories,
  stockMap,
  onOpenCreate,
  onEdit,
  onDelete,
  onChangeCategory,
  onInitInventory,
  onAdjustStock,
  onInspectInventory,
}: ProductsTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ProductStatus>("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState<StockFilter>("ALL");
  const [stockQty, setStockQty] = useState<Record<string, string>>({});
  const [updatingCatId, setUpdatingCatId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (categoryFilter === "UNCATEGORIZED") {
        if (p.categoryId) return false;
      } else if (categoryFilter !== "ALL" && p.categoryId !== categoryFilter) {
        return false;
      }
      if (stockFilter !== "ALL") {
        const qty = p.inventoryId ? (stockMap[p.inventoryId] ?? 0) : 0;
        if (stockFilter === "IN_STOCK" && qty <= 0) return false;
        if (stockFilter === "LOW_STOCK" && (qty <= 0 || qty > 5)) return false;
        if (stockFilter === "OUT_OF_STOCK" && qty > 0) return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.brand?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [products, search, statusFilter, categoryFilter, stockFilter, stockMap]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-1 top-1/2 -translate-y-1/2 h-4 w-4 text-text-subtle" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, brand, or SKU..."
            className={`${inputCls} pl-7`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={selectCls}
          >
            <option value="ALL">All categories</option>
            <option value="UNCATEGORIZED">Uncategorized</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as StockFilter)}
            className={selectCls}
          >
            <option value="ALL">All stock</option>
            <option value="IN_STOCK">In stock</option>
            <option value="LOW_STOCK">Low stock (≤ 5)</option>
            <option value="OUT_OF_STOCK">Out of stock</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | ProductStatus)
            }
            className={selectCls}
          >
            <option value="ALL">All statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="UNLISTED">Unlisted</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<PackageIcon className="h-5 w-5" />}
          title="No products found"
          description={
            products.length === 0
              ? "Add your first product to start building the Aura Shop catalog."
              : "Try adjusting your search or status filter."
          }
          action={
            products.length === 0 ? (
              <button
                type="button"
                onClick={onOpenCreate}
                className={btnPrimaryCls}
              >
                <PlusIcon className="h-4 w-4" />
                New product
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="rounded-2xl border border-border bg-surface-solid shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-text-muted">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3">Inventory</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((product) => {
                  const invId = product.inventoryId;
                  const qty = invId ? stockMap[invId] : undefined;
                  const rawInput = invId ? stockQty[invId] ?? "" : "";

                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-surface-hover/50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          {product.imageUrl || product.images?.[0] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={product.imageUrl || product.images?.[0]}
                              alt={product.name}
                              className="h-10 w-10 shrink-0 rounded-lg border border-border object-cover bg-surface-muted"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-muted text-text-subtle">
                              <PackageIcon className="h-4 w-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-medium text-text truncate max-w-[240px]">
                              {product.name}
                            </div>
                            <div className="font-mono text-xs text-text-subtle">
                              {product.sku}
                              {product.category?.name && (
                                <span className="ml-2 font-sans text-accent-text">
                                  · {product.category.name}
                                </span>
                              )}
                              {(product.images?.length ?? 0) > 0 && (
                                <span className="ml-2 text-text-muted">
                                  · {product.images!.length}/3 imgs
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <select
                          aria-label={`Category for ${product.name}`}
                          disabled={updatingCatId === product.id}
                          value={product.categoryId || ""}
                          onChange={async (e) => {
                            const nextId = e.target.value || null;
                            setUpdatingCatId(product.id);
                            try {
                              await onChangeCategory(product.id, nextId);
                            } finally {
                              setUpdatingCatId(null);
                            }
                          }}
                          className={`${selectCls} py-1 text-xs max-w-[165px]`}
                        >
                          <option value="">Uncategorized</option>
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        <Badge tone={statusTone(product.status)}>
                          {product.status}
                        </Badge>
                      </td>

                      <td className="px-4 py-3 text-right font-mono font-medium text-text tabular-nums">
                        <div>${Number(product.price).toFixed(2)}</div>
                        {product.compareAtPrice &&
                          Number(product.compareAtPrice) >
                            Number(product.price) && (
                            <div className="text-[11px] text-text-subtle line-through">
                              ${Number(product.compareAtPrice).toFixed(2)}
                            </div>
                          )}
                      </td>

                      <td className="px-4 py-3">
                        {!invId ? (
                          <button
                            type="button"
                            onClick={() => onInitInventory(product)}
                            className={`${btnSecondaryCls} text-xs py-1 px-2.5`}
                          >
                            Initialize
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`font-mono text-xs font-semibold tabular-nums w-9 ${
                                qty === 0
                                  ? "text-rose-600 dark:text-rose-400"
                                  : qty !== undefined && qty <= 5
                                    ? "text-amber-600 dark:text-amber-400"
                                    : "text-text"
                              }`}
                            >
                              {qty ?? "—"}
                            </span>
                            <input
                              type="number"
                              min={1}
                              value={rawInput}
                              onChange={(e) =>
                                setStockQty((prev) => ({
                                  ...prev,
                                  [invId]: e.target.value,
                                }))
                              }
                              placeholder="10"
                              className="w-16 rounded-none border-0 border-b border-border-strong bg-transparent px-1 py-1 text-xs font-mono text-text focus:border-brand focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const n = Number(rawInput || "10");
                                onAdjustStock(invId, "In", n);
                                setStockQty((prev) => ({ ...prev, [invId]: "" }));
                              }}
                              title="Add stock"
                              className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20 cursor-pointer"
                            >
                              +In
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const n = Number(rawInput || "10");
                                onAdjustStock(invId, "Out", n);
                                setStockQty((prev) => ({ ...prev, [invId]: "" }));
                              }}
                              title="Remove stock"
                              className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20 cursor-pointer"
                            >
                              -Out
                            </button>
                            <button
                              type="button"
                              onClick={() => onInspectInventory(invId)}
                              title="Stock history"
                              aria-label="Stock history"
                              className="rounded-md p-1.5 text-text-muted hover:bg-surface-hover hover:text-text cursor-pointer"
                            >
                              <HistoryIcon className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit(product)}
                            title="Edit product"
                            aria-label="Edit product"
                            className="rounded-lg p-1.5 text-text-muted hover:bg-surface-hover hover:text-text transition-colors cursor-pointer"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(product)}
                            title="Delete product"
                            aria-label="Delete product"
                            className="rounded-lg p-1.5 text-text-muted hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
