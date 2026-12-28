"use client";

import { signOut } from "next-auth/react";
import React, { useState } from "react";
import {
  NextGearLogo,
  ExternalLinkIcon,
  FolderIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MailIcon,
  MenuIcon,
  PackageIcon,
  RefreshIcon,
  ShieldIcon,
  ShoppingBagIcon,
  TagIcon,
  UsersIcon,
  XIcon,
} from "./icons";
import { ThemeToggle } from "./theme-toggle";

export type AdminTab =
  | "overview"
  | "products"
  | "categories"
  | "orders"
  | "coupons"
  | "users"
  | "emails"
  | "audit";

const STORE_URL = process.env.NEXT_PUBLIC_STORE_URL;

type NavItem = {
  id: AdminTab;
  label: string;
  icon: React.ReactNode;
  badge?: number;
};

type AdminShellProps = {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  user: { name?: string | null; email?: string | null; role?: string | null };
  counts: {
    products: number;
    categories: number;
    pendingOrders: number;
    coupons: number;
    users: number;
    emails: number;
    audit: number;
  };
  onRefresh: () => void;
  refreshing?: boolean;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
};

export function AdminShell({
  activeTab,
  onTabChange,
  user,
  counts,
  onRefresh,
  refreshing = false,
  headerAction,
  children,
}: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navGroups: { label: string; items: NavItem[] }[] = [
    {
      label: "Store",
      items: [
        {
          id: "overview",
          label: "Overview",
          icon: <LayoutDashboardIcon className="h-4 w-4" />,
        },
        {
          id: "orders",
          label: "Orders",
          icon: <ShoppingBagIcon className="h-4 w-4" />,
          badge: counts.pendingOrders > 0 ? counts.pendingOrders : undefined,
        },
      ],
    },
    {
      label: "Catalog",
      items: [
        {
          id: "products",
          label: "Products",
          icon: <PackageIcon className="h-4 w-4" />,
          badge: counts.products,
        },
        {
          id: "categories",
          label: "Categories",
          icon: <FolderIcon className="h-4 w-4" />,
          badge: counts.categories,
        },
        {
          id: "coupons",
          label: "Coupons",
          icon: <TagIcon className="h-4 w-4" />,
          badge: counts.coupons,
        },
      ],
    },
    {
      label: "Operations",
      items: [
        {
          id: "users",
          label: "Users",
          icon: <UsersIcon className="h-4 w-4" />,
          badge: counts.users,
        },
        {
          id: "emails",
          label: "Emails",
          icon: <MailIcon className="h-4 w-4" />,
          badge: counts.emails,
        },
        {
          id: "audit",
          label: "Audit Log",
          icon: <ShieldIcon className="h-4 w-4" />,
          badge: counts.audit > 0 ? counts.audit : undefined,
        },
      ],
    },
  ];

  const handleSelect = (tab: AdminTab) => {
    onTabChange(tab);
    setMobileOpen(false);
  };

  const initials = (user.name || user.email || "A")
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-15 items-center justify-between border-b border-border px-4">
        <NextGearLogo className="h-8" />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-text-muted hover:bg-surface-hover"
          aria-label="Close navigation"
        >
          <XIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col border-r border-border overflow-hidden">
        <nav className="flex-1 space-y-5 p-3 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-subtle">
                {group.label}
              </div>
              {group.items.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`relative flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-accent-soft text-accent-text ring-1 ring-brand/20"
                        : "text-text-muted hover:bg-surface-hover hover:text-text"
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-accent"
                      />
                    )}
                    <span className="flex items-center gap-2.5 pl-0.5">
                      {item.icon}
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                          active
                            ? "bg-accent text-accent-fg"
                            : item.id === "orders"
                              ? "bg-amber-500/15 text-amber-600 dark:text-amber-300"
                              : "bg-surface-muted text-text-subtle"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-border p-3 space-y-2">
          {STORE_URL && (
            <a
              href={STORE_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-lg border border-border bg-surface-solid px-2.5 py-2 text-xs font-medium text-text hover:bg-accent hover:text-accent-fg hover:border-accent transition-colors"
            >
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                View Live Store
              </span>
              <ExternalLinkIcon className="h-3.5 w-3.5" />
            </a>
          )}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-solid/60 p-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-xs font-semibold text-accent-fg">
              {initials}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-xs font-semibold text-text">
                  {user.name || "Admin"}
                </span>
                {user.role === "DEMO_ADMIN" && (
                  <span className="shrink-0 rounded bg-sky-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-300">
                    Demo
                  </span>
                )}
              </div>
              <div className="truncate text-[11px] text-text-subtle">
                {user.email}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void signOut({ callbackUrl: "/login" })}
            title="Sign out"
            aria-label="Sign out"
            className="shrink-0 rounded-lg p-1.5 text-text-muted hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
          >
            <LogOutIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen text-text">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-62 shrink-0 bg-surface-solid/95 backdrop-blur-xl sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-surface-solid shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-15 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface backdrop-blur-xl px-4 sm:px-6">
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden rounded-lg border border-border bg-surface p-2 text-text-muted hover:bg-surface-hover"
            >
              <MenuIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerAction}
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              title="Refresh data"
              aria-label="Refresh data"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-text-muted hover:bg-surface-hover hover:text-text disabled:opacity-50 transition-colors cursor-pointer"
            >
              <RefreshIcon
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          {user.role === "DEMO_ADMIN" && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-500/25 bg-sky-500/10 px-4 py-2.5 text-xs text-sky-800 dark:text-sky-200">
              <div className="flex items-center gap-2">
                <ShieldIcon className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" />
                <span>
                  <strong>Read-Only Demo Mode:</strong> You can inspect all live dashboards, orders, products, users, and audit logs. Create, edit, and delete actions are disabled.
                </span>
              </div>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
