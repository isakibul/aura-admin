"use client";

import { FormEvent, useState } from "react";
import { PlusIcon, TagIcon, TrashIcon } from "@/components/icons";
import {
  Badge,
  EmptyState,
  btnPrimaryCls,
  btnSecondaryCls,
  inputCls,
  selectCls,
} from "@/components/ui";
import type { CouponRecord, CouponType } from "@/lib/types";

type CouponsTabProps = {
  coupons: CouponRecord[];
  onCreate: (payload: {
    code: string;
    description?: string;
    discountType: CouponType;
    discountValue: number;
    minOrderAmount?: number;
    maxDiscount?: number | null;
    usageLimit?: number | null;
  }) => Promise<boolean>;
  onToggleActive: (coupon: CouponRecord) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

export function CouponsTab({
  coupons,
  onCreate,
  onToggleActive,
  onDelete,
}: CouponsTabProps) {
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<CouponType>("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSaving(true);
    try {
      const ok = await onCreate({
        code: code.trim().toUpperCase(),
        description: description.trim() || undefined,
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount || 0),
        maxDiscount: maxDiscount ? Number(maxDiscount) : null,
        usageLimit: usageLimit ? Number(usageLimit) : null,
      });
      if (ok) {
        setCode("");
        setDescription("");
        setDiscountValue("10");
        setMinOrderAmount("0");
        setMaxDiscount("");
        setUsageLimit("");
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
        <h3 className="text-sm font-semibold text-text">New Promo Code</h3>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-text-muted">
            Code
          </label>
          <input
            type="text"
            required
            minLength={3}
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
              Value
            </label>
            <input
              type="number"
              required
              min={1}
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
              Min order ($)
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
              Max cap ($)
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
        <div className="space-y-1">
          <label className="block text-xs font-medium text-text-muted">
            Usage limit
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
        <button
          type="submit"
          disabled={saving}
          className={`${btnPrimaryCls} w-full`}
        >
          <PlusIcon className="h-4 w-4" />
          {saving ? "Creating..." : "Create coupon"}
        </button>
      </form>

      <div className="lg:col-span-8">
        {coupons.length === 0 ? (
          <EmptyState
            icon={<TagIcon className="h-5 w-5" />}
            title="No promo codes"
            description="Create discount codes customers can apply at checkout."
          />
        ) : (
          <div className="glass-card rounded-2xl overflow-hidden divide-y divide-border">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-surface-hover/50 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-text">
                      {c.code}
                    </span>
                    <Badge tone={c.active ? "success" : "neutral"}>
                      {c.active ? "Active" : "Paused"}
                    </Badge>
                    <Badge tone="accent">
                      {c.discountType === "PERCENTAGE"
                        ? `${c.discountValue}% off`
                        : `$${c.discountValue.toFixed(2)} off`}
                    </Badge>
                  </div>
                  <div className="text-xs text-text-muted">
                    {c.description || "Promo discount"} · Min $
                    {c.minOrderAmount.toFixed(0)} · Used{" "}
                    <span className="font-mono">{c.usedCount}</span>
                    {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void onToggleActive(c)}
                    className={`${btnSecondaryCls} text-xs py-1 px-2.5`}
                  >
                    {c.active ? "Pause" : "Activate"}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${c.code}`}
                    onClick={() => void onDelete(c.id)}
                    className="rounded-lg p-1.5 text-text-subtle hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
