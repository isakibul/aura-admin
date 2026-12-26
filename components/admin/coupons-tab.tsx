"use client";

import { FormEvent, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PencilIcon, PlusIcon, SearchIcon, TagIcon, TrashIcon } from "@/components/icons";
import {
  Badge,
  EmptyState,
  Modal,
  btnPrimaryCls,
  btnSecondaryCls,
  inputCls,
  selectCls,
} from "@/components/ui";
import type { CouponRecord, CouponType } from "@/lib/types";

export type CouponFormPayload = {
  code: string;
  description?: string | null;
  discountType: CouponType;
  discountValue: number;
  minOrderAmount?: number;
  maxDiscount?: number | null;
  usageLimit?: number | null;
  active?: boolean;
  expiresAt?: string | null;
};

type StatusFilter = "ALL" | "ACTIVE" | "PAUSED" | "EXPIRED" | "LIMIT_REACHED";

type CouponsTabProps = {
  coupons: CouponRecord[];
  onCreate: (payload: CouponFormPayload) => Promise<boolean>;
  onUpdate: (id: string, payload: CouponFormPayload) => Promise<boolean>;
  onToggleActive: (coupon: CouponRecord) => Promise<void>;
  onDelete: (id: string) => Promise<boolean>;
};

function toDateTimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getCouponState(c: CouponRecord) {
  const isExpired = Boolean(c.expiresAt && new Date(c.expiresAt) < new Date());
  const isLimitReached =
    c.usageLimit !== null && c.usageLimit !== undefined && c.usedCount >= c.usageLimit;

  if (!c.active) return { key: "PAUSED" as const, label: "Paused", tone: "neutral" as const };
  if (isExpired) return { key: "EXPIRED" as const, label: "Expired", tone: "danger" as const };
  if (isLimitReached) {
    return { key: "LIMIT_REACHED" as const, label: "Limit Reached", tone: "warning" as const };
  }
  return { key: "ACTIVE" as const, label: "Active", tone: "success" as const };
}

export function CouponsTab({
  coupons,
  onCreate,
  onUpdate,
  onToggleActive,
  onDelete,
}: CouponsTabProps) {
  // Create form state
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<CouponType>("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);

  // List filter state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  // Edit modal state
  const [editingCoupon, setEditingCoupon] = useState<CouponRecord | null>(null);
  const [editCode, setEditCode] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editType, setEditType] = useState<CouponType>("PERCENTAGE");
  const [editValue, setEditValue] = useState("");
  const [editMinOrder, setEditMinOrder] = useState("0");
  const [editMaxDiscount, setEditMaxDiscount] = useState("");
  const [editUsageLimit, setEditUsageLimit] = useState("");
  const [editExpiresAt, setEditExpiresAt] = useState("");
  const [editActive, setEditActive] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation state
  const [deletingCoupon, setDeletingCoupon] = useState<CouponRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const stats = useMemo(() => {
    let activeCount = 0;
    let totalRedemptions = 0;
    for (const c of coupons) {
      if (getCouponState(c).key === "ACTIVE") activeCount += 1;
      totalRedemptions += c.usedCount;
    }
    return { activeCount, totalRedemptions };
  }, [coupons]);

  const filteredCoupons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return coupons.filter((c) => {
      if (statusFilter !== "ALL" && getCouponState(c).key !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        (c.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [coupons, search, statusFilter]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSaving(true);
    try {
      const ok = await onCreate({
        code: code.trim().toUpperCase(),
        description: description.trim() || null,
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount || 0),
        maxDiscount: maxDiscount ? Number(maxDiscount) : null,
        usageLimit: usageLimit ? Number(usageLimit) : null,
        active,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      });
      if (ok) {
        setCode("");
        setDescription("");
        setDiscountType("PERCENTAGE");
        setDiscountValue("10");
        setMinOrderAmount("0");
        setMaxDiscount("");
        setUsageLimit("");
        setExpiresAt("");
        setActive(true);
      }
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (c: CouponRecord) => {
    setEditingCoupon(c);
    setEditCode(c.code);
    setEditDescription(c.description || "");
    setEditType(c.discountType);
    setEditValue(String(c.discountValue));
    setEditMinOrder(String(c.minOrderAmount ?? 0));
    setEditMaxDiscount(c.maxDiscount !== null && c.maxDiscount !== undefined ? String(c.maxDiscount) : "");
    setEditUsageLimit(c.usageLimit !== null && c.usageLimit !== undefined ? String(c.usageLimit) : "");
    setEditExpiresAt(toDateTimeLocal(c.expiresAt));
    setEditActive(c.active);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCoupon || !editCode.trim()) return;
    setSavingEdit(true);
    try {
      const ok = await onUpdate(editingCoupon.id, {
        code: editCode.trim().toUpperCase(),
        description: editDescription.trim() || null,
        discountType: editType,
        discountValue: Number(editValue),
        minOrderAmount: Number(editMinOrder || 0),
        maxDiscount: editMaxDiscount ? Number(editMaxDiscount) : null,
        usageLimit: editUsageLimit ? Number(editUsageLimit) : null,
        active: editActive,
        expiresAt: editExpiresAt ? new Date(editExpiresAt).toISOString() : null,
      });
      if (ok) setEditingCoupon(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCoupon) return;
    setDeleting(true);
    try {
      const ok = await onDelete(deletingCoupon.id);
      if (ok) setDeletingCoupon(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Create Form */}
        <form
          onSubmit={(e) => void handleCreate(e)}
          className="glass-card rounded-2xl p-5 space-y-4 lg:col-span-4"
        >
          <div>
            <h3 className="text-sm font-semibold text-text">New Promo Code</h3>
            <p className="mt-0.5 text-xs text-text-muted">
              Create discount codes customers can apply at checkout.
            </p>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Code
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={40}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="SUMMER20"
              className={`${inputCls} font-mono uppercase`}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Type
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as CouponType)}
                className={`${selectCls} w-full`}
              >
                <option value="PERCENTAGE">Percent (%)</option>
                <option value="FIXED">Fixed ($)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Value {discountType === "PERCENTAGE" ? "(%)" : "($)"}
              </label>
              <input
                type="number"
                required
                min={0.01}
                max={discountType === "PERCENTAGE" ? 100 : undefined}
                step="0.01"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Min Order ($)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Max Cap ($)
              </label>
              <input
                type="number"
                min={1}
                step="0.01"
                value={maxDiscount}
                onChange={(e) => setMaxDiscount(e.target.value)}
                placeholder="Optional"
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Usage Limit
              </label>
              <input
                type="number"
                min={1}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                placeholder="Unlimited"
                className={`${inputCls} font-mono`}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Expires At
              </label>
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className={`${inputCls} text-xs`}
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="10% off your order"
              className={inputCls}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-text-muted cursor-pointer select-none">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-accent"
            />
            Active immediately after creation
          </label>
          <button
            type="submit"
            disabled={saving}
            className={`${btnPrimaryCls} w-full`}
          >
            <PlusIcon className="h-4 w-4" />
            {saving ? "Creating..." : "Create Coupon"}
          </button>
        </form>

        {/* Coupons List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <SearchIcon className="pointer-events-none absolute left-1 top-1/2 -translate-y-1/2 h-4 w-4 text-text-subtle" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by code or description..."
                className={`${inputCls} pl-7`}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className={selectCls}
              >
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="PAUSED">Paused</option>
                <option value="EXPIRED">Expired</option>
                <option value="LIMIT_REACHED">Limit reached</option>
              </select>
              <Badge tone="success">{stats.activeCount} active</Badge>
              <Badge tone="neutral">{stats.totalRedemptions} redemptions</Badge>
            </div>
          </div>

          {filteredCoupons.length === 0 ? (
            <EmptyState
              icon={<TagIcon className="h-5 w-5" />}
              title={coupons.length === 0 ? "No promo codes" : "No matching coupons"}
              description={
                coupons.length === 0
                  ? "Create discount codes customers can apply at checkout."
                  : "Try adjusting your search or status filter."
              }
            />
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden divide-y divide-border">
              {filteredCoupons.map((c) => {
                const state = getCouponState(c);
                return (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-surface-hover/50 transition-colors"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-text">
                          {c.code}
                        </span>
                        <Badge tone={state.tone}>{state.label}</Badge>
                        <Badge tone="accent">
                          {c.discountType === "PERCENTAGE"
                            ? `${c.discountValue}% off`
                            : `$${c.discountValue.toFixed(2)} off`}
                          {c.maxDiscount ? ` (max $${c.maxDiscount.toFixed(0)})` : ""}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-text-muted">
                        <span>{c.description || "Promo discount"}</span>
                        <span>·</span>
                        <span>Min ${c.minOrderAmount.toFixed(0)}</span>
                        <span>·</span>
                        <span>
                          Used <span className="font-mono text-text">{c.usedCount}</span>
                          {c.usageLimit ? ` / ${c.usageLimit}` : " / ∞"}
                        </span>
                        {c.expiresAt && (
                          <>
                            <span>·</span>
                            <span>
                              Expires{" "}
                              {new Date(c.expiresAt).toLocaleDateString(undefined, {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void onToggleActive(c)}
                        className={`${btnSecondaryCls} text-xs py-1 px-2.5`}
                      >
                        {c.active ? "Pause" : "Activate"}
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit ${c.code}`}
                        onClick={() => openEditModal(c)}
                        className="rounded-lg p-1.5 text-text-subtle hover:bg-surface-hover hover:text-text transition-colors cursor-pointer"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${c.code}`}
                        onClick={() => setDeletingCoupon(c)}
                        className="rounded-lg p-1.5 text-text-subtle hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Edit Coupon Modal */}
      <Modal
        open={Boolean(editingCoupon)}
        onClose={() => setEditingCoupon(null)}
        title="Edit Coupon"
        subtitle={
          editingCoupon
            ? `${editingCoupon.code} · Used ${editingCoupon.usedCount} time${editingCoupon.usedCount === 1 ? "" : "s"}`
            : undefined
        }
        maxWidth="max-w-lg"
      >
        <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Code
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={40}
                value={editCode}
                onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                className={`${inputCls} font-mono uppercase`}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Status
              </label>
              <select
                value={editActive ? "ACTIVE" : "PAUSED"}
                onChange={(e) => setEditActive(e.target.value === "ACTIVE")}
                className={`${selectCls} w-full`}
              >
                <option value="ACTIVE">Active</option>
                <option value="PAUSED">Paused</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Type
              </label>
              <select
                value={editType}
                onChange={(e) => setEditType(e.target.value as CouponType)}
                className={`${selectCls} w-full`}
              >
                <option value="PERCENTAGE">Percent (%)</option>
                <option value="FIXED">Fixed ($)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Value {editType === "PERCENTAGE" ? "(%)" : "($)"}
              </label>
              <input
                type="number"
                required
                min={0.01}
                max={editType === "PERCENTAGE" ? 100 : undefined}
                step="0.01"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Min Order ($)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={editMinOrder}
                onChange={(e) => setEditMinOrder(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Max Cap ($)
              </label>
              <input
                type="number"
                min={1}
                step="0.01"
                value={editMaxDiscount}
                onChange={(e) => setEditMaxDiscount(e.target.value)}
                placeholder="No cap"
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Usage Limit
              </label>
              <input
                type="number"
                min={1}
                value={editUsageLimit}
                onChange={(e) => setEditUsageLimit(e.target.value)}
                placeholder="Unlimited"
                className={`${inputCls} font-mono`}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Expires At
              </label>
              <input
                type="datetime-local"
                value={editExpiresAt}
                onChange={(e) => setEditExpiresAt(e.target.value)}
                className={`${inputCls} text-xs`}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Description
            </label>
            <input
              type="text"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Short description..."
              className={inputCls}
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => setEditingCoupon(null)}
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

      {/* Delete Coupon Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingCoupon)}
        title="Delete Coupon"
        description={
          deletingCoupon
            ? `Are you sure you want to permanently delete promo code "${deletingCoupon.code}"?${
                deletingCoupon.usedCount > 0
                  ? ` It has been redeemed ${deletingCoupon.usedCount} time${deletingCoupon.usedCount === 1 ? "" : "s"} (existing orders will keep their recorded discount).`
                  : ""
              }`
            : ""
        }
        confirmLabel="Delete Coupon"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeletingCoupon(null)}
      />
    </>
  );
}
