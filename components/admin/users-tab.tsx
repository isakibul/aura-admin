"use client";

import { useMemo, useState } from "react";
import { SearchIcon, UsersIcon } from "@/components/icons";
import {
  Badge,
  EmptyState,
  Pagination,
  inputCls,
  selectCls,
  statusTone,
} from "@/components/ui";
import type {
  AccountStatus,
  AdminUserRecord,
  PaginationMeta,
  Role,
} from "@/lib/types";

type UsersTabProps = {
  users: AdminUserRecord[];
  currentUserId?: string;
  meta: PaginationMeta | null;
  page: number;
  onPageChange: (next: number) => void;
  onUpdateUser: (
    targetId: string,
    payload: { role?: Role; status?: AccountStatus; verified?: boolean },
  ) => void;
};

export function UsersTab({
  users,
  currentUserId,
  meta,
  page,
  onPageChange,
  onUpdateUser,
}: UsersTabProps) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | Role>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | AccountStatus>("ALL");

  const roleCounts = useMemo(() => {
    let regularUsers = 0;
    let admins = 0;
    for (const u of users) {
      if (u.role === "ADMIN") admins += 1;
      else regularUsers += 1;
    }
    return { ALL: users.length, USER: regularUsers, ADMIN: admins };
  }, [users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (statusFilter !== "ALL" && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter, statusFilter]);

  return (
    <div className="space-y-4">
      {/* Separate Users & Admins Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "ALL", label: "All Accounts" },
            { id: "USER", label: "Users" },
            { id: "ADMIN", label: "Admins" },
          ] as const
        ).map((tab) => {
          const active = roleFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-accent text-accent-fg shadow-xs"
                  : "border border-border bg-surface-solid text-text-muted hover:bg-accent hover:text-accent-fg hover:border-accent"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`font-mono text-[10px] tabular-nums ${
                  active ? "opacity-90" : "opacity-70"
                }`}
              >
                {roleCounts[tab.id]}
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
            placeholder="Search by name or email..."
            className={`${inputCls} pl-7`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "ALL" | AccountStatus)
          }
          className={selectCls}
        >
          <option value="ALL">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="PENDING">Pending</option>
          <option value="INACTIVE">Inactive</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<UsersIcon className="h-5 w-5" />}
          title="No users found"
          description="Try adjusting your search or filter selections."
        />
      ) : (
        <div className="rounded-2xl border border-border bg-surface-solid shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-text-muted">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Verified</th>
                  <th className="px-4 py-3 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((u) => {
                  const isSelf = u.id === currentUserId;
                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-surface-hover/50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-text">{u.name}</span>
                          {isSelf && <Badge tone="accent">You</Badge>}
                        </div>
                        <div className="text-xs text-text-subtle">{u.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) =>
                            onUpdateUser(u.id, { role: e.target.value as Role })
                          }
                          aria-label="User role"
                          className="rounded-none border-0 border-b border-border-strong bg-transparent px-1 py-1 text-xs text-text disabled:opacity-50 focus:border-brand focus:outline-none cursor-pointer"
                        >
                          <option value="USER">USER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Badge tone={statusTone(u.status)}>{u.status}</Badge>
                          <select
                            value={u.status}
                            disabled={isSelf}
                            onChange={(e) =>
                              onUpdateUser(u.id, {
                                status: e.target.value as AccountStatus,
                              })
                            }
                            aria-label="User status"
                            className="rounded-none border-0 border-b border-border-strong bg-transparent px-1 py-1 text-xs text-text disabled:opacity-50 focus:border-brand focus:outline-none cursor-pointer"
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="INACTIVE">INACTIVE</option>
                            <option value="SUSPENDED">SUSPENDED</option>
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateUser(u.id, { verified: !u.verified })
                          }
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                            u.verified
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300"
                              : "border-border bg-surface-muted text-text-muted hover:text-text"
                          }`}
                        >
                          {u.verified ? "Verified" : "Unverified"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-text-muted whitespace-nowrap">
                        {new Date(u.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                    </tr>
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
