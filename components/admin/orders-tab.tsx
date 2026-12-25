"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronDownIcon,
  DownloadIcon,
  SearchIcon,
  ShoppingBagIcon,
  UserIcon,
} from "@/components/icons";
import {
  Badge,
  EmptyState,
  Pagination,
  btnSecondaryCls,
  inputCls,
  selectCls,
  statusTone,
} from "@/components/ui";
import type { Order, OrderStatus, PaginationMeta } from "@/lib/types";

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

type OrdersTabProps = {
  orders: Order[];
  meta: PaginationMeta | null;
  page: number;
  onPageChange: (next: number) => void;
  onUpdateStatus: (
    orderId: string,
    status: OrderStatus,
    tracking?: { carrier?: string; trackingNumber?: string },
  ) => void;
  onExportCsv: () => void;
  onViewCustomer: (authUserId: string) => void;
};

export function OrdersTab({
  orders,
  meta,
  page,
  onPageChange,
  onUpdateStatus,
  onExportCsv,
  onViewCustomer,
}: OrdersTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [trackingDraft, setTrackingDraft] = useState<
    Record<string, { carrier: string; trackingNumber: string }>
  >({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "ALL" && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.userEmail.toLowerCase().includes(q) ||
        order.userName.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: orders.length };
    for (const s of ORDER_STATUSES) counts[s] = 0;
    for (const o of orders) counts[o.status] = (counts[o.status] || 0) + 1;
    return counts;
  }, [orders]);

  return (
    <div className="space-y-4">
      {/* Quick Status Triage Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(["ALL", ...ORDER_STATUSES] as const).map((status) => {
          const active = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-accent text-accent-fg shadow-xs"
                  : "border border-border bg-surface-solid text-text-muted hover:bg-accent hover:text-accent-fg hover:border-accent"
              }`}
            >
              <span>{status === "ALL" ? "All" : status}</span>
              <span
                className={`font-mono text-[10px] tabular-nums ${
                  active ? "opacity-90" : "opacity-70"
                }`}
              >
                {statusCounts[status] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-1 top-1/2 -translate-y-1/2 h-4 w-4 text-text-subtle" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, name, or email..."
            className={`${inputCls} pl-7`}
          />
        </div>
        <div className="flex items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | OrderStatus)
            }
            className={selectCls}
          >
            <option value="ALL">All statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onExportCsv}
            className={btnSecondaryCls}
          >
            <DownloadIcon className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ShoppingBagIcon className="h-5 w-5" />}
          title="No orders found"
          description={
            orders.length === 0
              ? "Customer orders will appear here once checkout is completed."
              : "Try adjusting your search or status filter."
          }
        />
      ) : (
        <div className="rounded-2xl border border-border bg-surface-solid shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-text-muted">
                  <th className="w-10 px-3 py-3" />
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((order) => {
                  const expanded = expandedId === order.id;
                  return (
                    <React.Fragment key={order.id}>
                      <tr className="hover:bg-surface-hover/50 transition-colors">
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId(expanded ? null : order.id)
                            }
                            aria-label="Toggle order details"
                            className="rounded-md p-1 text-text-muted hover:bg-surface-hover hover:text-text cursor-pointer"
                          >
                            <ChevronDownIcon
                              className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                            />
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-mono text-xs font-medium text-text">
                            #{order.id.slice(0, 12)}
                          </div>
                          <div className="text-xs text-text-subtle">
                            {order.orderItems.length} item
                            {order.orderItems.length === 1 ? "" : "s"} ·{" "}
                            {order.paymentMethod || "COD"}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="min-w-0">
                              <div className="font-medium text-text truncate max-w-[180px]">
                                {order.userName}
                              </div>
                              <div className="text-xs text-text-subtle truncate max-w-[200px]">
                                {order.userEmail}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onViewCustomer(order.userId)}
                              title="View customer profile"
                              aria-label="View customer profile"
                              className="rounded-md p-1 text-text-subtle hover:bg-surface-hover hover:text-text cursor-pointer"
                            >
                              <UserIcon className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-text-muted whitespace-nowrap">
                          {new Date(order.createdAt).toLocaleDateString(
                            undefined,
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            },
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-medium text-text tabular-nums">
                          ${Number(order.grandTotal).toFixed(2)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Badge tone={statusTone(order.status)}>
                              {order.status}
                            </Badge>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                onUpdateStatus(
                                  order.id,
                                  e.target.value as OrderStatus,
                                )
                              }
                              aria-label="Update order status"
                              className="rounded-none border-0 border-b border-border-strong bg-transparent px-1 py-1 text-xs text-text focus:border-brand focus:outline-none cursor-pointer"
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                      </tr>

                      {expanded && (
                        <tr className="bg-surface-muted/35">
                          <td colSpan={6} className="px-6 py-4">
                            <div className="grid gap-4 md:grid-cols-12 text-xs">
                              <div className="md:col-span-8 space-y-2">
                                <div className="font-semibold text-text">
                                  Line Items
                                </div>
                                <div className="rounded-lg border border-border bg-surface divide-y divide-border">
                                  {order.orderItems.map((item) => (
                                    <div
                                      key={item.id}
                                      className="flex items-center justify-between gap-3 px-3 py-2"
                                    >
                                      <div>
                                        <span className="font-medium text-text">
                                          {item.productName}
                                        </span>
                                        <span className="ml-2 font-mono text-text-subtle">
                                          {item.sku}
                                        </span>
                                      </div>
                                      <div className="font-mono text-text tabular-nums">
                                        {item.quantity} × $
                                        {Number(item.price).toFixed(2)} ={" "}
                                        <strong>
                                          ${Number(item.total).toFixed(2)}
                                        </strong>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              <div className="md:col-span-4 space-y-2">
                                <div className="font-semibold text-text">
                                  Shipping Details
                                </div>
                                <div className="rounded-lg border border-border bg-surface p-3 space-y-1 text-text-muted">
                                  <div className="font-medium text-text">
                                    {order.shippingName || order.userName}
                                  </div>
                                  <div>
                                    {order.shippingPhone || "No phone provided"}
                                  </div>
                                  <div className="leading-relaxed">
                                    {order.shippingAddress ||
                                      "No address provided"}
                                  </div>
                                  {order.couponCode && (
                                    <div className="pt-1 text-accent-text font-mono">
                                      Coupon: {order.couponCode} (−$
                                      {Number(order.discount || 0).toFixed(2)})
                                    </div>
                                  )}
                                  {order.cancelReason && (
                                    <div className="pt-1 text-rose-500">
                                      Cancel reason: {order.cancelReason}
                                    </div>
                                  )}
                                </div>

                                <div className="font-semibold text-text pt-2">
                                  Shipment Tracking
                                </div>
                                <div className="rounded-lg border border-border bg-surface p-3 space-y-2">
                                  <input
                                    type="text"
                                    value={
                                      trackingDraft[order.id]?.carrier ??
                                      order.carrier ??
                                      ""
                                    }
                                    onChange={(e) =>
                                      setTrackingDraft((prev) => ({
                                        ...prev,
                                        [order.id]: {
                                          carrier: e.target.value,
                                          trackingNumber:
                                            prev[order.id]?.trackingNumber ??
                                            order.trackingNumber ??
                                            "",
                                        },
                                      }))
                                    }
                                    placeholder="Carrier (e.g. Pathao, Steadfast)"
                                    className={`${inputCls} text-xs py-1`}
                                  />
                                  <input
                                    type="text"
                                    value={
                                      trackingDraft[order.id]?.trackingNumber ??
                                      order.trackingNumber ??
                                      ""
                                    }
                                    onChange={(e) =>
                                      setTrackingDraft((prev) => ({
                                        ...prev,
                                        [order.id]: {
                                          carrier:
                                            prev[order.id]?.carrier ??
                                            order.carrier ??
                                            "",
                                          trackingNumber: e.target.value,
                                        },
                                      }))
                                    }
                                    placeholder="Tracking number"
                                    className={`${inputCls} font-mono text-xs py-1`}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const draft = trackingDraft[order.id] ?? {
                                        carrier: order.carrier ?? "",
                                        trackingNumber:
                                          order.trackingNumber ?? "",
                                      };
                                      onUpdateStatus(
                                        order.id,
                                        order.status === "PENDING" ||
                                          order.status === "CONFIRMED"
                                          ? "SHIPPED"
                                          : order.status,
                                        draft,
                                      );
                                    }}
                                    className={`${btnSecondaryCls} w-full text-xs py-1`}
                                  >
                                    Save tracking &amp; notify
                                  </button>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          {meta && (
            <Pagination
              page={page}
              totalPages={meta.totalPages}
              total={meta.total}
              onPageChange={onPageChange}
            />
          )}
        </div>
      )}
    </div>
  );
}
