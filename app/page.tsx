"use client";

import Link from "next/link";
import { getSession, useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AdminShell, type AdminTab } from "@/components/admin-shell";
import { AuditTab } from "@/components/admin/audit-tab";
import { CategoriesTab } from "@/components/admin/categories-tab";
import { CouponsTab, type CouponFormPayload } from "@/components/admin/coupons-tab";
import { EmailsTab } from "@/components/admin/emails-tab";
import { OrdersTab } from "@/components/admin/orders-tab";
import { OverviewTab } from "@/components/admin/overview-tab";
import { ProductFormModal } from "@/components/admin/product-form-modal";
import { ProductsTab } from "@/components/admin/products-tab";
import {
  UsersTab,
  type AdminUserCreatePayload,
  type AdminUserUpdatePayload,
} from "@/components/admin/users-tab";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PlusIcon } from "@/components/icons";
import { AdminPageSkeleton } from "@/components/page-skeletons";
import { Badge, Modal, btnPrimaryCls, statusTone } from "@/components/ui";
import { ApiError, apiRequest } from "@/lib/api";
import { showToast } from "@/lib/toast";
import type {
  AccountStatus,
  AdminUserRecord,
  AuditLogRecord,
  Category,
  CouponRecord,
  CouponType,
  EmailRecord,
  Order,
  OrderAnalytics,
  OrderStatus,
  PaginationMeta,
  Product,
  ProductStatus,
  Role,
  UserProfile,
} from "@/lib/types";

type InventoryHistoryEntry = {
  id: string;
  actionType: "In" | "Out";
  quantityChanged: number;
  lastQuantity: number;
  newQuantity: number;
  createdAt: string;
};

type InventoryDetails = {
  id: string;
  sku: string;
  productId: string;
  quantity: number;
  histories: InventoryHistoryEntry[];
};

export default function AdminPage() {
  const { data: session, status: sessionStatus } = useSession();
  const authLoading = sessionStatus === "loading";
  const user = !session?.error ? (session?.user ?? null) : null;
  const isAdminRole =
    user?.role === "DEMO_ADMIN" ||
    user?.role === "ADMIN" ||
    user?.role === "SUPERADMIN";

  const [tab, setTab] = useState<AdminTab>("overview");
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [analytics, setAnalytics] = useState<OrderAnalytics | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [stockMap, setStockMap] = useState<Record<string, number>>({});
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderMeta, setOrderMeta] = useState<PaginationMeta | null>(null);
  const [orderPage, setOrderPage] = useState(1);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [userMeta, setUserMeta] = useState<PaginationMeta | null>(null);
  const [userPage, setUserPage] = useState(1);
  const [emails, setEmails] = useState<EmailRecord[]>([]);

  // Modals
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [defaultProductCategoryId, setDefaultProductCategoryId] = useState<
    string | null
  >(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [inventoryModal, setInventoryModal] = useState<InventoryDetails | null>(
    null,
  );
  const [customerModal, setCustomerModal] = useState<UserProfile | null>(null);

  const orderPageRef = useRef(orderPage);
  const userPageRef = useRef(userPage);
  const initialLoadedRef = useRef(false);
  orderPageRef.current = orderPage;
  userPageRef.current = userPage;

  const loadAll = useCallback(
    async (silent = false) => {
      if (!silent) setRefreshing(true);
      try {
        const [
          prodRes,
          ordRes,
          emailRes,
          usersRes,
          catRes,
          couponRes,
          analyticsRes,
          auditRes,
        ] = await Promise.all([
          apiRequest<{ data: Product[] }>("/products?limit=50", { auth: true }),
          apiRequest<{ data: Order[]; meta?: PaginationMeta }>(
            `/orders?page=${orderPageRef.current}&limit=15`,
            { auth: true },
          ),
          apiRequest<{ data?: EmailRecord[] } | EmailRecord[]>("/emails", {
            auth: true,
          }),
          apiRequest<{ data: AdminUserRecord[]; meta?: PaginationMeta }>(
            `/auth/users?page=${userPageRef.current}&limit=20`,
            { auth: true },
          ),
          apiRequest<{ data: Category[] }>("/categories").catch(() => ({
            data: [] as Category[],
          })),
          apiRequest<{ data: CouponRecord[] }>("/coupons", {
            auth: true,
          }).catch(() => ({ data: [] as CouponRecord[] })),
          apiRequest<OrderAnalytics>("/orders/analytics?days=14", {
            auth: true,
          }).catch(() => null),
          apiRequest<{ data: AuditLogRecord[] }>("/audit-logs?limit=60", {
            auth: true,
          }).catch(() => ({ data: [] as AuditLogRecord[] })),
        ]);

        const loadedProducts = prodRes.data || [];
        setProducts(loadedProducts);
        setCategories(catRes.data || []);
        setCoupons(couponRes.data || []);
        setAnalytics(analyticsRes);
        setAuditLogs(auditRes.data || []);
        setOrders(ordRes.data || []);
        setOrderMeta(ordRes.meta || null);
        setEmails(Array.isArray(emailRes) ? emailRes : emailRes.data || []);
        setUsers(usersRes.data || []);
        setUserMeta(usersRes.meta || null);

        const nextStock: Record<string, number> = {};
        for (const p of loadedProducts) {
          if (p.inventoryId && typeof p.stock === "number") {
            nextStock[p.inventoryId] = p.stock;
          }
        }
        setStockMap(nextStock);
        initialLoadedRef.current = true;
      } catch (error) {
        showToast(
          error instanceof ApiError
            ? error.message
            : "Failed to load admin data",
          "error",
        );
      } finally {
        setInitialLoading(false);
        setRefreshing(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    if (authLoading || !isAdminRole) return;
    void loadAll(true);
  }, [authLoading, isAdminRole, loadAll]);

  useEffect(() => {
    if (!initialLoadedRef.current || authLoading || !isAdminRole) return;
    let active = true;
    apiRequest<{ data: Order[]; meta?: PaginationMeta }>(
      `/orders?page=${orderPage}&limit=15`,
      { auth: true },
    )
      .then((res) => {
        if (!active) return;
        setOrders(res.data || []);
        setOrderMeta(res.meta || null);
      })
      .catch((error) => {
        if (!active) return;
        showToast(
          error instanceof ApiError ? error.message : "Failed to load orders",
          "error",
        );
      });
    return () => {
      active = false;
    };
  }, [orderPage, authLoading, isAdminRole, showToast]);

  useEffect(() => {
    if (!initialLoadedRef.current || authLoading || !isAdminRole) return;
    let active = true;
    apiRequest<{ data: AdminUserRecord[]; meta?: PaginationMeta }>(
      `/auth/users?page=${userPage}&limit=20`,
      { auth: true },
    )
      .then((res) => {
        if (!active) return;
        setUsers(res.data || []);
        setUserMeta(res.meta || null);
      })
      .catch((error) => {
        if (!active) return;
        showToast(
          error instanceof ApiError ? error.message : "Failed to load users",
          "error",
        );
      });
    return () => {
      active = false;
    };
  }, [userPage, authLoading, isAdminRole, showToast]);

  const metrics = useMemo(() => {
    const pageRevenue = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + Number(o.grandTotal), 0);
    const revenue = analytics?.totalRevenue ?? pageRevenue;
    const pendingOrders =
      analytics?.statusBreakdown?.PENDING ??
      orders.filter((o) => o.status === "PENDING").length;
    const publishedProducts = products.filter(
      (p) => p.status === "PUBLISHED",
    ).length;

    return {
      revenue,
      pendingOrders,
      totalOrders: analytics?.totalOrders ?? orderMeta?.total ?? orders.length,
      publishedProducts,
      totalProducts: products.length,
      totalUsers: userMeta?.total ?? users.length,
    };
  }, [analytics, orders, orderMeta, products, users, userMeta]);

  const handleUploadImage = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      showToast(
        "Please select an image file (JPEG, PNG, WebP, or GIF)",
        "error",
      );
      return null;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Image exceeds 5MB limit", "error");
      return null;
    }
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });
      const uploaded = await apiRequest<{ key: string; imageUrl: string }>(
        "/products/upload-image",
        {
          method: "POST",
          body: { contentType: file.type, dataBase64 },
          auth: true,
        },
      );
      showToast("Image uploaded", "success");
      return uploaded.imageUrl;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to upload image",
        "error",
      );
      return null;
    }
  };

  const handleSaveProduct = async (payload: {
    sku?: string;
    slug?: string | null;
    name: string;
    brand?: string | null;
    categoryId?: string | null;
    price: number;
    compareAtPrice?: number | null;
    imageUrl?: string | null;
    images?: string[];
    description?: string;
    status: ProductStatus;
  }) => {
    try {
      if (editingProduct) {
        await apiRequest(`/products/${editingProduct.id}`, {
          method: "PUT",
          body: payload,
          auth: true,
        });
        showToast("Product updated", "success");
      } else {
        await apiRequest("/products", {
          method: "POST",
          body: payload,
          auth: true,
        });
        showToast("Product created", "success");
      }
      await loadAll(true);
      return true;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to save product",
        "error",
      );
      return false;
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    setDeleting(true);
    try {
      await apiRequest(`/products/${deletingProduct.id}`, {
        method: "DELETE",
        auth: true,
      });
      showToast("Product deleted", "info");
      setDeletingProduct(null);
      await loadAll(true);
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to delete product",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleInitInventory = async (product: Product) => {
    try {
      await apiRequest("/inventories", {
        method: "POST",
        body: { productId: product.id, sku: product.sku, quantity: 0 },
        auth: true,
      });
      showToast(`Inventory initialized for ${product.sku}`, "success");
      await loadAll(true);
    } catch (error) {
      showToast(
        error instanceof ApiError
          ? error.message
          : "Failed to initialize inventory",
        "error",
      );
    }
  };

  const handleAdjustStock = async (
    inventoryId: string,
    actionType: "In" | "Out",
    qty: number,
  ) => {
    if (!Number.isInteger(qty) || qty <= 0) {
      showToast("Enter a positive integer quantity", "error");
      return;
    }
    try {
      await apiRequest(`/inventories/${inventoryId}`, {
        method: "PUT",
        body: { quantity: qty, actionType },
        auth: true,
      });
      showToast(
        `${actionType === "In" ? "Added +" : "Removed -"}${qty} stock`,
        "success",
      );
      await loadAll(true);
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to update stock",
        "error",
      );
    }
  };

  const handleInspectInventory = async (inventoryId: string) => {
    try {
      const details = await apiRequest<InventoryDetails>(
        `/inventories/${inventoryId}/details`,
        { auth: true },
      );
      setInventoryModal(details);
    } catch (error) {
      showToast(
        error instanceof ApiError
          ? error.message
          : "Failed to load inventory history",
        "error",
      );
    }
  };

  const handleOrderStatus = async (
    id: string,
    nextStatus: OrderStatus,
    tracking?: { carrier?: string; trackingNumber?: string },
  ) => {
    try {
      await apiRequest(`/orders/${id}/status`, {
        method: "PATCH",
        body: {
          status: nextStatus,
          ...(tracking?.carrier !== undefined
            ? { carrier: tracking.carrier || null }
            : {}),
          ...(tracking?.trackingNumber !== undefined
            ? { trackingNumber: tracking.trackingNumber || null }
            : {}),
        },
        auth: true,
      });
      showToast(
        tracking ? "Tracking saved & status updated" : `Order marked ${nextStatus}`,
        "success",
      );
      await loadAll(true);
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to update order",
        "error",
      );
    }
  };

  const handleExportOrdersCsv = async () => {
    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";
      const fetchCsv = async () => {
        const s = await getSession();
        return fetch(`${apiBase}/orders/export`, {
          headers: s?.accessToken
            ? { Authorization: `Bearer ${s.accessToken}` }
            : {},
        });
      };
      let res = await fetchCsv();
      if (res.status === 401) {
        res = await fetchCsv();
      }
      if (!res.ok) throw new Error("Failed to export orders");
      const csv = await res.text();
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nextgear-orders-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Orders CSV exported", "success");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Export failed",
        "error",
      );
    }
  };

  const handleCreateCategory = async (payload: {
    name: string;
    slug?: string;
    description?: string | null;
  }) => {
    try {
      const created = await apiRequest<Category>("/categories", {
        method: "POST",
        body: payload,
        auth: true,
      });
      showToast("Category created", "success");
      await loadAll(true);
      return created;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to create category",
        "error",
      );
      return null;
    }
  };

  const handleUpdateCategory = async (
    id: string,
    payload: {
      name: string;
      slug?: string;
      description?: string | null;
    },
  ) => {
    try {
      await apiRequest(`/categories/${id}`, {
        method: "PUT",
        body: payload,
        auth: true,
      });
      showToast("Category updated", "success");
      await loadAll(true);
      return true;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to update category",
        "error",
      );
      return false;
    }
  };

  const handleDeleteCategory = async (id: string, reassignToId?: string) => {
    try {
      const query = reassignToId
        ? `?reassignTo=${encodeURIComponent(reassignToId)}`
        : "";
      const res = await apiRequest<{ message?: string }>(
        `/categories/${id}${query}`,
        { method: "DELETE", auth: true },
      );
      showToast(res.message || "Category deleted", "info");
      await loadAll(true);
      return true;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to delete category",
        "error",
      );
      return false;
    }
  };

  const handleChangeProductCategory = async (
    productId: string,
    categoryId: string | null,
  ) => {
    try {
      await apiRequest(`/products/${productId}`, {
        method: "PUT",
        body: { categoryId },
        auth: true,
      });
      showToast(
        categoryId ? "Product category updated" : "Product moved to Uncategorized",
        "success",
      );
      await loadAll(true);
    } catch (error) {
      showToast(
        error instanceof ApiError
          ? error.message
          : "Failed to change product category",
        "error",
      );
    }
  };

  const handleCreateCoupon = async (payload: CouponFormPayload) => {
    try {
      await apiRequest("/coupons", {
        method: "POST",
        body: payload,
        auth: true,
      });
      showToast("Coupon created", "success");
      await loadAll(true);
      return true;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to create coupon",
        "error",
      );
      return false;
    }
  };

  const handleUpdateCoupon = async (id: string, payload: CouponFormPayload) => {
    try {
      await apiRequest(`/coupons/${id}`, {
        method: "PUT",
        body: payload,
        auth: true,
      });
      showToast("Coupon updated", "success");
      await loadAll(true);
      return true;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to update coupon",
        "error",
      );
      return false;
    }
  };

  const handleToggleCoupon = async (coupon: CouponRecord) => {
    try {
      await apiRequest(`/coupons/${coupon.id}`, {
        method: "PUT",
        body: { active: !coupon.active },
        auth: true,
      });
      showToast(
        coupon.active ? `Paused ${coupon.code}` : `Activated ${coupon.code}`,
        "success",
      );
      await loadAll(true);
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to update coupon",
        "error",
      );
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    try {
      await apiRequest(`/coupons/${id}`, { method: "DELETE", auth: true });
      showToast("Coupon deleted", "info");
      await loadAll(true);
      return true;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to delete coupon",
        "error",
      );
      return false;
    }
  };

  const handleViewCustomer = async (authUserId: string) => {
    try {
      const profile = await apiRequest<UserProfile>(
        `/users/${authUserId}?field=authUserId`,
        { auth: true },
      );
      setCustomerModal(profile);
    } catch (error) {
      showToast(
        error instanceof ApiError
          ? error.message
          : "Customer profile not found",
        "error",
      );
    }
  };

  const handleCreateUser = async (payload: AdminUserCreatePayload) => {
    try {
      await apiRequest("/auth/users", {
        method: "POST",
        body: payload,
        auth: true,
      });
      showToast("User created", "success");
      await loadAll(true);
      return true;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to create user",
        "error",
      );
      return false;
    }
  };

  const handleUpdateUser = async (
    targetId: string,
    payload: AdminUserUpdatePayload,
  ) => {
    try {
      await apiRequest(`/auth/users/${targetId}`, {
        method: "PATCH",
        body: payload,
        auth: true,
      });
      showToast("User updated", "success");
      await loadAll(true);
      return true;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to update user",
        "error",
      );
      return false;
    }
  };

  const handleDeleteUser = async (targetId: string) => {
    try {
      await apiRequest(`/auth/users/${targetId}`, {
        method: "DELETE",
        auth: true,
      });
      showToast("User deleted", "info");
      await loadAll(true);
      return true;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to delete user",
        "error",
      );
      return false;
    }
  };

  const handleSendEmail = async (payload: {
    recipient: string;
    subject: string;
    body: string;
  }) => {
    try {
      await apiRequest("/emails/send", {
        method: "POST",
        body: { ...payload, source: "admin-console" },
        auth: true,
      });
      showToast("Email sent", "success");
      await loadAll(true);
      return true;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to send email",
        "error",
      );
      return false;
    }
  };

  const handleDeleteEmail = async (id: string) => {
    try {
      await apiRequest(`/emails/${id}`, {
        method: "DELETE",
        auth: true,
      });
      showToast("Email deleted", "info");
      await loadAll(true);
      return true;
    } catch (error) {
      showToast(
        error instanceof ApiError ? error.message : "Failed to delete email",
        "error",
      );
      return false;
    }
  };

  if (authLoading || (isAdminRole && initialLoading)) {
    return <AdminPageSkeleton />;
  }

  if (!user || !isAdminRole) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <div className="rounded-2xl border border-border bg-surface p-8 max-w-sm w-full space-y-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            403 · Access Denied
          </div>
          <h1 className="text-lg font-semibold text-text">
            Administrator access required
          </h1>
          <Link href="/login" className={`${btnPrimaryCls} w-full`}>
            Sign in as admin
          </Link>
        </div>
      </div>
    );
  }

  const openCreateModal = (categoryId?: string | null) => {
    setEditingProduct(null);
    setDefaultProductCategoryId(categoryId ?? null);
    setProductModalOpen(true);
  };

  return (
    <>
      <AdminShell
        activeTab={tab}
        onTabChange={setTab}
        user={user}
        counts={{
          products: products.length,
          categories: categories.length,
          pendingOrders: metrics.pendingOrders,
          coupons: coupons.length,
          users: metrics.totalUsers,
          emails: emails.length,
          audit: auditLogs.length,
        }}
        onRefresh={() => void loadAll(false)}
        refreshing={refreshing}
        headerAction={
          tab === "products" || tab === "overview" ? (
            <button
              type="button"
              onClick={() => openCreateModal()}
              className={btnPrimaryCls}
            >
              <PlusIcon className="h-4 w-4" />
              <span className="hidden sm:inline">New product</span>
            </button>
          ) : undefined
        }
      >
        {tab === "overview" && (
          <OverviewTab
            metrics={metrics}
            analytics={analytics}
            orders={orders}
            products={products}
            stockMap={stockMap}
            onNavigate={setTab}
          />
        )}
        {tab === "products" && (
          <ProductsTab
            products={products}
            categories={categories}
            stockMap={stockMap}
            onOpenCreate={() => openCreateModal()}
            onEdit={(p) => {
              setEditingProduct(p);
              setDefaultProductCategoryId(null);
              setProductModalOpen(true);
            }}
            onDelete={setDeletingProduct}
            onChangeCategory={handleChangeProductCategory}
            onInitInventory={(p) => void handleInitInventory(p)}
            onAdjustStock={(id, action, qty) =>
              void handleAdjustStock(id, action, qty)
            }
            onInspectInventory={(id) => void handleInspectInventory(id)}
          />
        )}
        {tab === "categories" && (
          <CategoriesTab
            categories={categories}
            products={products}
            onCreate={handleCreateCategory}
            onUpdate={handleUpdateCategory}
            onDelete={handleDeleteCategory}
            onAddProductInCategory={(catId) => openCreateModal(catId)}
            onEditProduct={(p) => {
              setEditingProduct(p);
              setDefaultProductCategoryId(null);
              setProductModalOpen(true);
            }}
            onChangeProductCategory={handleChangeProductCategory}
          />
        )}
        {tab === "orders" && (
          <OrdersTab
            orders={orders}
            meta={orderMeta}
            page={orderPage}
            onPageChange={setOrderPage}
            onUpdateStatus={(id, s, t) => void handleOrderStatus(id, s, t)}
            onExportCsv={() => void handleExportOrdersCsv()}
            onViewCustomer={(id) => void handleViewCustomer(id)}
          />
        )}
        {tab === "coupons" && (
          <CouponsTab
            coupons={coupons}
            onCreate={handleCreateCoupon}
            onUpdate={handleUpdateCoupon}
            onToggleActive={handleToggleCoupon}
            onDelete={handleDeleteCoupon}
          />
        )}
        {tab === "users" && (
          <UsersTab
            users={users}
            currentUserId={user.id}
            currentUserRole={user.role as Role}
            meta={userMeta}
            page={userPage}
            onPageChange={setUserPage}
            onCreateUser={handleCreateUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
          />
        )}
        {tab === "emails" && (
          <EmailsTab
            emails={emails}
            onSendEmail={handleSendEmail}
            onDeleteEmail={handleDeleteEmail}
          />
        )}
        {tab === "audit" && <AuditTab logs={auditLogs} />}
      </AdminShell>

      <ProductFormModal
        open={productModalOpen}
        product={editingProduct}
        defaultCategoryId={defaultProductCategoryId}
        categories={categories}
        onClose={() => {
          setProductModalOpen(false);
          setDefaultProductCategoryId(null);
        }}
        onUploadImage={handleUploadImage}
        onSubmit={handleSaveProduct}
      />

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        title="Delete product"
        description={
          deletingProduct
            ? `Are you sure you want to permanently delete "${deletingProduct.name}" (${deletingProduct.sku})?`
            : ""
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeletingProduct(null)}
      />

      <Modal
        open={Boolean(inventoryModal)}
        onClose={() => setInventoryModal(null)}
        title="Inventory history"
        subtitle={
          inventoryModal
            ? `SKU: ${inventoryModal.sku} · Current stock: ${inventoryModal.quantity}`
            : undefined
        }
      >
        {inventoryModal &&
          (inventoryModal.histories.length === 0 ? (
            <p className="text-sm text-text-muted text-center py-6">
              No stock movements recorded yet.
            </p>
          ) : (
            <div className="rounded-xl border border-border overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface-muted/60 text-text-muted">
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2 text-right">Change</th>
                    <th className="px-3 py-2 text-right">Balance</th>
                    <th className="px-3 py-2 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-mono">
                  {inventoryModal.histories.map((h) => (
                    <tr key={h.id}>
                      <td className="px-3 py-2 font-sans">
                        <Badge tone={statusTone(h.actionType)}>
                          {h.actionType}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums text-text">
                        {h.actionType === "In" ? "+" : "-"}
                        {h.quantityChanged}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums text-text-muted">
                        {h.lastQuantity} →{" "}
                        <strong className="text-text">{h.newQuantity}</strong>
                      </td>
                      <td className="px-3 py-2 text-right text-text-subtle">
                        {new Date(h.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
      </Modal>

      <Modal
        open={Boolean(customerModal)}
        onClose={() => setCustomerModal(null)}
        title="Customer profile"
        maxWidth="max-w-md"
      >
        {customerModal && (
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium text-text-subtle">Name</dt>
              <dd className="text-text font-medium">{customerModal.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-text-subtle">Email</dt>
              <dd className="font-mono text-xs text-text">
                {customerModal.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-text-subtle">Phone</dt>
              <dd className="text-text">
                {customerModal.phone || "Not provided"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-text-subtle">Address</dt>
              <dd className="text-text">
                {customerModal.address || "Not provided"}
              </dd>
            </div>
          </dl>
        )}
      </Modal>
    </>
  );
}
