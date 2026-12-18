"use client";

import Image from "next/image";
import { signOut } from "next-auth/react";
import React, { useState } from "react";
import {
  ExternalLinkIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MailIcon,
  MenuIcon,
  PackageIcon,
  RefreshIcon,
  ShoppingBagIcon,
  UsersIcon,
  XIcon,
} from "./icons";
import { ThemeToggle } from "./theme-toggle";

export type AdminTab = "overview" | "products" | "orders" | "users" | "emails";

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
  user: { name?: string | null; email?: string | null };
  counts: {
    products: number;
    pendingOrders: number;
    users: number;
    emails: number;
  };
  onRefresh: () => void;
  refreshing?: boolean;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
};

const TAB_TITLES: Record<AdminTab, { title: string; subtitle: string }> = {
  overview: {
    title: "Overview",
    subtitle: "Store performance and recent activity",
  },
  products: {
    title: "Products",
    subtitle: "Manage catalog items, pricing, and stock levels",
  },
  orders: {
    title: "Orders",
    subtitle: "Review customer orders and update fulfillment status",
  },
  users: {
    title: "Users",
    subtitle: "Manage accounts, roles, and verification status",
  },
  emails: {
    title: "Emails",
    subtitle: "Send notifications and inspect delivery logs",
  },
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

  const navItems: NavItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboardIcon className="h-4 w-4" />,
    },
    {
      id: "products",
      label: "Products",
      icon: <PackageIcon className="h-4 w-4" />,
      badge: counts.products,
    },
    {
      id: "orders",
      label: "Orders",
      icon: <ShoppingBagIcon className="h-4 w-4" />,
      badge: counts.pendingOrders > 0 ? counts.pendingOrders : undefined,
    },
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
        <div className="flex items-center gap-2.5">
          <Image
            src="/logo.jpg"
            alt="Aura Admin"
            width={30}
            height={30}
            className="h-7.5 w-7.5 rounded-lg object-cover ring-1 ring-border"
          />
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight text-text">
              Aura Shop
            </div>
            <div className="text-[11px] text-text-subtle">Admin Console</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-text-muted hover:bg-surface-hover"
          aria-label="Close navigation"
        >
          <XIcon className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
        <div className="px-2.5 pb-1.5 pt-1 text-[11px] font-medium uppercase tracking-wider text-text-subtle">
          Workspace
        </div>
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-accent-soft text-accent-text"
                  : "text-text-muted hover:bg-surface-hover hover:text-text"
              }`}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                {item.label}
              </span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
                    active
                      ? "bg-accent/15 text-accent-text"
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
      </nav>

      <div className="border-t border-border p-3 space-y-2">
        {STORE_URL && (
          <a
            href={STORE_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-text-muted hover:bg-surface-hover hover:text-text transition-colors"
          >
            <span>Open Storefront</span>
            <ExternalLinkIcon className="h-3.5 w-3.5" />
          </a>
        )}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-bg/60 p-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-xs font-semibold text-white">
              {initials}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-xs font-semibold text-text">
                {user.name || "Admin"}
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
  );

  const meta = TAB_TITLES[activeTab];

  return (
    <div className="flex min-h-screen bg-bg text-text">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 border-r border-border bg-surface sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-surface border-r border-border shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-15 items-center justify-between gap-4 border-b border-border bg-surface/85 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden rounded-lg border border-border bg-surface p-2 text-text-muted hover:bg-surface-hover"
            >
              <MenuIcon className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base font-semibold tracking-tight text-text truncate">
                {meta.title}
              </h1>
              <p className="hidden sm:block text-xs text-text-subtle truncate">
                {meta.subtitle}
              </p>
            </div>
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
          {children}
        </main>
      </div>
    </div>
  );
}
