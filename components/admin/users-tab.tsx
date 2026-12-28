"use client";

import { FormEvent, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  UsersIcon,
} from "@/components/icons";
import {
  Badge,
  EmptyState,
  Modal,
  Pagination,
  btnPrimaryCls,
  btnSecondaryCls,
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

export type AdminUserCreatePayload = {
  name: string;
  email: string;
  password: string;
  role: Role;
  status: AccountStatus;
  verified: boolean;
};

export type AdminUserUpdatePayload = {
  name?: string;
  email?: string;
  password?: string;
  role?: Role;
  status?: AccountStatus;
  verified?: boolean;
};

type UsersTabProps = {
  users: AdminUserRecord[];
  currentUserId?: string;
  currentUserRole?: Role;
  meta: PaginationMeta | null;
  page: number;
  onPageChange: (next: number) => void;
  onCreateUser: (payload: AdminUserCreatePayload) => Promise<boolean>;
  onUpdateUser: (
    targetId: string,
    payload: AdminUserUpdatePayload,
  ) => Promise<boolean>;
  onDeleteUser: (targetId: string) => Promise<boolean>;
};

export function UsersTab({
  users,
  currentUserId,
  currentUserRole = "ADMIN",
  meta,
  page,
  onPageChange,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
}: UsersTabProps) {
  const isSuperAdmin = currentUserRole === "SUPERADMIN";
  const isDemoAdmin = currentUserRole === "DEMO_ADMIN";
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | Role>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | AccountStatus>("ALL");

  // Create modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newRole, setNewRole] = useState<Role>("USER");
  const [newStatus, setNewStatus] = useState<AccountStatus>("ACTIVE");
  const [newVerified, setNewVerified] = useState(true);
  const [creating, setCreating] = useState(false);

  // Edit modal state
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [editRole, setEditRole] = useState<Role>("USER");
  const [editStatus, setEditStatus] = useState<AccountStatus>("ACTIVE");
  const [editVerified, setEditVerified] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation state
  const [deletingUser, setDeletingUser] = useState<AdminUserRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const roleCounts = useMemo(() => {
    let regularUsers = 0;
    let demoAdmins = 0;
    let admins = 0;
    let superadmins = 0;
    for (const u of users) {
      if (u.role === "SUPERADMIN") superadmins += 1;
      else if (u.role === "ADMIN") admins += 1;
      else if (u.role === "DEMO_ADMIN") demoAdmins += 1;
      else regularUsers += 1;
    }
    return {
      ALL: users.length,
      USER: regularUsers,
      DEMO_ADMIN: demoAdmins,
      ADMIN: admins,
      SUPERADMIN: superadmins,
    };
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

  const openCreateModal = () => {
    setNewName("");
    setNewEmail("");
    setNewPassword("");
    setShowNewPassword(false);
    setNewRole(
      isSuperAdmin && roleFilter !== "ALL" ? roleFilter : "USER",
    );
    setNewStatus("ACTIVE");
    setNewVerified(true);
    setCreateOpen(true);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim() || !newPassword) return;
    setCreating(true);
    try {
      const ok = await onCreateUser({
        name: newName.trim(),
        email: newEmail.trim().toLowerCase(),
        password: newPassword,
        role: newRole,
        status: newStatus,
        verified: newVerified,
      });
      if (ok) setCreateOpen(false);
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = (u: AdminUserRecord) => {
    setEditingUser(u);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditPassword("");
    setShowEditPassword(false);
    setEditRole(u.role);
    setEditStatus(u.status);
    setEditVerified(u.verified);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingUser || !editName.trim() || !editEmail.trim()) return;
    setSavingEdit(true);
    try {
      const isSelf = editingUser.id === currentUserId;
      const ok = await onUpdateUser(editingUser.id, {
        name: editName.trim(),
        email: editEmail.trim().toLowerCase(),
        ...(editPassword.trim() ? { password: editPassword } : {}),
        ...(isSelf
          ? {}
          : {
              ...(isSuperAdmin ? { role: editRole } : {}),
              status: editStatus,
            }),
        verified: editVerified,
      });
      if (ok) setEditingUser(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    setDeleting(true);
    try {
      const ok = await onDeleteUser(deletingUser.id);
      if (ok) setDeletingUser(null);
    } finally {
      setDeleting(false);
    }
  };

  const editingSelf = editingUser?.id === currentUserId;

  return (
    <>
      <div className="space-y-4">
        {/* Separate Users & Admins Tabs + New User Button */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "ALL", label: "All Accounts" },
                { id: "USER", label: "Users" },
                { id: "DEMO_ADMIN", label: "Demo" },
                { id: "ADMIN", label: "Admins" },
                { id: "SUPERADMIN", label: "Superadmins" },
              ] as const
            ).map((tab) => {
              const active = roleFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRoleFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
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

          <button
            type="button"
            onClick={openCreateModal}
            className={btnPrimaryCls}
          >
            <PlusIcon className="h-4 w-4" />
            New User
          </button>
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
            description="Try adjusting your search or filter selections, or create a new user."
            action={
              <button
                type="button"
                onClick={openCreateModal}
                className={btnPrimaryCls}
              >
                <PlusIcon className="h-4 w-4" />
                New User
              </button>
            }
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
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((u) => {
                    const isSelf = u.id === currentUserId;
                    const isProtectedAccount =
                      isDemoAdmin || (u.role !== "USER" && !isSuperAdmin);
                    const canManageAccount =
                      !isDemoAdmin && (isSuperAdmin || u.role === "USER");
                    const canEditRow = !isDemoAdmin && (isSelf || canManageAccount);
                    return (
                      <tr
                        key={u.id}
                        className="hover:bg-surface-hover/50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-text">
                              {u.name}
                            </span>
                            {isSelf && <Badge tone="accent">You</Badge>}
                            {u.role === "SUPERADMIN" && (
                              <Badge tone="info">Superadmin</Badge>
                            )}
                            {u.role === "DEMO_ADMIN" && (
                              <Badge tone="info">Demo Admin</Badge>
                            )}
                          </div>
                          <div className="text-xs text-text-subtle">
                            {u.email}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={u.role}
                            disabled={isSelf || !isSuperAdmin}
                            title={
                              !isSuperAdmin
                                ? "Only Superadmins can change roles"
                                : undefined
                            }
                            onChange={(e) =>
                              void onUpdateUser(u.id, {
                                role: e.target.value as Role,
                              })
                            }
                            aria-label="User role"
                            className="rounded-none border-0 border-b border-border-strong bg-transparent px-1 py-1 text-xs text-text disabled:opacity-50 focus:border-brand focus:outline-none cursor-pointer"
                          >
                            <option value="USER">USER</option>
                            <option value="DEMO_ADMIN">DEMO_ADMIN</option>
                            <option value="ADMIN">ADMIN</option>
                            <option value="SUPERADMIN">SUPERADMIN</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Badge tone={statusTone(u.status)}>
                              {u.status}
                            </Badge>
                            <select
                              value={u.status}
                              disabled={isSelf || isProtectedAccount}
                              onChange={(e) =>
                                void onUpdateUser(u.id, {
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
                            disabled={isProtectedAccount}
                            onClick={() =>
                              void onUpdateUser(u.id, { verified: !u.verified })
                            }
                            className={`rounded-md border px-2.5 py-1 text-xs font-medium capitalize transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${
                              u.verified
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300"
                                : "border-border bg-surface-muted text-text-muted hover:text-text"
                            }`}
                          >
                            {u.verified ? "Verified" : "Unverified"}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-xs text-text-muted whitespace-nowrap">
                          {new Date(u.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              aria-label={`Edit ${u.name}`}
                              disabled={!canEditRow}
                              onClick={() => openEditModal(u)}
                              className="rounded-lg p-1.5 text-text-subtle hover:bg-surface-hover hover:text-text disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${u.name}`}
                              disabled={isSelf || !canManageAccount}
                              onClick={() => setDeletingUser(u)}
                              className="rounded-lg p-1.5 text-text-subtle hover:bg-rose-500/10 hover:text-rose-500 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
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

      {/* Create User Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New User"
        subtitle="Create a customer or administrator account"
        maxWidth="max-w-md"
      >
        <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Full Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={50}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Jane Doe"
              className={inputCls}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Email Address
            </label>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="jane@nextgear.shop"
              className={inputCls}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Password (Min 8 Chars)
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                required
                minLength={8}
                maxLength={128}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className={`${inputCls} pr-14`}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-medium text-text-subtle hover:text-text cursor-pointer"
              >
                {showNewPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Role
              </label>
              <select
                value={newRole}
                disabled={!isSuperAdmin}
                onChange={(e) => setNewRole(e.target.value as Role)}
                className={`${selectCls} w-full disabled:opacity-50`}
              >
                <option value="USER">User</option>
                {isSuperAdmin && <option value="DEMO_ADMIN">Demo Admin (Read-Only)</option>}
                {isSuperAdmin && <option value="ADMIN">Admin</option>}
                {isSuperAdmin && <option value="SUPERADMIN">Superadmin</option>}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as AccountStatus)}
                className={`${selectCls} w-full`}
              >
                <option value="ACTIVE">Active</option>
                <option value="PENDING">Pending</option>
                <option value="INACTIVE">Inactive</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-text-muted cursor-pointer select-none">
            <input
              type="checkbox"
              checked={newVerified}
              onChange={(e) => setNewVerified(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-accent"
            />
            Mark email as verified
          </label>
          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className={btnSecondaryCls}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className={btnPrimaryCls}
            >
              {creating ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        open={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title="Edit User"
        subtitle={editingUser ? editingUser.email : undefined}
        maxWidth="max-w-md"
      >
        <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Full Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={50}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Email Address
            </label>
            <input
              type="email"
              required
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Reset Password (Optional)
            </label>
            <div className="relative">
              <input
                type={showEditPassword ? "text" : "password"}
                minLength={8}
                maxLength={128}
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                placeholder="Leave blank to keep current password"
                className={`${inputCls} pr-14`}
              />
              <button
                type="button"
                onClick={() => setShowEditPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-medium text-text-subtle hover:text-text cursor-pointer"
              >
                {showEditPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Role
              </label>
              <select
                value={editRole}
                disabled={editingSelf || !isSuperAdmin}
                onChange={(e) => setEditRole(e.target.value as Role)}
                className={`${selectCls} w-full disabled:opacity-50`}
              >
                <option value="USER">User</option>
                <option value="DEMO_ADMIN">Demo Admin (Read-Only)</option>
                <option value="ADMIN">Admin</option>
                <option value="SUPERADMIN">Superadmin</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-muted">
                Status
              </label>
              <select
                value={editStatus}
                disabled={editingSelf}
                onChange={(e) => setEditStatus(e.target.value as AccountStatus)}
                className={`${selectCls} w-full disabled:opacity-50`}
              >
                <option value="ACTIVE">Active</option>
                <option value="PENDING">Pending</option>
                <option value="INACTIVE">Inactive</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-text-muted cursor-pointer select-none">
            <input
              type="checkbox"
              checked={editVerified}
              onChange={(e) => setEditVerified(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-accent"
            />
            Email verified
          </label>
          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => setEditingUser(null)}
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

      {/* Delete User Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingUser)}
        title="Delete User"
        description={
          deletingUser
            ? `Are you sure you want to permanently delete "${deletingUser.name}" (${deletingUser.email})? Their profile and active sessions will be removed.`
            : ""
        }
        confirmLabel="Delete User"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeletingUser(null)}
      />
    </>
  );
}
