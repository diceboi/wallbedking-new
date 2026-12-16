"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  IconUsers,
  IconShieldLock,
  IconUserCheck,
  IconMailCheck,
  IconSearch,
  IconRefresh,
  IconCheck,
  IconAlertCircle,
  IconDatabase,
  IconCopy,
  IconLoader2,
  IconShield,
  IconShoppingBag,
  IconCalendar,
  IconClock,
  IconHome,
  IconCube,
  IconPlus,
  IconTrash,
  IconEdit,
  IconExternalLink,
  IconBuildingStore,
  IconBriefcase,
} from "@tabler/icons-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { AdminTradeApplicationsTab } from "@/components/admin/AdminTradeApplicationsTab";

const USERS_PAGE_SIZE = 20;
import {
  WHOLESALE_MARKETS,
  WHOLESALE_TIER_TYPES,
  formatWholesaleRoleKey,
} from "@/lib/wholesale-constants";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [userStats, setUserStats] = useState({
    totalCount: 0,
    adminCount: 0,
    wholesaleCount: 0,
    customerCount: 0,
    verifiedCount: 0,
  });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: USERS_PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("users"); // 'users' | 'trade_applications'
  const [tradeStats, setTradeStats] = useState({ total: 0, pending: 0 });
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all"); // 'all' | 'admin' | 'wholesale' | 'customer'
  const [hasProfilesTable, setHasProfilesTable] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [message, setMessage] = useState(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);

  // Address modal states for admin
  const [selectedUserForAddresses, setSelectedUserForAddresses] = useState(null);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [addressForm, setAddressForm] = useState({
    id: "",
    name: "Home",
    recipient: "",
    street: "",
    apartment: "",
    city: "",
    postcode: "",
    country: "United Kingdom",
    phone: "",
    isDefault: false,
  });
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressModalError, setAddressModalError] = useState("");

  // 3D Designs modal state for admin
  const [selectedUserForConfigs, setSelectedUserForConfigs] = useState(null);

  // Wholesale partner modal state
  const [selectedUserForWholesale, setSelectedUserForWholesale] = useState(null);
  const [wholesaleForm, setWholesaleForm] = useState({
    wholesaleMarket: "en",
    wholesaleTier: "",
    wholesaleDiscountOverride: "",
    companyName: "",
    vatNumber: "",
  });
  const [wholesaleSaving, setWholesaleSaving] = useState(false);

  const handleOpenWholesaleModal = (u) => {
    setSelectedUserForWholesale(u);
    setWholesaleForm({
      wholesaleMarket: u.wholesaleMarket || "en",
      wholesaleTier: u.wholesaleTier || "",
      wholesaleDiscountOverride:
        u.wholesaleDiscountOverride !== null && u.wholesaleDiscountOverride !== undefined
          ? String(u.wholesaleDiscountOverride)
          : "",
      companyName: u.companyName || "",
      vatNumber: u.vatNumber || "",
    });
  };

  const handleSaveWholesale = async (e) => {
    e.preventDefault();
    if (!selectedUserForWholesale) return;
    setWholesaleSaving(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUserForWholesale.id,
          wholesaleMarket: wholesaleForm.wholesaleTier ? wholesaleForm.wholesaleMarket : null,
          wholesaleTier: wholesaleForm.wholesaleTier || null,
          wholesaleDiscountOverride:
            wholesaleForm.wholesaleDiscountOverride === ""
              ? null
              : Number(wholesaleForm.wholesaleDiscountOverride),
          companyName: wholesaleForm.companyName,
          vatNumber: wholesaleForm.vatNumber,
        }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUsers((prev) =>
          prev.map((item) =>
            item.id === selectedUserForWholesale.id
              ? {
                  ...item,
                  role: data.user.role || item.role,
                  wholesaleTier: data.user.wholesaleTier,
                  wholesaleMarket: data.user.wholesaleMarket,
                  wholesaleDiscountOverride: data.user.wholesaleDiscountOverride,
                  companyName: data.user.companyName,
                  vatNumber: data.user.vatNumber,
                }
              : item
          )
        );
        setMessage({
          type: "success",
          text: `Wholesale access updated for ${selectedUserForWholesale.email}.`,
        });
        setSelectedUserForWholesale(null);
      } else {
        setMessage({ type: "error", text: data.error || "Failed to update wholesale access." });
      }
    } catch {
      setMessage({ type: "error", text: "Network error updating wholesale access." });
    } finally {
      setWholesaleSaving(false);
    }
  };

  // Debounce search input before triggering server-side user query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 260);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetch("/api/admin/trade-applications", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.stats) {
          setTradeStats(data.stats);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [page, roleFilter, debouncedSearch]);

  const fetchUsers = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const url = new URL("/api/admin/users", window.location.origin);
      url.searchParams.set("page", String(page));
      url.searchParams.set("pageSize", String(USERS_PAGE_SIZE));
      if (roleFilter !== "all") url.searchParams.set("role", roleFilter);
      if (debouncedSearch) url.searchParams.set("search", debouncedSearch);

      const res = await fetch(url.toString(), { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        setUsers(data.users);
        setHasProfilesTable(!!data.hasProfilesTable);
        if (data.stats) setUserStats(data.stats);
        if (data.pagination) {
          setPagination(data.pagination);
        } else {
          setPagination({
            page,
            pageSize: USERS_PAGE_SIZE,
            total: data.users.length,
            totalPages: 1,
          });
        }
      } else {
        setMessage({ type: "error", text: data.error || "Failed to load users." });
      }
    } catch {
      setMessage({ type: "error", text: "Network error loading users." });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRole = async (user) => {
    const nextRole = user.role === "admin" ? "customer" : "admin";
    const confirmText =
      nextRole === "admin"
        ? `Grant Administrator privileges to ${user.email}?`
        : `Remove Administrator privileges from ${user.email} and switch to Customer?`;

    if (!window.confirm(confirmText)) return;

    setUpdatingUserId(user.id);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, role: nextRole }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u))
        );
        setMessage({
          type: "success",
          text: `Role for ${user.email} updated to ${nextRole.toUpperCase()}.`,
        });
        setTimeout(() => setMessage(null), 4000);
      } else {
        setMessage({ type: "error", text: data.error || "Failed to update role." });
      }
    } catch {
      setMessage({ type: "error", text: "Error communicating with server." });
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Open Addresses Modal
  const handleOpenAddressesModal = (u) => {
    setSelectedUserForAddresses(u);
    setIsEditingAddress(false);
    setAddressModalError("");
  };

  // Open Add Address Form inside Modal
  const handleOpenAddAddressForm = () => {
    setAddressForm({
      id: "",
      name: "Home",
      recipient: selectedUserForAddresses?.fullName || "",
      street: "",
      apartment: "",
      city: "",
      postcode: "",
      country: "United Kingdom",
      phone: selectedUserForAddresses?.phone || "",
      isDefault: !selectedUserForAddresses?.addresses?.length,
    });
    setAddressModalError("");
    setIsEditingAddress(true);
  };

  // Open Edit Address Form inside Modal
  const handleOpenEditAddressForm = (addr) => {
    setAddressForm({
      id: addr.id || "",
      name: addr.name || "Home",
      recipient: addr.recipient || "",
      street: addr.street || "",
      apartment: addr.apartment || "",
      city: addr.city || "",
      postcode: addr.postcode || "",
      country: addr.country || "United Kingdom",
      phone: addr.phone || "",
      isDefault: !!addr.isDefault,
    });
    setAddressModalError("");
    setIsEditingAddress(true);
  };

  // Save Address submission (Admin)
  const handleSaveAddressSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUserForAddresses) return;
    if (!addressForm.recipient.trim() || !addressForm.street.trim() || !addressForm.city.trim()) {
      setAddressModalError("Please fill in recipient, street, and city.");
      return;
    }

    setAddressSaving(true);
    setAddressModalError("");

    const currentAddresses = Array.isArray(selectedUserForAddresses.addresses)
      ? [...selectedUserForAddresses.addresses]
      : [];

    const isNew = !addressForm.id;
    const addressId = addressForm.id || `addr-${Date.now()}`;
    const shouldBeDefault = addressForm.isDefault || currentAddresses.length === 0;

    let updatedAddresses;
    if (isNew) {
      const newAddr = {
        ...addressForm,
        id: addressId,
        isDefault: shouldBeDefault,
        createdAt: new Date().toISOString(),
      };
      if (shouldBeDefault) {
        updatedAddresses = [newAddr, ...currentAddresses.map((a) => ({ ...a, isDefault: false }))];
      } else {
        updatedAddresses = [...currentAddresses, newAddr];
      }
    } else {
      updatedAddresses = currentAddresses.map((a) => {
        if (a.id === addressId) {
          return {
            ...a,
            ...addressForm,
            id: addressId,
            isDefault: shouldBeDefault,
            updatedAt: new Date().toISOString(),
          };
        }
        return shouldBeDefault ? { ...a, isDefault: false } : a;
      });
    }

    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUserForAddresses.id,
          addresses: updatedAddresses,
        }),
      });
      const data = await res.json();
      if (data.success) {
        // Update local users state
        setUsers((prev) =>
          prev.map((u) =>
            u.id === selectedUserForAddresses.id ? { ...u, addresses: updatedAddresses } : u
          )
        );
        setSelectedUserForAddresses((prev) =>
          prev ? { ...prev, addresses: updatedAddresses } : null
        );
        setIsEditingAddress(false);
      } else {
        setAddressModalError(data.error || "Failed to update address in database.");
      }
    } catch {
      setAddressModalError("Network error while saving address.");
    } finally {
      setAddressSaving(false);
    }
  };

  // Delete Address for user (Admin)
  const handleDeleteAddressForUser = async (addressId) => {
    if (!window.confirm("Remove this delivery address from the user profile?")) return;
    if (!selectedUserForAddresses) return;

    const currentAddresses = Array.isArray(selectedUserForAddresses.addresses)
      ? [...selectedUserForAddresses.addresses]
      : [];

    const updatedAddresses = currentAddresses.filter((a) => a.id !== addressId);

    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUserForAddresses.id,
          addresses: updatedAddresses,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === selectedUserForAddresses.id ? { ...u, addresses: updatedAddresses } : u
          )
        );
        setSelectedUserForAddresses((prev) =>
          prev ? { ...prev, addresses: updatedAddresses } : null
        );
      }
    } catch (err) {
      console.error("Delete address error:", err);
    }
  };

  // Server returns the filtered & paginated 20 users for the current page
  const filteredUsers = users;

  // True full-database summary counts
  const { totalCount, adminCount, wholesaleCount, customerCount, verifiedCount } = userStats;

  const sqlSchema = `-- ============================================================
-- WALLBEDKING SUPABASE RBAC & USER ROLES SCHEMA
-- Table: public.profiles
-- Run this in Supabase SQL Editor to enable database-enforced roles
-- ============================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer', 'staff')),
  avatar_url TEXT,
  addresses JSONB DEFAULT '[]'::jsonb,
  saved_configs JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles (role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles (email);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Users can update own details" ON public.profiles;
CREATE POLICY "Users can update own details"
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Service role full access on profiles" ON public.profiles;
CREATE POLICY "Service role full access on profiles"
  ON public.profiles FOR ALL TO service_role
  USING (true) WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  assigned_role TEXT := 'customer';
BEGIN
  IF NEW.email = 'diceboii13@gmail.com' OR (NEW.raw_user_meta_data->>'role') = 'admin' THEN
    assigned_role := 'admin';
  END IF;

  INSERT INTO public.profiles (
    id, email, full_name, role, addresses, saved_configs, created_at, updated_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    assigned_role,
    COALESCE(NEW.raw_user_meta_data->'addresses', '[]'::jsonb),
    COALESCE(NEW.raw_user_meta_data->'saved_configs', '[]'::jsonb),
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.profiles.full_name),
    role = CASE WHEN EXCLUDED.role = 'admin' THEN 'admin' ELSE public.profiles.role END,
    updated_at = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

INSERT INTO public.profiles (
  id, email, full_name, role, addresses, saved_configs, created_at, updated_at
)
SELECT
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
  CASE
    WHEN u.email = 'diceboii13@gmail.com' THEN 'admin'
    WHEN (u.raw_user_meta_data->>'role') = 'admin' THEN 'admin'
    ELSE 'customer'
  END AS role,
  COALESCE(u.raw_user_meta_data->'addresses', '[]'::jsonb),
  COALESCE(u.raw_user_meta_data->'saved_configs', '[]'::jsonb),
  u.created_at,
  NOW()
FROM auth.users u
ON CONFLICT (id) DO UPDATE
SET email = EXCLUDED.email, role = EXCLUDED.role, updated_at = NOW();

-- Trade Partner Applications (from /trade Hub)
CREATE TABLE IF NOT EXISTS public.trade_applications (
  id BIGSERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  company_name TEXT DEFAULT '',
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  partner_type TEXT DEFAULT 'fitter_installer',
  location TEXT DEFAULT '',
  message TEXT DEFAULT '',
  details JSONB DEFAULT '{}'::jsonb,
  locale TEXT DEFAULT 'en',
  status TEXT DEFAULT 'pending',
  admin_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trade_applications_status ON public.trade_applications (status);
CREATE INDEX IF NOT EXISTS idx_trade_applications_email ON public.trade_applications (email);
ALTER TABLE public.trade_applications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access on trade_applications" ON public.trade_applications;
CREATE POLICY "Service role full access on trade_applications"
  ON public.trade_applications FOR ALL TO service_role
  USING (true) WITH CHECK (true);`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sqlSchema);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <AdminPageHeader
        badge="Customer, Trade & Access Management"
        title="Users & Trade Partners"
        count={activeTab === "users" ? totalCount : tradeStats.total}
        description="Manage registered store customers, wholesale partners, administrator roles, and incoming Trade Hub applications."
        actions={
          <>
            <button
              type="button"
              onClick={() => setShowSqlModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-wbk-lightgrey hover:border-wbk-black text-wbk-black text-xs font-medium rounded-full cursor-pointer transition-colors shadow-2xs"
            >
              <IconDatabase size={15} className="text-wbk-gold" />
              <span>Supabase Schema</span>
            </button>

            <button
              type="button"
              onClick={fetchUsers}
              disabled={loading}
              className="p-2.5 bg-white border border-wbk-lightgrey hover:border-wbk-black text-wbk-black rounded-full transition-colors cursor-pointer shadow-2xs"
              title="Refresh users"
            >
              <IconRefresh size={16} className={loading ? "animate-spin" : ""} />
            </button>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-1.5 bg-[#F4F2F0] p-1 border border-wbk-lightgrey/80 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "users"
                ? "bg-wbk-black text-white shadow-2xs"
                : "text-wbk-brown hover:text-wbk-black"
            }`}
          >
            <IconUsers size={15} />
            <span>Registered Users ({totalCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("trade_applications")}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "trade_applications"
                ? "bg-wbk-black text-white shadow-2xs"
                : "text-wbk-brown hover:text-wbk-black"
            }`}
          >
            <IconBriefcase size={15} />
            <span>Trade Applications ({tradeStats.total})</span>
            {tradeStats.pending > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-wbk-gold text-wbk-black leading-none">
                {tradeStats.pending} new
              </span>
            )}
          </button>
        </div>
      </AdminPageHeader>

      {activeTab === "trade_applications" ? (
        <AdminTradeApplicationsTab
          users={users}
          onOpenWholesaleModal={handleOpenWholesaleModal}
          onOpenSqlModal={() => setShowSqlModal(true)}
          onStatsChange={setTradeStats}
        />
      ) : (
        <>

      {/* Alert message */}
      {message && (
        <div
          className={`p-4 text-xs flex items-center gap-2 border ${
            message.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          {message.type === "error" ? (
            <IconAlertCircle size={16} className="shrink-0 text-red-500" />
          ) : (
            <IconCheck size={16} className="shrink-0 text-emerald-600" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-wbk-lightgrey/80 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-wbk-brown">
            <span className="text-[11px] uppercase font-semibold tracking-wider">Total Users</span>
            <IconUsers size={18} />
          </div>
          <div className="text-2xl font-semibold text-wbk-black">{totalCount}</div>
          <p className="text-[10px] text-wbk-brown">All registered store accounts</p>
        </div>

        <div className="p-4 bg-white border border-wbk-lightgrey/80 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-wbk-gold">
            <span className="text-[11px] uppercase font-semibold tracking-wider text-wbk-black">Administrators</span>
            <IconShieldLock size={18} />
          </div>
          <div className="text-2xl font-semibold text-wbk-black">{adminCount}</div>
          <p className="text-[10px] text-wbk-brown">Full dashboard & product access</p>
        </div>

        <div className="p-4 bg-white border border-wbk-lightgrey/80 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-wbk-brown">
            <span className="text-[11px] uppercase font-semibold tracking-wider">Customers</span>
            <IconUserCheck size={18} />
          </div>
          <div className="text-2xl font-semibold text-wbk-black">{customerCount}</div>
          <p className="text-[10px] text-wbk-brown">Purchasing customers</p>
        </div>

        <div className="p-4 bg-white border border-wbk-lightgrey/80 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-[11px] uppercase font-semibold tracking-wider text-wbk-black">Email Verified</span>
            <IconMailCheck size={18} />
          </div>
          <div className="text-2xl font-semibold text-wbk-black">{verifiedCount}</div>
          <p className="text-[10px] text-wbk-brown">Confirmed email addresses</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white border border-wbk-lightgrey/80 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <IconSearch
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-wbk-brown pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or user ID..."
            className="w-full h-10 pl-9 pr-3 text-xs bg-[#FBF9F8] border border-wbk-lightgrey focus:border-wbk-black focus:outline-none transition-colors"
          />
        </div>

        {/* Role Filters */}
        <div className="flex items-center gap-1.5 bg-[#F4F2F0] p-1 border border-wbk-lightgrey/80">
          <button
            type="button"
            onClick={() => {
              setRoleFilter("all");
              setPage(1);
            }}
            className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              roleFilter === "all"
                ? "bg-white text-wbk-black shadow-2xs"
                : "text-wbk-brown hover:text-wbk-black"
            }`}
          >
            All ({totalCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setRoleFilter("admin");
              setPage(1);
            }}
            className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              roleFilter === "admin"
                ? "bg-white text-wbk-black shadow-2xs"
                : "text-wbk-brown hover:text-wbk-black"
            }`}
          >
            Admins ({adminCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setRoleFilter("wholesale");
              setPage(1);
            }}
            className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              roleFilter === "wholesale"
                ? "bg-white text-wbk-black shadow-2xs"
                : "text-wbk-brown hover:text-wbk-black"
            }`}
          >
            Wholesale ({wholesaleCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setRoleFilter("customer");
              setPage(1);
            }}
            className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              roleFilter === "customer"
                ? "bg-white text-wbk-black shadow-2xs"
                : "text-wbk-brown hover:text-wbk-black"
            }`}
          >
            Customers ({customerCount})
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-wbk-lightgrey/80 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <IconLoader2 size={28} className="animate-spin text-wbk-gold mx-auto" />
            <p className="text-xs text-wbk-brown">Loading registered users from Supabase...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <IconUsers size={32} className="text-wbk-brown/40 mx-auto" />
            <p className="text-sm font-semibold text-wbk-black">No users found</p>
            <p className="text-xs text-wbk-brown">Try modifying your search or role filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F5] border-b border-wbk-lightgrey/80 text-[10px] uppercase tracking-wider text-wbk-brown">
                <tr>
                  <th className="py-3 px-4 sm:px-6">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Data Assets</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wbk-lightgrey/60">
                {filteredUsers.map((u) => {
                  const initial = (u.fullName?.[0] || u.email?.[0] || "U").toUpperCase();
                  const isAdmin = u.role === "admin";
                  const isUpdating = updatingUserId === u.id;
                  const addressCount = Array.isArray(u.addresses) ? u.addresses.length : 0;
                  const configCount = Array.isArray(u.savedConfigs) ? u.savedConfigs.length : 0;

                  const formattedDate = u.createdAt
                    ? new Date(u.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "—";

                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-[#FCFBF9] transition-colors"
                    >
                      {/* User Column */}
                      <td className="py-3.5 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-xs shrink-0 ${
                              isAdmin
                                ? "bg-wbk-black text-wbk-gold border border-wbk-gold/30"
                                : "bg-[#F0EEEB] text-wbk-black border border-wbk-lightgrey"
                            }`}
                          >
                            {initial}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-wbk-black truncate flex items-center gap-1.5">
                              <span>{u.fullName}</span>
                              {isAdmin && (
                                <span className="inline-block px-1.5 py-0.2 rounded bg-wbk-black text-wbk-gold text-[9px] uppercase tracking-wider font-semibold">
                                  Staff
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-wbk-brown truncate">
                              {u.email}
                            </div>
                            {u.phone && (
                              <div className="text-[10px] text-wbk-brown/80 truncate">
                                Tel: {u.phone}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col items-start gap-1">
                          {isAdmin ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-wbk-black text-wbk-gold font-semibold text-[10px] uppercase tracking-wider border border-wbk-gold/40 shadow-2xs">
                              <IconShield size={12} className="text-wbk-gold" />
                              <span>Admin</span>
                            </span>
                          ) : u.wholesaleTier ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-900 font-semibold text-[10px] uppercase tracking-wider border border-emerald-200">
                              <IconBuildingStore size={12} className="text-emerald-700" />
                              <span>{formatWholesaleRoleKey(u.wholesaleMarket || "en", u.wholesaleTier)}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F4F2F0] text-wbk-black text-[10px] uppercase tracking-wider border border-wbk-lightgrey font-medium">
                              <IconShoppingBag size={12} className="text-wbk-brown" />
                              <span>Customer</span>
                            </span>
                          )}
                          {u.companyName && (
                            <span className="text-[10px] text-wbk-brown truncate max-w-[160px]">
                              {u.companyName}
                              {u.wholesaleDiscountOverride !== null && u.wholesaleDiscountOverride !== undefined
                                ? ` (-${u.wholesaleDiscountOverride}%)`
                                : ""}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Data Assets (Addresses & 3D Configs) */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenAddressesModal(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-wbk-lightgrey hover:border-wbk-black bg-white text-[11px] font-medium transition-colors cursor-pointer"
                            title="View / Edit delivery addresses"
                          >
                            <IconHome size={13} className="text-wbk-gold" />
                            <span>{addressCount} Addr</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedUserForConfigs(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-wbk-lightgrey hover:border-wbk-black bg-white text-[11px] font-medium transition-colors cursor-pointer"
                            title="View saved 3D designs"
                          >
                            <IconCube size={13} className="text-wbk-brown" />
                            <span>{configCount} 3D</span>
                          </button>
                        </div>
                      </td>

                      {/* Email Status */}
                      <td className="py-3.5 px-4">
                        {u.emailConfirmed ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                            <IconCheck size={14} className="text-emerald-600" />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-medium">
                            <IconClock size={14} className="text-amber-600" />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>

                      {/* Created At */}
                      <td className="py-3.5 px-4 text-wbk-brown text-[11px]">
                        <div className="flex items-center gap-1.5">
                          <IconCalendar size={13} className="text-wbk-brown/70" />
                          <span>{formattedDate}</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenWholesaleModal(u)}
                            className={`px-2.5 py-1.5 rounded-full text-[11px] font-medium tracking-wide transition-colors cursor-pointer border ${
                              u.wholesaleTier
                                ? "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                                : "border-wbk-lightgrey bg-white text-wbk-black hover:border-wbk-black"
                            }`}
                            title="Configure B2B Wholesale tier, market, and discount"
                          >
                            {u.wholesaleTier ? "Edit B2B" : "B2B"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleRole(u)}
                            disabled={isUpdating}
                            className={`px-3 py-1.5 rounded-full text-[11px] font-medium tracking-wide transition-colors cursor-pointer disabled:opacity-50 ${
                              isAdmin
                                ? "border border-red-200 text-red-700 hover:bg-red-50"
                                : "bg-wbk-black text-white hover:bg-wbk-green"
                            }`}
                          >
                          {isUpdating ? (
                            <span className="inline-flex items-center gap-1">
                              <IconLoader2 size={12} className="animate-spin" />
                              <span>Saving...</span>
                            </span>
                          ) : isAdmin ? (
                            <span>Demote to Customer</span>
                          ) : (
                            <span>Make Admin</span>
                          )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <AdminPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.total}
          pageSize={USERS_PAGE_SIZE}
          itemLabel="users"
          loading={loading}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </div>

      {/* Supabase Status Banner */}
      <div className="p-5 bg-white border border-wbk-lightgrey/80 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-wbk-gold/15 border border-wbk-gold/30 flex items-center justify-center shrink-0 mt-0.5">
            <IconDatabase size={18} className="text-wbk-gold" />
          </div>
          <div>
            <h4 className="font-poppins text-xs font-semibold uppercase tracking-wider text-wbk-black">
              Supabase Integration Status:{" "}
              <span className={hasProfilesTable ? "text-emerald-700" : "text-amber-700 font-bold"}>
                {hasProfilesTable ? "public.profiles Active" : "auth.users metadata Mode"}
              </span>
            </h4>
            <p className="text-[11px] text-wbk-brown mt-0.5 leading-relaxed">
              Roles, delivery addresses, and saved 3D configurations are automatically stored and synchronized in Supabase.
              To inspect or edit them in the <strong>Supabase Table Editor</strong> spreadsheet, execute the SQL schema.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSqlModal(true)}
          className="px-4 py-2 bg-[#F4F2F0] hover:bg-wbk-black hover:text-white text-wbk-black text-xs font-medium uppercase tracking-wider transition-colors rounded-full cursor-pointer shrink-0"
        >
          View SQL Script
        </button>
      </div>
        </>
      )}

      {/* User Delivery Addresses Modal (Admin) */}
      {selectedUserForAddresses && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-wbk-black/60 backdrop-blur-xs">
          <div className="bg-white max-w-xl w-full p-6 shadow-2xl border border-wbk-lightgrey space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between pb-3 border-b border-wbk-lightgrey">
              <div>
                <div className="flex items-center gap-2">
                  <IconHome size={20} className="text-wbk-gold" />
                  <h3 className="font-poppins text-lg font-semibold text-wbk-black">
                    Delivery Addresses
                  </h3>
                </div>
                <p className="text-xs text-wbk-brown">
                  Customer: <strong>{selectedUserForAddresses.fullName}</strong> ({selectedUserForAddresses.email})
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUserForAddresses(null)}
                className="w-7 h-7 flex items-center justify-center text-wbk-brown hover:text-wbk-black cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            {addressModalError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs">
                {addressModalError}
              </div>
            )}

            {isEditingAddress ? (
              /* Inline Address Form for Admin */
              <form onSubmit={handleSaveAddressSubmit} className="space-y-4 text-xs bg-[#FBF9F8] p-4 border border-wbk-lightgrey">
                <div className="flex items-center justify-between pb-2 border-b border-wbk-lightgrey/80 font-semibold uppercase tracking-wider text-wbk-black">
                  <span>{addressForm.id ? "Edit Delivery Address" : "Add New Delivery Address"}</span>
                  <button
                    type="button"
                    onClick={() => setIsEditingAddress(false)}
                    className="text-wbk-brown hover:text-wbk-black text-xs underline cursor-pointer"
                  >
                    Back to addresses list
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-wbk-black mb-1">
                      Label (e.g. Home, Office)
                    </label>
                    <input
                      type="text"
                      required
                      value={addressForm.name}
                      onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                      className="w-full h-9 px-2.5 bg-white border border-wbk-lightgrey text-wbk-black focus:outline-none focus:border-wbk-black transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-wbk-black mb-1">
                      Recipient Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={addressForm.recipient}
                      onChange={(e) => setAddressForm({ ...addressForm, recipient: e.target.value })}
                      className="w-full h-9 px-2.5 bg-white border border-wbk-lightgrey text-wbk-black focus:outline-none focus:border-wbk-black transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-wbk-black mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    required
                    value={addressForm.street}
                    onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                    className="w-full h-9 px-2.5 bg-white border border-wbk-lightgrey text-wbk-black focus:outline-none focus:border-wbk-black transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-wbk-black mb-1">
                      Apartment / Unit
                    </label>
                    <input
                      type="text"
                      value={addressForm.apartment}
                      onChange={(e) => setAddressForm({ ...addressForm, apartment: e.target.value })}
                      className="w-full h-9 px-2.5 bg-white border border-wbk-lightgrey text-wbk-black focus:outline-none focus:border-wbk-black transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-wbk-black mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      className="w-full h-9 px-2.5 bg-white border border-wbk-lightgrey text-wbk-black focus:outline-none focus:border-wbk-black transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-wbk-black mb-1">
                      Postcode
                    </label>
                    <input
                      type="text"
                      required
                      value={addressForm.postcode}
                      onChange={(e) => setAddressForm({ ...addressForm, postcode: e.target.value })}
                      className="w-full h-9 px-2.5 bg-white border border-wbk-lightgrey text-wbk-black focus:outline-none focus:border-wbk-black transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-wbk-black mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      required
                      value={addressForm.country}
                      onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                      className="w-full h-9 px-2.5 bg-white border border-wbk-lightgrey text-wbk-black focus:outline-none focus:border-wbk-black transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-wbk-black mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                    className="w-full h-9 px-2.5 bg-white border border-wbk-lightgrey text-wbk-black focus:outline-none focus:border-wbk-black transition-colors"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="adminDefaultAddr"
                    checked={addressForm.isDefault}
                    onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                    className="w-4 h-4 text-wbk-black border-wbk-lightgrey rounded focus:ring-wbk-black cursor-pointer"
                  />
                  <label htmlFor="adminDefaultAddr" className="text-xs text-wbk-black cursor-pointer select-none">
                    Default shipping address for this customer
                  </label>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-wbk-lightgrey/80">
                  <button
                    type="button"
                    onClick={() => setIsEditingAddress(false)}
                    className="px-3.5 py-2 text-xs text-wbk-brown hover:text-wbk-black cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={addressSaving}
                    className="px-5 py-2 bg-wbk-black text-white text-xs font-medium uppercase tracking-wider hover:bg-wbk-green transition-colors rounded-full cursor-pointer disabled:opacity-60 flex items-center gap-1"
                  >
                    {addressSaving ? (
                      <>
                        <IconLoader2 size={14} className="animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>Save Address</span>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              /* Address List inside Modal */
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-wbk-black uppercase tracking-wider">
                    Saved Addresses ({selectedUserForAddresses.addresses?.length || 0})
                  </span>
                  <button
                    type="button"
                    onClick={handleOpenAddAddressForm}
                    className="flex items-center gap-1 px-3 py-1.5 bg-wbk-black text-white hover:bg-wbk-green text-xs font-medium uppercase tracking-wider rounded-full transition-colors cursor-pointer"
                  >
                    <IconPlus size={14} />
                    <span>Add Address</span>
                  </button>
                </div>

                {(!selectedUserForAddresses.addresses || selectedUserForAddresses.addresses.length === 0) ? (
                  <div className="p-8 text-center text-xs text-wbk-brown border border-dashed border-wbk-lightgrey bg-[#FBF9F8]">
                    No addresses registered for this customer yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedUserForAddresses.addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="p-3.5 bg-[#FBF9F8] border border-wbk-lightgrey flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <strong className="text-wbk-black font-semibold">{addr.recipient}</strong>
                            <span className="text-[10px] text-wbk-brown px-1.5 py-0.5 bg-white border border-wbk-lightgrey rounded">
                              {addr.name || "Home"}
                            </span>
                            {addr.isDefault && (
                              <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 bg-wbk-black text-wbk-gold rounded-full">
                                Default
                              </span>
                            )}
                          </div>
                          <div className="text-wbk-brown">
                            {addr.street} {addr.apartment && `, ${addr.apartment}`} • {addr.city}, {addr.postcode} • {addr.country}
                          </div>
                          {addr.phone && (
                            <div className="text-[11px] text-wbk-brown/80">
                              Tel: {addr.phone}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenEditAddressForm(addr)}
                            className="p-1.5 text-wbk-brown hover:text-wbk-black hover:bg-white rounded cursor-pointer border border-transparent hover:border-wbk-lightgrey transition-colors"
                            title="Edit address"
                          >
                            <IconEdit size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddressForUser(addr.id)}
                            className="p-1.5 text-wbk-brown hover:text-red-600 hover:bg-white rounded cursor-pointer border border-transparent hover:border-wbk-lightgrey transition-colors"
                            title="Delete address"
                          >
                            <IconTrash size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="pt-3 border-t border-wbk-lightgrey flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedUserForAddresses(null)}
                className="px-5 py-2 bg-wbk-black text-white text-xs font-medium uppercase tracking-wider hover:bg-wbk-green transition-colors rounded-full cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Saved 3D Designs Modal (Admin) */}
      {selectedUserForConfigs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-wbk-black/60 backdrop-blur-xs">
          <div className="bg-white max-w-xl w-full p-6 shadow-2xl border border-wbk-lightgrey space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between pb-3 border-b border-wbk-lightgrey">
              <div>
                <div className="flex items-center gap-2">
                  <IconCube size={20} className="text-wbk-gold" />
                  <h3 className="font-poppins text-lg font-semibold text-wbk-black">
                    Saved 3D Configurations
                  </h3>
                </div>
                <p className="text-xs text-wbk-brown">
                  Customer: <strong>{selectedUserForConfigs.fullName}</strong> ({selectedUserForConfigs.email})
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUserForConfigs(null)}
                className="w-7 h-7 flex items-center justify-center text-wbk-brown hover:text-wbk-black cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            {(!selectedUserForConfigs.savedConfigs || selectedUserForConfigs.savedConfigs.length === 0) ? (
              <div className="p-8 text-center text-xs text-wbk-brown border border-dashed border-wbk-lightgrey bg-[#FBF9F8]">
                This customer has not saved any 3D furniture designs yet.
              </div>
            ) : (
              <div className="space-y-3">
                {selectedUserForConfigs.savedConfigs.map((cfg) => {
                  const formattedDate = cfg.createdAt
                    ? new Date(cfg.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "Recent";

                  return (
                    <div
                      key={cfg.id}
                      className="p-3.5 bg-[#FBF9F8] border border-wbk-lightgrey flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 bg-white border border-wbk-lightgrey/70 p-1 flex items-center justify-center shrink-0">
                          {cfg.thumbnail && (
                            <Image
                              src={cfg.thumbnail}
                              alt={cfg.title || "Design"}
                              width={40}
                              height={40}
                              className="object-contain"
                              unoptimized
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-poppins font-semibold text-wbk-black truncate">
                            {cfg.title || "Custom 3D Setup"}
                          </h4>
                          <span className="text-[11px] text-wbk-brown block">
                            Saved on {formattedDate} • Value: <strong className="text-wbk-black">£{cfg.totalPrice}</strong>
                          </span>
                          {cfg.summary && (
                            <span className="text-[10px] text-wbk-brown/80 truncate block">
                              {cfg.summary}
                            </span>
                          )}
                        </div>
                      </div>

                      <Link
                        href={`/configurator?config=${encodeURIComponent(cfg.configString || "")}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-wbk-black hover:bg-wbk-green text-white text-xs font-medium uppercase tracking-wider rounded-full transition-colors shrink-0"
                      >
                        <IconExternalLink size={13} />
                        <span>View 3D</span>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-3 border-t border-wbk-lightgrey flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedUserForConfigs(null)}
                className="px-5 py-2 bg-wbk-black text-white text-xs font-medium uppercase tracking-wider hover:bg-wbk-green transition-colors rounded-full cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Supabase SQL Modal */}
      {showSqlModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-wbk-black/60 backdrop-blur-xs">
          <div className="bg-white max-w-2xl w-full p-6 shadow-2xl border border-wbk-lightgrey space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-wbk-lightgrey">
              <div className="flex items-center gap-2">
                <IconDatabase size={20} className="text-wbk-gold" />
                <h3 className="font-poppins text-lg font-semibold text-wbk-black">
                  Supabase Profiles Table SQL
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSqlModal(false)}
                className="w-7 h-7 flex items-center justify-center text-wbk-brown hover:text-wbk-black text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-wbk-brown leading-relaxed">
              Copy and paste this script into your <strong>Supabase Dashboard &gt; SQL Editor</strong> and click <strong>Run</strong>.
              This creates the <code className="bg-gray-100 px-1 py-0.5 rounded">public.profiles</code> table with columns for roles, delivery addresses, and saved 3D designs.
            </p>

            <div className="relative flex-1 overflow-hidden border border-wbk-lightgrey bg-[#0E1116] text-[#E6EDF3] p-4 font-mono text-[11px] rounded">
              <div className="overflow-y-auto max-h-[320px] custom-scrollbar">
                <pre>{sqlSchema}</pre>
              </div>

              <button
                type="button"
                onClick={copyToClipboard}
                className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-[11px] rounded transition-colors cursor-pointer"
              >
                {copiedSql ? (
                  <>
                    <IconCheck size={14} className="text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <IconCopy size={14} />
                    <span>Copy SQL</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-wbk-lightgrey">
              <button
                type="button"
                onClick={() => setShowSqlModal(false)}
                className="px-5 py-2 bg-wbk-black text-white text-xs font-medium uppercase tracking-wider hover:bg-wbk-green transition-colors rounded-full cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Wholesale B2B Partner Access Modal */}
      {selectedUserForWholesale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleSaveWholesale}
            className="bg-white border border-wbk-lightgrey max-w-lg w-full p-6 shadow-2xl space-y-4 font-poppins"
          >
            <div className="flex items-center justify-between border-b border-wbk-lightgrey pb-3">
              <div>
                <h3 className="text-base font-bold text-wbk-black flex items-center gap-2">
                  <IconBuildingStore size={18} className="text-wbk-green" />
                  <span>Wholesale Partner Access</span>
                </h3>
                <p className="text-[11px] text-wbk-brown mt-0.5">
                  {selectedUserForWholesale.fullName} ({selectedUserForWholesale.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUserForWholesale(null)}
                className="text-wbk-brown hover:text-wbk-black p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-wbk-black uppercase tracking-wider mb-1">
                  Partner Country / Market
                </label>
                <select
                  value={wholesaleForm.wholesaleMarket}
                  onChange={(e) =>
                    setWholesaleForm((prev) => ({ ...prev, wholesaleMarket: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs border border-wbk-lightgrey bg-white"
                >
                  {WHOLESALE_MARKETS.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.flag} {m.name} ({m.currency})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-wbk-black uppercase tracking-wider mb-1">
                  Partner Role / Tier
                </label>
                <select
                  value={wholesaleForm.wholesaleTier}
                  onChange={(e) =>
                    setWholesaleForm((prev) => ({ ...prev, wholesaleTier: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs border border-wbk-lightgrey bg-white"
                >
                  <option value="">None (No Wholesale Access)</option>
                  {WHOLESALE_TIER_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {wholesaleForm.wholesaleTier && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                Assigned Role Key:{" "}
                <strong className="font-mono">
                  {formatWholesaleRoleKey(wholesaleForm.wholesaleMarket, wholesaleForm.wholesaleTier)}
                </strong>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-wbk-black uppercase tracking-wider mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={wholesaleForm.companyName}
                  onChange={(e) =>
                    setWholesaleForm((prev) => ({ ...prev, companyName: e.target.value }))
                  }
                  placeholder="e.g. Acme Interiors Ltd"
                  className="w-full px-3 py-2 text-xs border border-wbk-lightgrey"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-wbk-black uppercase tracking-wider mb-1">
                  VAT / Tax ID
                </label>
                <input
                  type="text"
                  value={wholesaleForm.vatNumber}
                  onChange={(e) =>
                    setWholesaleForm((prev) => ({ ...prev, vatNumber: e.target.value }))
                  }
                  placeholder="e.g. FR12345678901"
                  className="w-full px-3 py-2 text-xs border border-wbk-lightgrey font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-wbk-black uppercase tracking-wider mb-1">
                Individual Discount Override (%) — Optional
              </label>
              <input
                type="number"
                min="0"
                max="90"
                step="0.5"
                value={wholesaleForm.wholesaleDiscountOverride}
                onChange={(e) =>
                  setWholesaleForm((prev) => ({
                    ...prev,
                    wholesaleDiscountOverride: e.target.value,
                  }))
                }
                placeholder="Leave blank to use tier default"
                className="w-full px-3 py-2 text-xs border border-wbk-lightgrey font-mono"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-wbk-lightgrey">
              <button
                type="button"
                onClick={() => setSelectedUserForWholesale(null)}
                className="px-4 py-2 text-xs font-medium text-wbk-brown hover:text-wbk-black cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={wholesaleSaving}
                className="px-5 py-2 bg-wbk-black hover:bg-wbk-green text-white text-xs font-semibold uppercase tracking-wider rounded-full transition-colors cursor-pointer disabled:opacity-50"
              >
                {wholesaleSaving ? "Saving..." : "Save Wholesale Access"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
