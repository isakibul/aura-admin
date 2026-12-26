import React from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-surface-muted ${className}`}
    />
  );
}

const CHART_HEIGHTS = [
  "h-12",
  "h-20",
  "h-16",
  "h-28",
  "h-24",
  "h-32",
  "h-18",
  "h-26",
  "h-22",
  "h-36",
  "h-28",
  "h-20",
  "h-30",
  "h-24",
];

export function AdminPageSkeleton() {
  return (
    <div className="flex min-h-screen bg-bg">
      {/* Grouped Sidebar Skeleton */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-border bg-surface">
        <div className="flex h-15 items-center border-b border-border px-4">
          <Skeleton className="h-8 w-36 rounded-lg" />
        </div>

        <div className="flex-1 p-3 space-y-5">
          {[
            { label: "w-12", items: 2 },
            { label: "w-16", items: 3 },
            { label: "w-20", items: 3 },
          ].map((group, gIdx) => (
            <div key={gIdx} className="space-y-1.5">
              <Skeleton className={`h-2.5 ${group.label} mx-2.5 mb-2`} />
              {Array.from({ length: group.items }).map((_, iIdx) => (
                <div
                  key={iIdx}
                  className="flex items-center justify-between rounded-xl px-3 py-2"
                >
                  <div className="flex items-center gap-2.5">
                    <Skeleton className="h-4 w-4 rounded-md" />
                    <Skeleton className="h-3.5 w-20" />
                  </div>
                  <Skeleton className="h-4 w-6 rounded-full" />
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="border-t border-border p-3">
          <div className="flex items-center gap-2.5 rounded-xl bg-surface-muted/50 p-2.5">
            <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-2.5 w-28" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex h-15 items-center justify-between border-b border-border bg-surface px-6">
          <Skeleton className="h-5 w-28" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-9 rounded-lg" />
            <Skeleton className="h-9 w-9 rounded-lg" />
            <Skeleton className="h-9 w-28 rounded-lg" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl p-6 space-y-6">
          {/* 4 KPI Metric Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="rounded-2xl border border-border bg-surface-solid p-5 space-y-2.5 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-4 rounded-md" />
                </div>
                <Skeleton className="h-7 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
            ))}
          </div>

          {/* Order Fulfillment Pipeline Strip */}
          <div className="rounded-2xl border border-border bg-surface-solid p-5 space-y-3 shadow-2xs">
            <Skeleton className="h-4 w-44" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="rounded-xl border border-border bg-surface p-3 space-y-2"
                >
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-6 w-10" />
                </div>
              ))}
            </div>
          </div>

          {/* 14-Day Revenue Chart + Top Sellers */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 rounded-2xl border border-border bg-surface-solid p-5 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3.5 w-24" />
              </div>
              <div className="flex items-end gap-2 h-40 pt-4">
                {CHART_HEIGHTS.map((h, idx) => (
                  <Skeleton
                    key={idx}
                    className={`flex-1 ${h} rounded-t-md rounded-b-none`}
                  />
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-border bg-surface-solid p-5 space-y-4 shadow-2xs">
              <Skeleton className="h-4 w-28" />
              <div className="space-y-3">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="flex items-center justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-3.5 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-4 w-14" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Orders + Quick Operations */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 rounded-2xl border border-border bg-surface-solid p-5 space-y-3 shadow-2xs">
              <Skeleton className="h-4 w-32" />
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="flex items-center justify-between gap-4 border-t border-border pt-3"
                >
                  <div className="space-y-1.5">
                    <Skeleton className="h-3.5 w-36" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-5 w-16 rounded-md" />
                    <Skeleton className="h-4 w-14" />
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-border bg-surface-solid p-5 space-y-3 shadow-2xs">
              <Skeleton className="h-4 w-32" />
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-11 w-full rounded-xl" />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export function AuthCardSkeleton({ fields = 2 }: { fields?: number }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center space-y-2.5">
          <Skeleton className="h-11 w-40 rounded-lg mb-1" />
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-4 w-60" />
        </div>
        <div className="glass-card rounded-2xl p-6 space-y-4 shadow-lg">
          {Array.from({ length: fields }).map((_, idx) => (
            <div key={idx} className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-9 w-full rounded-none" />
            </div>
          ))}
          <Skeleton className="h-10 w-full rounded-lg" />
          <div className="mt-5 rounded-xl border border-border bg-surface-muted/70 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-3 w-36" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
      </div>
    </div>
  );
}
