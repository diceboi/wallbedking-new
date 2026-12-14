"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  IconSparkles,
  IconRefresh,
  IconDownload,
  IconSearch,
  IconClick,
  IconShoppingBag,
  IconCoin,
  IconUsers,
  IconCopy,
  IconCheck,
  IconExternalLink,
  IconX,
  IconCash,
  IconClock,
  IconLink,
  IconPlayerPause,
  IconPlayerPlay,
  IconPlus,
  IconWorld,
  IconChartBar,
  IconMail,
  IconLoader2,
  IconAlertTriangle,
  IconEdit,
  IconTrash,
  IconUpload,
} from "@tabler/icons-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

const MARKETS = [
  { id: "en", label: "UK", fullLabel: "UK (wallbedking.co.uk/en)", domain: "https://wallbedking.co.uk" },
  { id: "de", label: "DE", fullLabel: "DE (wallbedking.com/de)", domain: "https://www.wallbedking.com" },
  { id: "fr", label: "FR", fullLabel: "FR (wallbedking.com/fr)", domain: "https://www.wallbedking.com" },
  { id: "es", label: "ES", fullLabel: "ES (wallbedking.com/es)", domain: "https://www.wallbedking.com" },
  { id: "it", label: "IT", fullLabel: "IT (wallbedking.com/it)", domain: "https://www.wallbedking.com" },
  { id: "por", label: "POR", fullLabel: "POR (wallbedking.com/por)", domain: "https://www.wallbedking.com" },
  { id: "us", label: "US", fullLabel: "US (wallbedking.com/us)", domain: "https://www.wallbedking.com" },
];

const CATEGORIES = [
  { id: "beds", label: "Wall Beds" },
  { id: "tables", label: "Smart Tables" },
  { id: "sofas", label: "Sofas" },
  { id: "mattresses", label: "Mattresses" },
  { id: "cabinets", label: "Cabinets" },
  { id: "extras", label: "Accessories" },
];

const EMPTY_INFLUENCER_FORM = {
  id: "",
  code: "",
  active: true,
  description: "",
  discount_type: "percent",
  discount_value: 10,
  fixed_amounts: { GBP: 50, EUR: 50, USD: 50 },
  allow_stack_with_promotions: false,
  allow_stack_with_delivery_discount: false,
  target_markets: [],
  target_categories: [],
  excluded_categories: [],
  min_order_amount: 0,
  max_uses: "",
  one_per_customer: false,
  start_date: "",
  end_date: "",
  is_influencer: true,
  influencer_name: "",
  influencer_handle: "",
  influencer_email: "",
  influencer_avatar: "",
  influencer_message: "",
  commission_percent: 5,
  auto_apply_on_ref: true,
  cookie_days: 30,
};

const CURRENCY_SYM = { GBP: "£", EUR: "€", USD: "$" };

function formatCurrencyMap(map = {}, emptyText = "—") {
  const entries = Object.entries(map || {}).filter(([, v]) => Number(v) > 0);
  if (entries.length === 0) return emptyText;
  return entries
    .map(([c, v]) => `${CURRENCY_SYM[c] || c + " "}${Number(v).toFixed(2)}`)
    .join(" · ");
}

function sumCurrencyMapNumeric(map = {}) {
  return Object.values(map || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
}

function buildAffiliateUrl(code, marketId = "en") {
  const m = MARKETS.find((x) => x.id === marketId) || MARKETS[0];
  return `${m.domain}/${m.id}?ref=${encodeURIComponent(code)}`;
}

function formatDateTime(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function formatShortDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function getLast14DaysKeys() {
  const days = [];
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    days.push({
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
    });
  }
  return days;
}

function StatusBadge({ status }) {
  if (status === "active") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 rounded-full">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Active
      </span>
    );
  }
  if (status === "expired") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-700 rounded-full">
        <IconAlertTriangle size={11} />
        Expired
      </span>
    );
  }
  if (status === "scheduled") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-800 rounded-full">
        Scheduled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 rounded-full">
      Paused
    </span>
  );
}

function EligibilityBadge({ eligibility }) {
  if (eligibility === "payable") {
    return (
      <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 rounded-full">
        Payable
      </span>
    );
  }
  if (eligibility === "return_window") {
    return (
      <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-amber-100 text-amber-800 rounded-full">
        30d Window
      </span>
    );
  }
  if (eligibility === "cancelled") {
    return (
      <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-red-100 text-red-700 rounded-full">
        Cancelled
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-gray-100 text-gray-600 rounded-full">
      Unpaid
    </span>
  );
}

export default function AdminInfluencersPage() {
  const [activeTab, setActiveTab] = useState("partners"); // "partners" | "applications"
  const [campaigns, setCampaigns] = useState([]);
  const [totals, setTotals] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  // Filters & sorting
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | active | expired | paused
  const [sortBy, setSortBy] = useState("orders"); // orders | clicks | revenue | recent

  // Detail drawer state
  const [selectedCode, setSelectedCode] = useState(null);
  const [linkMarket, setLinkMarket] = useState("en");
  const [copiedKey, setCopiedKey] = useState("");
  const [payoutForm, setPayoutForm] = useState({ amount: "", currency: "GBP", note: "" });
  const [savingPayout, setSavingPayout] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [updatingAppId, setUpdatingAppId] = useState(null);

  // Create / Edit Influencer Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_INFLUENCER_FORM);
  const [savingForm, setSavingForm] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const openCreateModal = (prefill = null) => {
    setForm({
      ...EMPTY_INFLUENCER_FORM,
      fixed_amounts: { GBP: 50, EUR: 50, USD: 50 },
      ...(prefill || {}),
      is_influencer: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (camp) => {
    setForm({
      ...EMPTY_INFLUENCER_FORM,
      ...camp,
      is_influencer: true,
      fixed_amounts: {
        GBP: camp.fixed_amounts?.GBP ?? camp.discount_value ?? 50,
        EUR: camp.fixed_amounts?.EUR ?? camp.discount_value ?? 50,
        USD: camp.fixed_amounts?.USD ?? camp.discount_value ?? 50,
      },
      max_uses: camp.max_uses ?? "",
      start_date: camp.start_date ? String(camp.start_date).slice(0, 10) : "",
      end_date: camp.end_date ? String(camp.end_date).slice(0, 10) : "",
    });
    setIsModalOpen(true);
  };

  const toggleFormArray = (field, val) => {
    setForm((prev) => {
      const arr = Array.isArray(prev[field]) ? prev[field] : [];
      return {
        ...prev,
        [field]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val],
      };
    });
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", "ProductImages");
      fd.append("folder", "influencers");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Upload failed");
      setForm((prev) => ({ ...prev, influencer_avatar: data.url }));
    } catch (err) {
      setFeedback({ type: "error", text: `Avatar upload failed: ${err.message}` });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveInfluencer = async (e) => {
    e.preventDefault();
    setSavingForm(true);
    setFeedback(null);
    try {
      const payload = {
        ...form,
        is_influencer: true,
        start_date: form.start_date ? new Date(`${form.start_date}T00:00:00Z`).toISOString() : null,
        end_date: form.end_date ? new Date(`${form.end_date}T23:59:59Z`).toISOString() : null,
      };
      const res = await fetch("/api/admin/influencers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_influencer", coupon: payload }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save influencer campaign");
      }
      setCampaigns(data.campaigns || []);
      setTotals(data.totals || null);
      setIsModalOpen(false);
      if (selectedCode && form.code && selectedCode !== form.code) {
        setSelectedCode(form.code);
      }
      setFeedback({ type: "success", text: `Saved influencer campaign ${form.code}!` });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setSavingForm(false);
    }
  };

  const handleDeleteInfluencer = async (camp) => {
    if (!confirm(`Delete influencer campaign "${camp.code}" (${camp.influencer_name || "Partner"})?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/influencers?id=${encodeURIComponent(camp.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data?.success) {
        setCampaigns(data.campaigns || []);
        setTotals(data.totals || null);
        if (selectedCode === camp.code) setSelectedCode(null);
        setFeedback({ type: "success", text: `Deleted influencer campaign ${camp.code}.` });
      }
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Delete failed" });
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [infRes, appRes] = await Promise.all([
        fetch("/api/admin/influencers", { cache: "no-store" }),
        fetch("/api/admin/trade-applications", { cache: "no-store" }),
      ]);
      const infData = await infRes.json();
      if (infData?.success) {
        setCampaigns(infData.campaigns || []);
        setTotals(infData.totals || null);
      }
      const appData = await appRes.json();
      if (appData?.success && Array.isArray(appData.applications)) {
        setApplications(
          appData.applications.filter(
            (a) => String(a.partner_type || "").toLowerCase() === "influencer"
          )
        );
      }
    } catch (err) {
      console.error("[AdminInfluencers] load error:", err);
      setFeedback({ type: "error", text: "Failed to load influencer analytics." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Support deep-linking from /admin/coupons via ?code=ANNA10
  useEffect(() => {
    if (typeof window === "undefined" || campaigns.length === 0) return;
    const paramCode = new URLSearchParams(window.location.search).get("code");
    if (paramCode) {
      const match = campaigns.find(
        (c) => String(c.code || "").toUpperCase() === paramCode.trim().toUpperCase()
      );
      if (match) {
        setSelectedCode(match.code);
        if (Array.isArray(match.target_markets) && match.target_markets.length > 0) {
          setLinkMarket(match.target_markets[0]);
        }
      }
    }
  }, [campaigns]);

  const selectedCampaign = useMemo(() => {
    if (!selectedCode) return null;
    return campaigns.find((c) => c.code === selectedCode) || null;
  }, [campaigns, selectedCode]);

  const filteredCampaigns = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = campaigns.filter((c) => {
      if (statusFilter !== "all" && c.effectiveStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        String(c.code || "").toLowerCase().includes(q) ||
        String(c.influencer_name || "").toLowerCase().includes(q) ||
        String(c.influencer_handle || "").toLowerCase().includes(q) ||
        String(c.influencer_email || "").toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const stA = a.stats || {};
      const stB = b.stats || {};
      if (sortBy === "clicks") return (stB.clicks || 0) - (stA.clicks || 0);
      if (sortBy === "revenue") {
        return sumCurrencyMapNumeric(stB.revenueByCurrency) - sumCurrencyMapNumeric(stA.revenueByCurrency);
      }
      if (sortBy === "recent") {
        const tA = new Date(stA.lastClickAt || a.updated_at || 0).getTime();
        const tB = new Date(stB.lastClickAt || b.updated_at || 0).getTime();
        return tB - tA;
      }
      // default: orders, tie-break by clicks
      const ordDiff = (stB.ordersCount || 0) - (stA.ordersCount || 0);
      if (ordDiff !== 0) return ordDiff;
      return (stB.clicks || 0) - (stA.clicks || 0);
    });
  }, [campaigns, search, statusFilter, sortBy]);

  const handleCopy = (text, key) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 1800);
    } catch {}
  };

  const handleToggleActive = async (camp) => {
    setTogglingId(camp.id);
    try {
      const res = await fetch("/api/admin/influencers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_active",
          id: camp.id,
          active: !camp.active,
        }),
      });
      const data = await res.json();
      if (data?.success) {
        setCampaigns(data.campaigns || []);
        setTotals(data.totals || null);
        setFeedback({
          type: "success",
          text: `${camp.code} ${!camp.active ? "activated" : "paused"}.`,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to toggle status." });
    } finally {
      setTogglingId(null);
    }
  };

  const handleRecordPayout = async (e) => {
    e.preventDefault();
    if (!selectedCampaign || !payoutForm.amount || Number(payoutForm.amount) <= 0) return;
    setSavingPayout(true);
    try {
      const res = await fetch("/api/admin/influencers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "record_payout",
          code: selectedCampaign.code,
          amount: Number(payoutForm.amount),
          currency: payoutForm.currency,
          note: payoutForm.note,
        }),
      });
      const data = await res.json();
      if (data?.success) {
        setCampaigns(data.campaigns || []);
        setTotals(data.totals || null);
        setPayoutForm({ amount: "", currency: payoutForm.currency, note: "" });
        setFeedback({
          type: "success",
          text: `Payout recorded for ${selectedCampaign.code}.`,
        });
      } else {
        setFeedback({ type: "error", text: data?.error || "Failed to record payout." });
      }
    } catch {
      setFeedback({ type: "error", text: "Network error recording payout." });
    } finally {
      setSavingPayout(false);
    }
  };

  const handleUpdateApplicationStatus = async (appId, nextStatus) => {
    setUpdatingAppId(appId);
    try {
      const res = await fetch("/api/admin/trade-applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: appId, status: nextStatus }),
      });
      const data = await res.json();
      if (data?.success) {
        setApplications((prev) =>
          prev.map((a) => (String(a.id) === String(appId) ? { ...a, status: nextStatus } : a))
        );
      }
    } catch {}
    finally {
      setUpdatingAppId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Code",
      "Status",
      "Influencer Name",
      "Handle",
      "Email",
      "Discount",
      "Commission %",
      "Clicks",
      "Orders",
      "Paid Orders",
      "Conversion %",
      "Revenue",
      "Commission Earned",
      "Pending (30d)",
      "Payable",
      "Paid Out",
      "Last Click",
      "End Date",
    ];
    const rows = filteredCampaigns.map((c) => {
      const st = c.stats || {};
      const disc =
        c.discount_type === "fixed"
          ? `Fixed ${c.discount_value}`
          : `${c.discount_value}%`;
      return [
        c.code,
        c.effectiveStatus,
        c.influencer_name || "",
        c.influencer_handle || "",
        c.influencer_email || "",
        disc,
        c.commission_percent || 0,
        st.clicks || 0,
        st.ordersCount || 0,
        st.paidOrdersCount || 0,
        `${st.conversionRate || 0}%`,
        formatCurrencyMap(st.revenueByCurrency, "0"),
        formatCurrencyMap(st.commissionByCurrency, "0"),
        formatCurrencyMap(st.pendingCommissionByCurrency, "0"),
        formatCurrencyMap(st.payableCommissionByCurrency, "0"),
        formatCurrencyMap(st.paidOutByCurrency, "0"),
        st.lastClickAt || "",
        c.end_date || "",
      ]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wallbedking-influencers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const last14Days = useMemo(() => getLast14DaysKeys(), []);

  return (
    <div className="space-y-6 font-poppins">
      <AdminPageHeader
        title="Influencers & Affiliates"
        subtitle="Monitor partner link clicks, attributed purchases, conversion rates, commissions, payouts, and incoming creator applications."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadData}
              className="px-3.5 py-2 border border-wbk-lightgrey bg-white hover:border-wbk-black text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <IconRefresh size={14} className={loading ? "animate-spin" : ""} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3.5 py-2 border border-wbk-lightgrey bg-white hover:border-wbk-black text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <IconDownload size={14} />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="px-4 py-2 bg-wbk-black hover:bg-wbk-gold hover:text-wbk-black text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <IconPlus size={14} />
              <span>New Influencer</span>
            </button>
          </div>
        }
      />

      {feedback && (
        <div
          className={`px-4 py-3 text-xs border flex items-center justify-between ${
            feedback.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <IconX size={14} />
          </button>
        </div>
      )}

      {/* ── KPI Summary Row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white border border-wbk-lightgrey p-4">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-wbk-brown font-semibold">
            <span>Active Campaigns</span>
            <IconUsers size={15} className="text-wbk-gold" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-wbk-black">
              {totals?.activeCampaigns ?? 0}
            </span>
            <span className="text-[11px] text-wbk-brown">
              / {campaigns.length} total ({totals?.totalPartners ?? 0} partners)
            </span>
          </div>
          {(totals?.expiredCampaigns || 0) > 0 && (
            <div className="mt-1 text-[10px] text-red-600 font-medium">
              {totals.expiredCampaigns} expired
            </div>
          )}
        </div>

        <div className="bg-white border border-wbk-lightgrey p-4">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-wbk-brown font-semibold">
            <span>Total Link Clicks</span>
            <IconClick size={15} className="text-wbk-gold" />
          </div>
          <div className="mt-2 text-2xl font-bold text-wbk-black">
            {totals?.totalClicks ?? 0}
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {Object.entries(totals?.clicksByLocale || {})
              .sort((a, b) => b[1] - a[1])
              .slice(0, 4)
              .map(([loc, cnt]) => (
                <span
                  key={loc}
                  className="px-1.5 py-0.5 bg-[#F4F2F0] text-[10px] font-mono uppercase text-wbk-black"
                >
                  {loc}: {cnt}
                </span>
              ))}
          </div>
        </div>

        <div className="bg-white border border-wbk-lightgrey p-4">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-wbk-brown font-semibold">
            <span>Attributed Orders</span>
            <IconShoppingBag size={15} className="text-wbk-gold" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-wbk-black">
              {totals?.totalOrders ?? 0}
            </span>
            <span className="text-[11px] text-emerald-700 font-semibold">
              {totals?.conversionRate ?? 0}% conv.
            </span>
          </div>
          <div className="mt-1 text-[10px] text-wbk-brown">
            {totals?.paidOrders ?? 0} paid orders
          </div>
        </div>

        <div className="bg-white border border-wbk-lightgrey p-4">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-wbk-brown font-semibold">
            <span>Net Revenue</span>
            <IconChartBar size={15} className="text-wbk-gold" />
          </div>
          <div className="mt-2 text-lg font-bold text-wbk-black break-words">
            {formatCurrencyMap(totals?.revenueByCurrency, "£0.00")}
          </div>
          <div className="mt-1 text-[10px] text-wbk-brown">
            After discount, excl. shipping
          </div>
        </div>

        <div className="bg-white border border-wbk-lightgrey p-4">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-wbk-brown font-semibold">
            <span>Payable Commission</span>
            <IconCoin size={15} className="text-emerald-600" />
          </div>
          <div className="mt-2 text-lg font-bold text-emerald-700 break-words">
            {formatCurrencyMap(totals?.unpaidPayableByCurrency, "£0.00")}
          </div>
          <div className="mt-1 text-[10px] text-wbk-brown">
            Pending (30d): {formatCurrencyMap(totals?.pendingCommissionByCurrency, "0")}
          </div>
        </div>
      </div>

      {/* ── Section Tabs ── */}
      <div className="flex items-center gap-2 border-b border-wbk-lightgrey">
        <button
          type="button"
          onClick={() => setActiveTab("partners")}
          className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer inline-flex items-center gap-2 ${
            activeTab === "partners"
              ? "border-wbk-black text-wbk-black"
              : "border-transparent text-wbk-brown hover:text-wbk-black"
          }`}
        >
          <IconSparkles size={15} className="text-wbk-gold" />
          <span>Partners &amp; Activity</span>
          <span className="px-1.5 py-0.5 text-[10px] font-mono bg-[#F4F2F0] text-wbk-black rounded-full">
            {campaigns.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("applications")}
          className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer inline-flex items-center gap-2 ${
            activeTab === "applications"
              ? "border-wbk-black text-wbk-black"
              : "border-transparent text-wbk-brown hover:text-wbk-black"
          }`}
        >
          <IconMail size={15} />
          <span>Creator Applications</span>
          <span className="px-1.5 py-0.5 text-[10px] font-mono bg-[#F4F2F0] text-wbk-black rounded-full">
            {applications.length}
          </span>
        </button>
      </div>

      {/* ── TAB 1: PARTNERS & ACTIVITY ── */}
      {activeTab === "partners" && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="bg-white border border-wbk-lightgrey p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <IconSearch
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-wbk-brown pointer-events-none"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by influencer name, @handle, email or code..."
                className="w-full h-9 pl-9 pr-3 text-xs border border-wbk-lightgrey bg-[#FBF9F8] focus:bg-white focus:border-wbk-black outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 px-2.5 border border-wbk-lightgrey bg-white text-xs font-medium outline-none"
              >
                <option value="all">Status: All</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="paused">Paused</option>
                <option value="scheduled">Scheduled</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-9 px-2.5 border border-wbk-lightgrey bg-white text-xs font-medium outline-none"
              >
                <option value="orders">Sort: Most Orders</option>
                <option value="clicks">Sort: Most Clicks</option>
                <option value="revenue">Sort: Highest Revenue</option>
                <option value="recent">Sort: Latest Activity</option>
              </select>
            </div>
          </div>

          {/* Partner Table */}
          <div className="bg-white border border-wbk-lightgrey overflow-x-auto">
            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center text-wbk-brown gap-2">
                <IconLoader2 size={24} className="animate-spin text-wbk-gold" />
                <span className="text-xs">Loading influencer analytics...</span>
              </div>
            ) : filteredCampaigns.length === 0 ? (
              <div className="py-16 px-4 text-center space-y-2">
                <p className="text-sm font-semibold text-wbk-black">
                  No influencer campaigns found
                </p>
                <p className="text-xs text-wbk-brown">
                  Create an influencer discount code in Coupons &amp; Affiliates to track link clicks, orders, and commissions here.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => openCreateModal()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-wbk-black text-white text-xs font-semibold uppercase tracking-wider hover:bg-wbk-gold hover:text-wbk-black transition-colors cursor-pointer"
                  >
                    <IconPlus size={14} />
                    <span>Create First Influencer</span>
                  </button>
                </div>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FBF9F8] border-b border-wbk-lightgrey text-[10px] uppercase tracking-wider text-wbk-brown">
                    <th className="py-3 px-4 font-semibold">Influencer</th>
                    <th className="py-3 px-3 font-semibold">Code &amp; Rules</th>
                    <th className="py-3 px-3 font-semibold">Clicks &amp; Markets</th>
                    <th className="py-3 px-3 font-semibold">Purchases</th>
                    <th className="py-3 px-3 font-semibold">Net Revenue</th>
                    <th className="py-3 px-3 font-semibold">Commission</th>
                    <th className="py-3 px-3 font-semibold">Last Activity</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-wbk-lightgrey/60">
                  {filteredCampaigns.map((camp) => {
                    const st = camp.stats || {};
                    const discLabel =
                      camp.discount_type === "fixed"
                        ? `Fixed £${camp.fixed_amounts?.GBP || 0}`
                        : `${camp.discount_value}% OFF`;
                    const firstMarket =
                      Array.isArray(camp.target_markets) && camp.target_markets.length > 0
                        ? camp.target_markets[0]
                        : "en";
                    const quickUrl = buildAffiliateUrl(camp.code, firstMarket);

                    return (
                      <tr
                        key={camp.id}
                        onClick={() => {
                          setSelectedCode(camp.code);
                          setLinkMarket(firstMarket);
                        }}
                        className="hover:bg-[#FBF9F8] transition-colors cursor-pointer"
                      >
                        {/* Influencer */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            {camp.influencer_avatar ? (
                              <img
                                src={camp.influencer_avatar}
                                alt={camp.influencer_name || camp.code}
                                className="w-10 h-10 rounded-full object-cover border border-wbk-gold/70 shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-wbk-black text-wbk-gold font-bold text-xs flex items-center justify-center shrink-0">
                                {(camp.influencer_name?.[0] || camp.code[0] || "P").toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-semibold text-wbk-black truncate">
                                {camp.influencer_name || "Unnamed Partner"}
                              </div>
                              <div className="text-[11px] text-wbk-brown truncate">
                                {camp.influencer_handle ? `${camp.influencer_handle} · ` : ""}
                                {camp.influencer_email || "No email linked"}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Code & Rules */}
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono font-bold text-wbk-black bg-[#F4F2F0] px-2 py-0.5">
                              {camp.code}
                            </span>
                            <StatusBadge status={camp.effectiveStatus} />
                          </div>
                          <div className="text-[11px] text-wbk-brown mt-1">
                            {discLabel} ·{" "}
                            <span className="font-semibold text-wbk-black">
                              {camp.commission_percent || 0}% comm.
                            </span>
                            {Array.isArray(camp.target_markets) && camp.target_markets.length > 0 && (
                              <span className="ml-1 uppercase text-[10px]">
                                ({camp.target_markets.join(", ")})
                              </span>
                            )}
                          </div>
                          {camp.end_date && (
                            <div
                              className={`text-[10px] mt-0.5 ${
                                camp.isExpired ? "text-red-600 font-semibold" : "text-wbk-brown"
                              }`}
                            >
                              Ends: {formatShortDate(camp.end_date)}
                            </div>
                          )}
                        </td>

                        {/* Clicks */}
                        <td className="py-3.5 px-3">
                          <div className="font-bold text-sm text-wbk-black">{st.clicks || 0}</div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {Object.entries(st.clicksByLocale || {}).map(([loc, cnt]) => (
                              <span
                                key={loc}
                                className="px-1.5 py-0.2 bg-[#F4F2F0] text-[10px] font-mono uppercase text-wbk-brown"
                              >
                                {loc}:{cnt}
                              </span>
                            ))}
                          </div>
                        </td>

                        {/* Purchases */}
                        <td className="py-3.5 px-3">
                          <div className="font-bold text-sm text-wbk-black">
                            {st.ordersCount || 0}
                            <span className="text-[11px] font-normal text-wbk-brown ml-1">
                              ({st.paidOrdersCount || 0} paid)
                            </span>
                          </div>
                          <div className="text-[11px] text-emerald-700 font-semibold">
                            {st.conversionRate || 0}% conv.
                          </div>
                        </td>

                        {/* Net Revenue */}
                        <td className="py-3.5 px-3 font-semibold text-wbk-black">
                          {formatCurrencyMap(st.revenueByCurrency)}
                        </td>

                        {/* Commission */}
                        <td className="py-3.5 px-3">
                          <div className="font-semibold text-emerald-700">
                            Payable: {formatCurrencyMap(st.unpaidPayableByCurrency, "0")}
                          </div>
                          <div className="text-[10px] text-wbk-brown">
                            Pending 30d: {formatCurrencyMap(st.pendingCommissionByCurrency, "0")}
                          </div>
                          {sumCurrencyMapNumeric(st.paidOutByCurrency) > 0 && (
                            <div className="text-[10px] text-wbk-brown">
                              Paid: {formatCurrencyMap(st.paidOutByCurrency)}
                            </div>
                          )}
                        </td>

                        {/* Last Activity */}
                        <td className="py-3.5 px-3 text-[11px] text-wbk-brown">
                          {st.lastClickAt ? formatDateTime(st.lastClickAt) : "No clicks yet"}
                        </td>

                        {/* Actions */}
                        <td
                          className="py-3.5 px-4 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopy(quickUrl, `row-${camp.id}`)}
                              title={`Copy ${quickUrl}`}
                              className="p-1.5 border border-wbk-lightgrey hover:border-wbk-black bg-white text-wbk-black cursor-pointer"
                            >
                              {copiedKey === `row-${camp.id}` ? (
                                <IconCheck size={14} className="text-emerald-600" />
                              ) : (
                                <IconCopy size={14} />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleActive(camp)}
                              disabled={togglingId === camp.id}
                              title={camp.active ? "Pause code" : "Activate code"}
                              className="p-1.5 border border-wbk-lightgrey hover:border-wbk-black bg-white text-wbk-black cursor-pointer disabled:opacity-50"
                            >
                              {camp.active ? (
                                <IconPlayerPause size={14} />
                              ) : (
                                <IconPlayerPlay size={14} className="text-emerald-600" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(camp)}
                              title="Edit influencer campaign"
                              className="p-1.5 border border-wbk-lightgrey hover:border-wbk-black bg-white text-wbk-black cursor-pointer"
                            >
                              <IconEdit size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCode(camp.code);
                                setLinkMarket(firstMarket);
                              }}
                              className="px-2.5 py-1.5 bg-wbk-black hover:bg-wbk-gold hover:text-wbk-black text-white text-[10px] font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                            >
                              Details
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 2: INFLUENCER APPLICATIONS FROM /trade ── */}
      {activeTab === "applications" && (
        <div className="bg-white border border-wbk-lightgrey overflow-x-auto">
          {applications.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-2">
              <p className="text-sm font-semibold text-wbk-black">
                No creator applications yet
              </p>
              <p className="text-xs text-wbk-brown">
                Applications submitted through the Trade &amp; Influencer page will appear here automatically.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FBF9F8] border-b border-wbk-lightgrey text-[10px] uppercase tracking-wider text-wbk-brown">
                  <th className="py-3 px-4 font-semibold">Applicant</th>
                  <th className="py-3 px-3 font-semibold">Channel / Handle</th>
                  <th className="py-3 px-3 font-semibold">Interest / Notes</th>
                  <th className="py-3 px-3 font-semibold">Submitted</th>
                  <th className="py-3 px-3 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wbk-lightgrey/60">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-[#FBF9F8]">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-wbk-black">
                        {app.full_name || app.name || "Applicant"}
                      </div>
                      <div className="text-[11px] text-wbk-brown">{app.email}</div>
                      {app.phone && (
                        <div className="text-[10px] text-wbk-brown">{app.phone}</div>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-wbk-black">
                        {app.company || app.website || "—"}
                      </div>
                      {app.country && (
                        <div className="text-[10px] text-wbk-brown uppercase">
                          {app.country}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 max-w-xs">
                      <div className="text-wbk-black line-clamp-2">
                        {app.message || app.notes || app.units || "—"}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[11px] text-wbk-brown">
                      {formatShortDate(app.created_at)}
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={app.status || "pending"}
                        disabled={updatingAppId === app.id}
                        onChange={(e) =>
                          handleUpdateApplicationStatus(app.id, e.target.value)
                        }
                        className="px-2 py-1 text-[11px] font-semibold border border-wbk-lightgrey bg-white outline-none cursor-pointer"
                      >
                        <option value="pending">Pending</option>
                        <option value="contacted">Contacted</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          openCreateModal({
                            influencer_name: app.full_name || app.name || "",
                            influencer_email: app.email || "",
                            influencer_handle:
                              app.company && String(app.company).startsWith("@")
                                ? app.company
                                : "",
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-wbk-black hover:bg-wbk-gold hover:text-wbk-black text-white text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        <IconPlus size={12} />
                        <span>Create Code</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── PARTNER DETAIL SLIDE-OVER DRAWER ── */}
      {selectedCampaign && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setSelectedCode(null)}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs cursor-pointer"
          />
          <aside className="relative z-10 w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            {/* Drawer Header */}
            <div className="px-6 py-4 bg-[#090A0A] text-white flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                {selectedCampaign.influencer_avatar ? (
                  <img
                    src={selectedCampaign.influencer_avatar}
                    alt={selectedCampaign.influencer_name || selectedCampaign.code}
                    className="w-11 h-11 rounded-full object-cover border-2 border-wbk-gold shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-white/10 text-wbk-gold font-bold flex items-center justify-center shrink-0">
                    {(selectedCampaign.influencer_name?.[0] || selectedCampaign.code[0] || "P").toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-base text-wbk-gold">
                      {selectedCampaign.code}
                    </span>
                    <StatusBadge status={selectedCampaign.effectiveStatus} />
                  </div>
                  <div className="text-xs text-white/80 truncate">
                    {selectedCampaign.influencer_name || "Partner"}
                    {selectedCampaign.influencer_handle
                      ? ` (${selectedCampaign.influencer_handle})`
                      : ""}
                    {selectedCampaign.influencer_email
                      ? ` · ${selectedCampaign.influencer_email}`
                      : ""}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCode(null)}
                className="p-2 text-white/70 hover:text-white cursor-pointer"
                aria-label="Close drawer"
              >
                <IconX size={18} />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Alert if expired */}
              {selectedCampaign.isExpired && (
                <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 text-xs flex items-center justify-between gap-3">
                  <div>
                    <strong>This code expired on {formatShortDate(selectedCampaign.end_date)}.</strong>{" "}
                    Affiliate links with <code>?ref={selectedCampaign.code}</code> will not activate until you extend or clear the End Date.
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditModal(selectedCampaign)}
                    className="px-3 py-1.5 bg-red-700 text-white text-[10px] font-bold uppercase tracking-wider shrink-0 cursor-pointer"
                  >
                    Edit Dates
                  </button>
                </div>
              )}

              {/* Quick Affiliate Link Generator */}
              <div className="p-4 bg-[#FBF9F8] border border-wbk-lightgrey space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-wbk-brown inline-flex items-center gap-1.5">
                    <IconLink size={13} className="text-wbk-gold" />
                    <span>Affiliate Tracking Link</span>
                  </span>
                  <select
                    value={linkMarket}
                    onChange={(e) => setLinkMarket(e.target.value)}
                    className="px-2 py-1 text-[11px] font-semibold border border-wbk-lightgrey bg-white outline-none"
                  >
                    {MARKETS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullLabel}
                      </option>
                    ))}
                  </select>
                </div>

                {(() => {
                  const url = buildAffiliateUrl(selectedCampaign.code, linkMarket);
                  const marketAllowed =
                    !Array.isArray(selectedCampaign.target_markets) ||
                    selectedCampaign.target_markets.length === 0 ||
                    selectedCampaign.target_markets.includes(linkMarket);
                  return (
                    <>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={url}
                          className="flex-1 h-9 px-3 text-xs font-mono bg-white border border-wbk-lightgrey text-wbk-black"
                        />
                        <button
                          type="button"
                          onClick={() => handleCopy(url, "drawer-url")}
                          className="h-9 px-3.5 bg-wbk-black hover:bg-wbk-gold hover:text-wbk-black text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          {copiedKey === "drawer-url" ? (
                            <>
                              <IconCheck size={14} />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <IconCopy size={14} />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                        <a
                          href={`/${linkMarket}?ref=${encodeURIComponent(selectedCampaign.code)}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Test locally in new tab"
                          className="h-9 px-3 border border-wbk-lightgrey hover:border-wbk-black bg-white text-wbk-black text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <IconExternalLink size={14} />
                        </a>
                      </div>
                      {!marketAllowed && (
                        <p className="text-[11px] text-amber-700 font-medium">
                          Note: This coupon is currently restricted to markets:{" "}
                          <span className="uppercase font-bold">
                            {selectedCampaign.target_markets.join(", ")}
                          </span>
                          .
                        </p>
                      )}
                    </>
                  );
                })()}
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 border border-wbk-lightgrey bg-white">
                  <div className="text-[10px] uppercase tracking-wider text-wbk-brown font-semibold">
                    Link Clicks
                  </div>
                  <div className="text-xl font-bold text-wbk-black mt-1">
                    {selectedCampaign.stats?.clicks || 0}
                  </div>
                </div>
                <div className="p-3 border border-wbk-lightgrey bg-white">
                  <div className="text-[10px] uppercase tracking-wider text-wbk-brown font-semibold">
                    Orders / Conv.
                  </div>
                  <div className="text-xl font-bold text-wbk-black mt-1">
                    {selectedCampaign.stats?.ordersCount || 0}{" "}
                    <span className="text-xs font-semibold text-emerald-700">
                      ({selectedCampaign.stats?.conversionRate || 0}%)
                    </span>
                  </div>
                </div>
                <div className="p-3 border border-wbk-lightgrey bg-white">
                  <div className="text-[10px] uppercase tracking-wider text-wbk-brown font-semibold">
                    Net Revenue
                  </div>
                  <div className="text-sm font-bold text-wbk-black mt-1.5">
                    {formatCurrencyMap(selectedCampaign.stats?.revenueByCurrency, "£0.00")}
                  </div>
                </div>
                <div className="p-3 border border-wbk-lightgrey bg-white">
                  <div className="text-[10px] uppercase tracking-wider text-wbk-brown font-semibold">
                    Unpaid Payable
                  </div>
                  <div className="text-sm font-bold text-emerald-700 mt-1.5">
                    {formatCurrencyMap(selectedCampaign.stats?.unpaidPayableByCurrency, "£0.00")}
                  </div>
                </div>
              </div>

              {/* 14-Day Click Trend + Country Breakdown */}
              <div className="border border-wbk-lightgrey p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-wbk-black flex items-center gap-1.5">
                    <IconChartBar size={15} className="text-wbk-gold" />
                    <span>Last 14 Days Click Trend</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(selectedCampaign.stats?.clicksByLocale || {}).map(
                      ([loc, cnt]) => (
                        <span
                          key={loc}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#F4F2F0] text-[10px] font-mono uppercase text-wbk-black"
                        >
                          <IconWorld size={11} className="text-wbk-brown" />
                          {loc}: {cnt}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {(() => {
                  const byDate = selectedCampaign.stats?.clicksByDate || {};
                  const counts = last14Days.map((d) => Number(byDate[d.key] || 0));
                  const maxVal = Math.max(1, ...counts);
                  const hasAnyDaily = counts.some((c) => c > 0);

                  return hasAnyDaily ? (
                    <div className="flex items-end gap-1.5 h-24 pt-3">
                      {last14Days.map((d, idx) => {
                        const c = counts[idx];
                        const pct = c > 0 ? Math.max(12, Math.round((c / maxVal) * 100)) : 4;
                        return (
                          <div
                            key={d.key}
                            title={`${d.label}: ${c} click${c === 1 ? "" : "s"}`}
                            className="flex-1 flex flex-col items-center gap-1 h-full justify-end"
                          >
                            <div
                              className={`w-full transition-all ${
                                c > 0 ? "bg-wbk-gold" : "bg-wbk-lightgrey/50"
                              }`}
                              style={{ height: `${pct}%` }}
                            />
                            <span className="text-[9px] text-wbk-brown font-mono">
                              {d.key.slice(8)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-wbk-brown">
                      Daily click breakdown will populate automatically as new link visits arrive.
                    </p>
                  );
                })()}

                {/* Recent Clicks Log */}
                {Array.isArray(selectedCampaign.stats?.recentClicks) &&
                  selectedCampaign.stats.recentClicks.length > 0 && (
                    <div className="pt-3 border-t border-wbk-lightgrey/60">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-wbk-brown mb-2 flex items-center gap-1">
                        <IconClock size={12} />
                        <span>Recent Link Visits</span>
                      </div>
                      <div className="max-h-36 overflow-y-auto divide-y divide-wbk-lightgrey/40 text-[11px]">
                        {selectedCampaign.stats.recentClicks.slice(0, 15).map((ev, idx) => (
                          <div
                            key={idx}
                            className="py-1.5 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="px-1.5 py-0.5 bg-[#F4F2F0] font-mono uppercase text-[10px] font-bold shrink-0">
                                {ev.locale}
                              </span>
                              <span className="text-wbk-black font-mono truncate">
                                {ev.landingPath || `/${ev.locale}`}
                              </span>
                            </div>
                            <span className="text-wbk-brown shrink-0">
                              {formatDateTime(ev.at)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>

              {/* Attributed Orders */}
              <div className="border border-wbk-lightgrey overflow-hidden">
                <div className="px-4 py-3 bg-[#FBF9F8] border-b border-wbk-lightgrey flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-wbk-black">
                    Attributed Orders ({selectedCampaign.stats?.recentOrders?.length || 0})
                  </h3>
                  <span className="text-[10px] text-wbk-brown">
                    30-day return window applies before payout
                  </span>
                </div>
                {!selectedCampaign.stats?.recentOrders?.length ? (
                  <div className="p-6 text-center text-xs text-wbk-brown">
                    No purchases attributed to <strong>{selectedCampaign.code}</strong> yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-wbk-lightgrey text-[10px] uppercase text-wbk-brown bg-white">
                          <th className="py-2 px-3">Order</th>
                          <th className="py-2 px-3">Date</th>
                          <th className="py-2 px-3">Net Value</th>
                          <th className="py-2 px-3">Commission</th>
                          <th className="py-2 px-3 text-right">Eligibility</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-wbk-lightgrey/50">
                        {selectedCampaign.stats.recentOrders.map((ord) => {
                          const sym = CURRENCY_SYM[ord.currency] || `${ord.currency} `;
                          return (
                            <tr key={ord.id} className="hover:bg-[#FBF9F8]">
                              <td className="py-2.5 px-3 font-mono font-semibold">
                                <Link
                                  href={`/admin/orders?search=${encodeURIComponent(ord.id)}`}
                                  className="text-wbk-black hover:text-wbk-gold underline"
                                >
                                  #{String(ord.id).slice(0, 10)}
                                </Link>
                              </td>
                              <td className="py-2.5 px-3 text-[11px] text-wbk-brown">
                                {formatShortDate(ord.created_at)}
                              </td>
                              <td className="py-2.5 px-3 font-medium">
                                {sym}
                                {Number(ord.net_value || 0).toFixed(2)}
                              </td>
                              <td className="py-2.5 px-3 font-semibold text-emerald-700">
                                {sym}
                                {Number(ord.commission || 0).toFixed(2)}
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                <EligibilityBadge eligibility={ord.eligibility} />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Commission Payouts */}
              <div className="border border-wbk-lightgrey p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-wbk-black flex items-center gap-1.5">
                    <IconCash size={15} className="text-emerald-600" />
                    <span>Commission Payouts</span>
                  </h3>
                  <span className="text-[11px] text-wbk-brown">
                    Total Paid: {formatCurrencyMap(selectedCampaign.stats?.paidOutByCurrency, "£0.00")}
                  </span>
                </div>

                {/* Record New Payout Form */}
                <form
                  onSubmit={handleRecordPayout}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-[#FBF9F8] p-3 border border-wbk-lightgrey/80"
                >
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={payoutForm.amount}
                    onChange={(e) =>
                      setPayoutForm((p) => ({ ...p, amount: e.target.value }))
                    }
                    placeholder="Amount"
                    className="sm:col-span-3 h-9 px-2.5 text-xs bg-white border border-wbk-lightgrey outline-none focus:border-wbk-black"
                  />
                  <select
                    value={payoutForm.currency}
                    onChange={(e) =>
                      setPayoutForm((p) => ({ ...p, currency: e.target.value }))
                    }
                    className="sm:col-span-2 h-9 px-2 text-xs bg-white border border-wbk-lightgrey font-semibold outline-none"
                  >
                    <option value="GBP">GBP (£)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                  <input
                    type="text"
                    value={payoutForm.note}
                    onChange={(e) =>
                      setPayoutForm((p) => ({ ...p, note: e.target.value }))
                    }
                    placeholder="Note (e.g. Dec bank transfer)"
                    className="sm:col-span-4 h-9 px-2.5 text-xs bg-white border border-wbk-lightgrey outline-none focus:border-wbk-black"
                  />
                  <button
                    type="submit"
                    disabled={savingPayout}
                    className="sm:col-span-3 h-9 px-3 bg-wbk-black hover:bg-wbk-gold hover:text-wbk-black text-white text-[11px] font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50 transition-colors"
                  >
                    {savingPayout ? "Saving..." : "Record Payout"}
                  </button>
                </form>

                {/* Payout History List */}
                {Array.isArray(selectedCampaign.stats?.payouts) &&
                selectedCampaign.stats.payouts.length > 0 ? (
                  <div className="divide-y divide-wbk-lightgrey/50 text-xs">
                    {selectedCampaign.stats.payouts.map((pay) => (
                      <div
                        key={pay.id}
                        className="py-2 flex items-center justify-between gap-2"
                      >
                        <div>
                          <span className="font-bold text-wbk-black">
                            {CURRENCY_SYM[pay.currency] || `${pay.currency} `}
                            {Number(pay.amount || 0).toFixed(2)}
                          </span>
                          {pay.note && (
                            <span className="ml-2 text-wbk-brown">{pay.note}</span>
                          )}
                        </div>
                        <span className="text-[11px] text-wbk-brown">
                          {formatDateTime(pay.paid_at)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-wbk-brown">No payouts recorded yet.</p>
                )}
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="px-6 py-3.5 border-t border-wbk-lightgrey bg-[#FBF9F8] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleActive(selectedCampaign)}
                  disabled={togglingId === selectedCampaign.id}
                  className="px-3.5 py-2 border border-wbk-lightgrey bg-white hover:border-wbk-black text-xs font-semibold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                >
                  {selectedCampaign.active ? (
                    <>
                      <IconPlayerPause size={14} />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <IconPlayerPlay size={14} className="text-emerald-600" />
                      <span>Activate</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteInfluencer(selectedCampaign)}
                  className="px-3 py-2 border border-wbk-lightgrey bg-white hover:border-red-600 hover:text-red-600 text-xs font-semibold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                >
                  <IconTrash size={14} />
                  <span>Delete</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => openEditModal(selectedCampaign)}
                className="px-4 py-2 bg-wbk-black hover:bg-wbk-gold hover:text-wbk-black text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <IconEdit size={14} />
                <span>Edit Influencer &amp; Rules</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ── CREATE / EDIT INFLUENCER CAMPAIGN MODAL ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-wbk-lightgrey w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 z-10 bg-white border-b border-wbk-lightgrey px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconSparkles size={18} className="text-wbk-gold" />
                <h2 className="font-new-york text-xl text-wbk-black">
                  {form.id ? `Edit Influencer: ${form.code}` : "Create Influencer Partner & Code"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-wbk-brown hover:text-wbk-black cursor-pointer"
              >
                <IconX size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveInfluencer} className="p-6 space-y-6 text-xs">
              {/* 1. Code & Discount */}
              <div className="space-y-4">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-wbk-black border-b border-wbk-lightgrey pb-1.5">
                  1. Affiliate Code &amp; Customer Discount
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Coupon Code *</label>
                    <div className="flex gap-1">
                      <input
                        type="text"
                        required
                        value={form.code}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""),
                          })
                        }
                        placeholder="e.g. ANNA10"
                        className="w-full px-3 py-2 border border-wbk-lightgrey focus:border-wbk-black outline-none font-mono font-bold uppercase"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            code: `INF${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
                          })
                        }
                        className="px-2.5 border border-wbk-lightgrey hover:border-wbk-black bg-[#F8F7F5] text-[10px] font-semibold cursor-pointer"
                      >
                        Auto
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Discount Type</label>
                    <select
                      value={form.discount_type}
                      onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
                      className="w-full px-3 py-2 border border-wbk-lightgrey bg-white outline-none"
                    >
                      <option value="percent">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (£ / € / $)</option>
                    </select>
                  </div>
                  {form.discount_type === "percent" ? (
                    <div>
                      <label className="block font-semibold mb-1">Discount (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="95"
                        step="0.5"
                        value={form.discount_value}
                        onChange={(e) =>
                          setForm({ ...form, discount_value: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2 border border-wbk-lightgrey focus:border-wbk-black outline-none"
                      />
                    </div>
                  ) : (
                    <div className="flex items-end pb-2">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.active}
                          onChange={(e) => setForm({ ...form, active: e.target.checked })}
                          className="accent-wbk-black"
                        />
                        <span className="font-semibold">Code Active</span>
                      </label>
                    </div>
                  )}
                </div>

                {form.discount_type === "fixed" && (
                  <div className="grid grid-cols-3 gap-3 bg-[#FAF8F5] p-3 border border-wbk-lightgrey">
                    {["GBP", "EUR", "USD"].map((curr) => (
                      <div key={curr}>
                        <label className="block font-semibold mb-1">
                          Fixed Discount ({CURRENCY_SYM[curr]} {curr})
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={form.fixed_amounts?.[curr] ?? 0}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              fixed_amounts: {
                                ...form.fixed_amounts,
                                [curr]: Number(e.target.value),
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 border border-wbk-lightgrey bg-white outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(e) => setForm({ ...form, active: e.target.checked })}
                      className="accent-wbk-black"
                    />
                    <span className="font-semibold">Active</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.allow_stack_with_promotions}
                      onChange={(e) =>
                        setForm({ ...form, allow_stack_with_promotions: e.target.checked })
                      }
                      className="accent-wbk-black"
                    />
                    <span>Stackable with Sale Campaigns</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.allow_stack_with_delivery_discount}
                      onChange={(e) =>
                        setForm({ ...form, allow_stack_with_delivery_discount: e.target.checked })
                      }
                      className="accent-wbk-black"
                    />
                    <span>Stackable with -5% Slow Delivery</span>
                  </label>
                </div>
              </div>

              {/* 2. Influencer Profile, Avatar & Commission */}
              <div className="space-y-4 p-4 bg-[#FAF8F5] border border-wbk-lightgrey">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-wbk-black border-b border-wbk-lightgrey pb-2 flex items-center gap-1.5">
                  <IconUsers size={15} className="text-wbk-gold" />
                  <span>2. Influencer Profile, Avatar &amp; Commission</span>
                </h3>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="relative w-16 h-16 rounded-full bg-white border-2 border-wbk-gold overflow-hidden shrink-0 flex items-center justify-center">
                    {form.influencer_avatar ? (
                      <img
                        src={form.influencer_avatar}
                        alt="Influencer avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-lg font-bold text-wbk-brown">
                        {(form.influencer_name?.[0] || "?").toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <label className="block font-semibold">
                      Portrait Photo (shown in welcome popup &amp; portal)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-wbk-black hover:bg-wbk-gold hover:text-wbk-black text-white text-[11px] font-semibold cursor-pointer transition-colors">
                        {uploadingAvatar ? (
                          <IconLoader2 size={14} className="animate-spin" />
                        ) : (
                          <IconUpload size={14} />
                        )}
                        <span>{uploadingAvatar ? "Uploading..." : "Upload Photo"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={form.influencer_avatar}
                        onChange={(e) =>
                          setForm({ ...form, influencer_avatar: e.target.value })
                        }
                        placeholder="Or paste image URL..."
                        className="flex-1 min-w-[180px] px-2.5 py-1.5 border border-wbk-lightgrey bg-white text-[11px] outline-none"
                      />
                      {form.influencer_avatar && (
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, influencer_avatar: "" })}
                          className="text-[11px] text-red-600 underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Influencer Name *</label>
                    <input
                      type="text"
                      required
                      value={form.influencer_name}
                      onChange={(e) =>
                        setForm({ ...form, influencer_name: e.target.value })
                      }
                      placeholder="e.g. Anna Smith"
                      className="w-full px-3 py-2 border border-wbk-lightgrey bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Social Handle</label>
                    <input
                      type="text"
                      value={form.influencer_handle}
                      onChange={(e) =>
                        setForm({ ...form, influencer_handle: e.target.value })
                      }
                      placeholder="@annasmith"
                      className="w-full px-3 py-2 border border-wbk-lightgrey bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">
                      Account Email (links Partner Portal)
                    </label>
                    <input
                      type="email"
                      value={form.influencer_email}
                      onChange={(e) =>
                        setForm({ ...form, influencer_email: e.target.value })
                      }
                      placeholder="anna@example.com"
                      className="w-full px-3 py-2 border border-wbk-lightgrey bg-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Commission Rate (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      step="0.5"
                      value={form.commission_percent}
                      onChange={(e) =>
                        setForm({ ...form, commission_percent: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-wbk-lightgrey bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Cookie Window (days)</label>
                    <input
                      type="number"
                      min="1"
                      max="365"
                      value={form.cookie_days}
                      onChange={(e) =>
                        setForm({ ...form, cookie_days: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-wbk-lightgrey bg-white outline-none"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.auto_apply_on_ref}
                        onChange={(e) =>
                          setForm({ ...form, auto_apply_on_ref: e.target.checked })
                        }
                        className="accent-wbk-black"
                      />
                      <span className="font-semibold">Auto-apply on ?ref= link</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1">
                    Custom Welcome Message (optional — leave blank for auto localized text)
                  </label>
                  <input
                    type="text"
                    value={form.influencer_message}
                    onChange={(e) =>
                      setForm({ ...form, influencer_message: e.target.value })
                    }
                    placeholder="e.g. You get 10% OFF everything courtesy of Anna!"
                    className="w-full px-3 py-2 border border-wbk-lightgrey bg-white outline-none"
                  />
                </div>
              </div>

              {/* 3. Restrictions, Markets & Validity */}
              <div className="space-y-4">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-wbk-black border-b border-wbk-lightgrey pb-1.5">
                  3. Restrictions, Markets &amp; Validity
                </h3>

                <div>
                  <label className="block font-semibold mb-1.5">
                    Allowed Markets (leave all unchecked for All Markets)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {MARKETS.map((m) => {
                      const active = (form.target_markets || []).includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleFormArray("target_markets", m.id)}
                          className={`px-3 py-1 border text-[11px] font-semibold cursor-pointer ${
                            active
                              ? "bg-wbk-black text-white border-wbk-black"
                              : "bg-white text-wbk-black border-wbk-lightgrey hover:border-wbk-black"
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1.5">
                    Allowed Categories (leave all unchecked for All Categories)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => {
                      const active = (form.target_categories || []).includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleFormArray("target_categories", cat.id)}
                          className={`px-3 py-1 border text-[11px] font-semibold cursor-pointer ${
                            active
                              ? "bg-wbk-black text-white border-wbk-black"
                              : "bg-white text-wbk-black border-wbk-lightgrey hover:border-wbk-black"
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Min Order Amount</label>
                    <input
                      type="number"
                      min="0"
                      value={form.min_order_amount}
                      onChange={(e) =>
                        setForm({ ...form, min_order_amount: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-wbk-lightgrey outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Max Uses (blank = ∞)</label>
                    <input
                      type="number"
                      min="1"
                      value={form.max_uses}
                      onChange={(e) => setForm({ ...form, max_uses: e.target.value })}
                      placeholder="Unlimited"
                      className="w-full px-3 py-2 border border-wbk-lightgrey outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Start Date</label>
                    <input
                      type="date"
                      value={form.start_date}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                      className="w-full px-3 py-2 border border-wbk-lightgrey outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">End Date</label>
                    <input
                      type="date"
                      value={form.end_date}
                      onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                      className="w-full px-3 py-2 border border-wbk-lightgrey outline-none"
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.one_per_customer}
                    onChange={(e) =>
                      setForm({ ...form, one_per_customer: e.target.checked })
                    }
                    className="accent-wbk-black"
                  />
                  <span>Limit to 1 use per customer email</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-wbk-lightgrey">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-wbk-lightgrey text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingForm}
                  className="px-6 py-2 bg-wbk-black hover:bg-wbk-gold hover:text-wbk-black text-white text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {savingForm ? "Saving..." : "Save Influencer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
