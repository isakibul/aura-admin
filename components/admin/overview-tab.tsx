"use client";

import React from "react";
import type { AdminTab } from "@/components/admin-shell";
import {
  FolderIcon,
  PackageIcon,
  ShieldIcon,
  ShoppingBagIcon,
  TagIcon,
  UsersIcon,
} from "@/components/icons";
import { Badge, statusTone } from "@/components/ui";
import type { Order, OrderAnalytics, Product } from "@/lib/types";

type OverviewTabProps = {
  metrics: {
    revenue: number;
    pendingOrders: number;
    totalOrders: number;
    publishedProducts: number;
    totalProducts: number;
    totalUsers: number;
  };
  analytics: OrderAnalytics | null;
  orders: Order[];
  products: Product[];
  stockMap: Record<string, number>;
  onNavigate: (tab: AdminTab) => void;
};

function DollarIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" x2="12" y1="2" y2="22" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon,
  accent,
  highlight = false,
  delay = 0,
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  accent?: string;
  highlight?: boolean;
  delay?: number;
}) {
  return (
    <div
      className={`rounded-2xl border bg-surface-solid p-5 shadow-2xs animate-fade-up ${
        highlight ? "border-brand/35 ring-1 ring-brand/15" : "border-border"
      }`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-text-subtle">
          {label}
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent-text">
          {icon}
        </span>
      </div>
      <div
        className={`mt-3 text-2xl font-semibold tracking-tight tabular-nums ${accent || "text-text"}`}
      >
        {value}
      </div>
      <div className="mt-1 text-xs text-text-muted">{hint}</div>
    </div>
  );
}

export function OverviewTab({
  metrics,
  analytics,
  orders,
  products,
  stockMap,
  onNavigate,
}: OverviewTabProps) {
  const recentOrders = orders.slice(0, 6);
  const lowStockProducts = products
    .filter((p) => {
      if (!p.inventoryId) return true;
      const qty = stockMap[p.inventoryId];
      return qty !== undefined && qty <= 5;
    })
    .slice(0, 6);

  const series = analytics?.revenueSeries || [];
  const maxDayRev = Math.max(...series.map((d) => d.revenue), 1);
  const topProducts = analytics?.topProducts || [];

  const statusCounts = analytics?.statusBreakdown ?? {};
  const pipeline: { key: string; label: string; dot: string }[] = [
    { key: "PENDING", label: "Pending", dot: "bg-amber-500" },
    { key: "CONFIRMED", label: "Confirmed", dot: "bg-sky-500" },
    { key: "SHIPPED", label: "Shipped", dot: "bg-emerald-500" },
    { key: "DELIVERED", label: "Delivered", dot: "bg-green-700" },
    { key: "CANCELLED", label: "Cancelled", dot: "bg-rose-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue"
          value={`$${(analytics?.totalRevenue ?? metrics.revenue).toFixed(2)}`}
          hint={
            analytics
              ? `AOV $${analytics.averageOrderValue.toFixed(2)}`
              : "Excluding cancelled orders"
          }
          icon={<DollarIcon className="h-4 w-4" />}
          highlight
          delay={0}
        />
        <StatCard
          label="Pending Orders"
          value={String(metrics.pendingOrders)}
          hint={`${metrics.totalOrders} total orders`}
          icon={<ShoppingBagIcon className="h-4 w-4" />}
          accent={
            metrics.pendingOrders > 0
              ? "text-amber-600 dark:text-amber-400"
              : "text-text"
          }
          delay={50}
        />
        <StatCard
          label="Active Objects"
          value={`${metrics.publishedProducts} / ${metrics.totalProducts}`}
          hint="Published in storefront"
          icon={<PackageIcon className="h-4 w-4" />}
          delay={100}
        />
        <StatCard
          label="Customers"
          value={String(metrics.totalUsers)}
          hint="Across storefront & admin"
          icon={<UsersIcon className="h-4 w-4" />}
          delay={150}
        />
      </div>

      {/* Order Fulfillment Pipeline + Quick Actions */}
      <div className="grid gap-4 lg:grid-cols-12">
        <section className="lg:col-span-8 rounded-2xl border border-border bg-surface-solid p-5 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-text-muted">
              Order Fulfillment Pipeline
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("orders")}
              className="text-xs font-medium text-accent-text hover:underline cursor-pointer"
            >
              Open orders →
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {pipeline.map((stage) => (
              <button
                key={stage.key}
                type="button"
                onClick={() => onNavigate("orders")}
                className="rounded-xl border border-border bg-bg/50 px-3 py-2.5 text-left hover:border-accent hover:bg-accent-soft/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                  <span className={`h-1.5 w-1.5 rounded-full ${stage.dot}`} />
                  {stage.label}
                </div>
                <div className="mt-1 font-mono text-lg font-semibold text-text tabular-nums">
                  {statusCounts[stage.key] ?? 0}
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="lg:col-span-4 rounded-2xl border border-border bg-surface-solid p-5 shadow-2xs space-y-3.5">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-text-muted">
            Quick Operations
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onNavigate("products")}
              className="flex items-center gap-2 rounded-xl border border-border bg-bg/50 px-3 py-2.5 text-xs font-medium text-text hover:bg-accent hover:text-accent-fg hover:border-accent transition-colors cursor-pointer"
            >
              <PackageIcon className="h-3.5 w-3.5 shrink-0" />
              Products
            </button>
            <button
              type="button"
              onClick={() => onNavigate("categories")}
              className="flex items-center gap-2 rounded-xl border border-border bg-bg/50 px-3 py-2.5 text-xs font-medium text-text hover:bg-accent hover:text-accent-fg hover:border-accent transition-colors cursor-pointer"
            >
              <FolderIcon className="h-3.5 w-3.5 shrink-0" />
              Categories
            </button>
            <button
              type="button"
              onClick={() => onNavigate("coupons")}
              className="flex items-center gap-2 rounded-xl border border-border bg-bg/50 px-3 py-2.5 text-xs font-medium text-text hover:bg-accent hover:text-accent-fg hover:border-accent transition-colors cursor-pointer"
            >
              <TagIcon className="h-3.5 w-3.5 shrink-0" />
              Coupons
            </button>
            <button
              type="button"
              onClick={() => onNavigate("audit")}
              className="flex items-center gap-2 rounded-xl border border-border bg-bg/50 px-3 py-2.5 text-xs font-medium text-text hover:bg-accent hover:text-accent-fg hover:border-accent transition-colors cursor-pointer"
            >
              <ShieldIcon className="h-3.5 w-3.5 shrink-0" />
              Audit Log
            </button>
          </div>
        </section>
      </div>

      {/* Sales Analytics Chart & Top Products */}
      {series.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-border bg-surface-solid shadow-2xs lg:col-span-8 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-text">
                  Revenue (Last 14 Days)
                </h3>
                <p className="text-xs text-text-muted">
                  Daily non-cancelled order revenue
                </p>
              </div>
              <span className="font-mono text-xs text-accent-text">
                Peak: ${maxDayRev.toFixed(0)}
              </span>
            </div>
            <div className="flex items-end gap-1.5 h-44 pt-4">
              {series.map((point) => {
                const heightPct =
                  point.revenue > 0
                    ? Math.max((point.revenue / maxDayRev) * 100, 8)
                    : 3;
                return (
                  <div
                    key={point.date}
                    className="group relative flex-1 flex flex-col items-center justify-end h-full"
                    title={`${point.date}: $${point.revenue.toFixed(2)} (${point.orders} orders)`}
                  >
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        point.revenue > 0
                          ? "bg-accent/85 group-hover:bg-accent"
                          : "bg-surface-muted"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="mt-1.5 font-mono text-[9px] text-text-subtle">
                      {point.date.slice(8)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface-solid shadow-2xs lg:col-span-4 p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-text">Top Sellers</h3>
              <p className="text-xs text-text-muted">By gross revenue</p>
            </div>
            {topProducts.length === 0 ? (
              <p className="text-xs text-text-subtle py-6 text-center">
                No completed sales yet.
              </p>
            ) : (
              <div className="space-y-3">
                {topProducts.map((tp, idx) => (
                  <div
                    key={tp.productId}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-text truncate">
                        {idx + 1}. {tp.productName}
                      </div>
                      <div className="font-mono text-[11px] text-text-subtle">
                        {tp.sku} · {tp.unitsSold} sold
                      </div>
                    </div>
                    <span className="font-mono font-semibold text-accent-text tabular-nums shrink-0">
                      ${tp.revenue.toFixed(0)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-border bg-surface-solid shadow-2xs lg:col-span-7 overflow-hidden animate-fade-up" style={{ animationDelay: "180ms" }}>
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-text">Recent Orders</h2>
            <button
              type="button"
              onClick={() => onNavigate("orders")}
              className="text-xs font-medium text-accent-text hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          {recentOrders.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-text-muted">
              No orders placed yet.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm hover:bg-surface-hover transition-colors"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-text truncate">
                      {order.userName}
                    </div>
                    <div className="font-mono text-xs text-text-subtle truncate">
                      #{order.id.slice(0, 10)} · {order.orderItems.length} item
                      {order.orderItems.length === 1 ? "" : "s"}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge tone={statusTone(order.status)}>{order.status}</Badge>
                    <span className="font-mono text-sm font-medium text-text tabular-nums w-20 text-right">
                      ${Number(order.grandTotal).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-surface-solid shadow-2xs lg:col-span-5 overflow-hidden animate-fade-up" style={{ animationDelay: "220ms" }}>
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-text">Inventory Watch</h2>
            <button
              type="button"
              onClick={() => onNavigate("products")}
              className="text-xs font-medium text-accent-text hover:underline cursor-pointer"
            >
              Manage stock
            </button>
          </div>
          {lowStockProducts.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-text-muted">
              All products are well stocked.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {lowStockProducts.map((product) => {
                const qty = product.inventoryId
                  ? stockMap[product.inventoryId]
                  : undefined;
                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm hover:bg-surface-hover transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-text truncate">
                        {product.name}
                      </div>
                      <div className="font-mono text-xs text-text-subtle">
                        {product.sku}
                      </div>
                    </div>
                    {qty === undefined ? (
                      <Badge tone="neutral">No inventory</Badge>
                    ) : qty === 0 ? (
                      <Badge tone="danger">Out of stock</Badge>
                    ) : (
                      <Badge tone="warning">{qty} left</Badge>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
