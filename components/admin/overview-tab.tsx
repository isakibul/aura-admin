"use client";

import type { AdminTab } from "@/components/admin-shell";
import { Badge, statusTone } from "@/components/ui";
import type { Order, Product } from "@/lib/types";

type OverviewTabProps = {
  metrics: {
    revenue: number;
    pendingOrders: number;
    totalOrders: number;
    publishedProducts: number;
    totalProducts: number;
    totalUsers: number;
  };
  orders: Order[];
  products: Product[];
  stockMap: Record<string, number>;
  onNavigate: (tab: AdminTab) => void;
};

function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-2xs">
      <div className="text-xs font-medium text-text-muted">{label}</div>
      <div
        className={`mt-2 text-2xl font-semibold tracking-tight tabular-nums ${accent || "text-text"}`}
      >
        {value}
      </div>
      <div className="mt-1 text-xs text-text-subtle">{hint}</div>
    </div>
  );
}

export function OverviewTab({
  metrics,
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

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={`$${metrics.revenue.toFixed(2)}`}
          hint="Excluding cancelled orders"
          accent="text-text"
        />
        <StatCard
          label="Pending Orders"
          value={String(metrics.pendingOrders)}
          hint={`${metrics.totalOrders} total orders`}
          accent={
            metrics.pendingOrders > 0
              ? "text-amber-600 dark:text-amber-400"
              : "text-text"
          }
        />
        <StatCard
          label="Active Products"
          value={`${metrics.publishedProducts} / ${metrics.totalProducts}`}
          hint="Published in storefront"
          accent="text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          label="Registered Users"
          value={String(metrics.totalUsers)}
          hint="Across storefront & admin"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <section className="lg:col-span-7 rounded-xl border border-border bg-surface shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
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
            <div className="px-5 py-10 text-center text-sm text-text-muted">
              No orders placed yet.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-4 px-5 py-3 text-sm hover:bg-surface-hover/50 transition-colors"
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

        {/* Low Stock Watch */}
        <section className="lg:col-span-5 rounded-xl border border-border bg-surface shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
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
            <div className="px-5 py-10 text-center text-sm text-text-muted">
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
                    className="flex items-center justify-between gap-3 px-5 py-3 text-sm hover:bg-surface-hover/50 transition-colors"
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
