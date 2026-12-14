"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  IconTicket,
  IconPlus,
  IconEdit,
  IconTrash,
  IconCopy,
  IconCheck,
  IconRefresh,
  IconDownload,
  IconShoppingBag,
  IconX,
  IconLoader2,
  IconSparkles,
  IconArrowRight,
  IconTag,
} from "@tabler/icons-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

const MARKETS = [
  { id: "en", label: "UK (GBP)" },
  { id: "us", label: "US (USD)" },
  { id: "de", label: "DE (EUR)" },
  { id: "fr", label: "FR (EUR)" },
  { id: "es", label: "ES (EUR)" },
  { id: "it", label: "IT (EUR)" },
  { id: "por", label: "POR (EUR)" },
];

const CATEGORIES = [
  { id: "beds", label: "Wall Beds" },
  { id: "tables", label: "Smart Tables" },
  { id: "sofas", label: "Sofas" },
  { id: "mattresses", label: "Mattresses" },
  { id: "cabinets", label: "Cabinets" },
  { id: "extras", label: "Accessories" },
];

const CURRENCY_SYM = { GBP: "£", EUR: "€", USD: "$" };

function formatCurrencyMap(map = {}) {
  const entries = Object.entries(map || {}).filter(([, v]) => Number(v) > 0);
  if (entries.length === 0) return "—";
  return entries
    .map(([c, v]) => `${CURRENCY_SYM[c] || c + " "}${Number(v).toFixed(2)}`)
    .join(" • ");
}

const EMPTY_COUPON_FORM = {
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
  is_influencer: false,
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all"); // all | standard | influencer
  const [copiedId, setCopiedId] = useState("");
  const [feedback, setFeedback] = useState(null);

  // Create / Edit Modal (Standard Discount Coupons ONLY)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_COUPON_FORM);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/coupons", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setCoupons(data.coupons || []);
        setAnalytics(data.analytics || {});
      }
    } catch (err) {
      console.error("Failed loading coupons:", err);
      setFeedback({ type: "error", text: "Failed to load coupons." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totals = useMemo(() => {
    let activeCount = 0;
    let standardCount = 0;
    let influencerCount = 0;
    let totalOrders = 0;
    for (const c of coupons) {
      if (c.active) activeCount++;
      if (c.is_influencer) influencerCount++;
      else standardCount++;
      const st = analytics[c.code];
      if (st) totalOrders += Number(st.ordersCount || 0);
    }
    return { activeCount, standardCount, influencerCount, totalOrders };
  }, [coupons, analytics]);

  const filteredCoupons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return coupons.filter((c) => {
      if (typeFilter === "standard" && c.is_influencer) return false;
      if (typeFilter === "influencer" && !c.is_influencer) return false;
      if (!q) return true;
      return (
        String(c.code || "").toLowerCase().includes(q) ||
        String(c.description || "").toLowerCase().includes(q) ||
        String(c.influencer_name || "").toLowerCase().includes(q) ||
        String(c.influencer_handle || "").toLowerCase().includes(q)
      );
    });
  }, [coupons, search, typeFilter]);

  const openCreateModal = () => {
    setForm({
      ...EMPTY_COUPON_FORM,
      fixed_amounts: { GBP: 50, EUR: 50, USD: 50 },
      is_influencer: false,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (c) => {
    if (c.is_influencer) return;
    setForm({
      ...EMPTY_COUPON_FORM,
      ...c,
      is_influencer: false,
      fixed_amounts: {
        GBP: c.fixed_amounts?.GBP ?? c.discount_value ?? 50,
        EUR: c.fixed_amounts?.EUR ?? c.discount_value ?? 50,
        USD: c.fixed_amounts?.USD ?? c.discount_value ?? 50,
      },
      max_uses: c.max_uses ?? "",
      start_date: c.start_date ? String(c.start_date).slice(0, 10) : "",
      end_date: c.end_date ? String(c.end_date).slice(0, 10) : "",
    });
    setIsModalOpen(true);
  };

  const toggleArrayValue = (field, val) => {
    setForm((prev) => {
      const arr = Array.isArray(prev[field]) ? prev[field] : [];
      return {
        ...prev,
        [field]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val],
      };
    });
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...form,
        is_influencer: false,
        commission_percent: 0,
        auto_apply_on_ref: false,
        start_date: form.start_date ? new Date(`${form.start_date}T00:00:00Z`).toISOString() : null,
        end_date: form.end_date ? new Date(`${form.end_date}T23:59:59Z`).toISOString() : null,
      };
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coupon: payload }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save coupon");
      }
      setCoupons(data.coupons || []);
      setAnalytics(data.analytics || {});
      setIsModalOpen(false);
      setFeedback({ type: "success", text: `Saved coupon ${data.coupon?.code}!` });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCoupon = async (coupon) => {
    if (coupon.is_influencer) return;
    if (!confirm(`Delete coupon "${coupon.code}"?`)) return;
    try {
      const res = await fetch(`/api/admin/coupons?id=${encodeURIComponent(coupon.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setCoupons(data.coupons || []);
        setAnalytics(data.analytics || {});
        setFeedback({ type: "success", text: `Deleted coupon ${coupon.code}.` });
      }
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const handleToggleActive = async (coupon) => {
    if (coupon.is_influencer) return;
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coupon: { ...coupon, active: !coupon.active } }),
      });
      const data = await res.json();
      if (data.success) {
        setCoupons(data.coupons || []);
        setAnalytics(data.analytics || {});
      }
    } catch {}
  };

  const handleCopy = (text, key) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId(""), 1800);
    } catch {}
  };

  const handleExportCsv = () => {
    const header = [
      "Code",
      "Type",
      "Active",
      "Description",
      "Discount",
      "Markets",
      "Orders",
      "Revenue",
      "Start Date",
      "End Date",
    ];
    const rows = filteredCoupons.map((c) => {
      const st = analytics[c.code] || {};
      const discStr =
        c.discount_type === "fixed"
          ? `Fixed £${c.fixed_amounts?.GBP || 0}/€${c.fixed_amounts?.EUR || 0}/$${c.fixed_amounts?.USD || 0}`
          : `${c.discount_value}%`;
      return [
        c.code,
        c.is_influencer ? "Influencer" : "Standard",
        c.active ? "Yes" : "No",
        c.description || c.influencer_name || "",
        discStr,
        c.target_markets?.length ? c.target_markets.join(", ") : "All",
        st.ordersCount || 0,
        formatCurrencyMap(st.revenueByCurrency),
        c.start_date || "",
        c.end_date || "",
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",");
    });
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wbk-coupons-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-poppins">
      <AdminPageHeader
        title="Discount Coupons"
        subtitle="Create and manage standard promo codes. Influencer affiliate codes are shown here for overview and managed exclusively under Influencers."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3.5 py-2 border border-wbk-lightgrey bg-white hover:border-wbk-black text-xs font-semibold text-wbk-black flex items-center gap-1.5 cursor-pointer"
            >
              <IconDownload size={15} />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={loadData}
              className="px-3.5 py-2 border border-wbk-lightgrey bg-white hover:border-wbk-black text-xs font-semibold text-wbk-black flex items-center gap-1.5 cursor-pointer"
            >
              <IconRefresh size={15} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2 bg-wbk-black hover:bg-wbk-gold hover:text-wbk-black text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <IconPlus size={15} />
              <span>New Coupon</span>
            </button>
          </div>
        }
      />

      {feedback && (
        <div
          className={`p-3 text-xs border flex items-center justify-between ${
            feedback.type === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : "bg-emerald-50 border-emerald-200 text-emerald-900"
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="cursor-pointer">
            <IconX size={14} />
          </button>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-wbk-lightgrey p-4">
          <div className="flex items-center justify-between text-xs text-wbk-brown">
            <span>Active Codes</span>
            <IconTicket size={16} className="text-wbk-gold" />
          </div>
          <div className="text-2xl font-bold text-wbk-black mt-1">
            {totals.activeCount}{" "}
            <span className="text-xs font-normal text-wbk-brown">/ {coupons.length}</span>
          </div>
        </div>
        <div className="bg-white border border-wbk-lightgrey p-4">
          <div className="flex items-center justify-between text-xs text-wbk-brown">
            <span>Standard Coupons</span>
            <IconTag size={16} className="text-wbk-gold" />
          </div>
          <div className="text-2xl font-bold text-wbk-black mt-1">{totals.standardCount}</div>
        </div>
        <div className="bg-white border border-wbk-lightgrey p-4">
          <div className="flex items-center justify-between text-xs text-wbk-brown">
            <span>Influencer Codes</span>
            <IconSparkles size={16} className="text-wbk-gold" />
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold text-wbk-black">{totals.influencerCount}</span>
            <Link
              href="/admin/influencers"
              className="text-[11px] font-semibold text-wbk-black hover:text-wbk-gold inline-flex items-center gap-0.5"
            >
              <span>Manage</span>
              <IconArrowRight size={12} />
            </Link>
          </div>
        </div>
        <div className="bg-white border border-wbk-lightgrey p-4">
          <div className="flex items-center justify-between text-xs text-wbk-brown">
            <span>Total Redemptions</span>
            <IconShoppingBag size={16} className="text-wbk-gold" />
          </div>
          <div className="text-2xl font-bold text-wbk-black mt-1">{totals.totalOrders}</div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-wbk-lightgrey p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by coupon code or description..."
          className="px-3 py-1.5 text-xs border border-wbk-lightgrey focus:border-wbk-black outline-none w-full sm:w-80"
        />
        <div className="flex items-center gap-1.5 text-xs">
          {[
            { id: "all", label: `All (${coupons.length})` },
            { id: "standard", label: `Standard (${totals.standardCount})` },
            { id: "influencer", label: `Influencer (${totals.influencerCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`px-3 py-1.5 border text-[11px] font-semibold cursor-pointer transition-colors ${
                typeFilter === tab.id
                  ? "bg-wbk-black text-white border-wbk-black"
                  : "bg-white text-wbk-brown border-wbk-lightgrey hover:border-wbk-black hover:text-wbk-black"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Coupons Table */}
      <div className="bg-white border border-wbk-lightgrey overflow-x-auto">
        {loading ? (
          <div className="py-12 text-center text-xs text-wbk-brown flex items-center justify-center gap-2">
            <IconLoader2 size={18} className="animate-spin" />
            <span>Loading coupons...</span>
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="py-14 text-center space-y-3">
            <IconTicket size={32} className="mx-auto text-wbk-brown/40" />
            <p className="text-sm font-semibold text-wbk-black">No coupons found</p>
            <p className="text-xs text-wbk-brown max-w-md mx-auto">
              Create a standard promo code here, or manage influencer codes under{" "}
              <Link href="/admin/influencers" className="underline font-semibold text-wbk-black">
                Influencers
              </Link>
              .
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2 bg-wbk-black text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              + Create First Coupon
            </button>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F7F5] border-b border-wbk-lightgrey text-[10px] uppercase tracking-wider text-wbk-brown">
              <tr>
                <th className="py-3 px-4">Code &amp; Type</th>
                <th className="py-3 px-4">Discount &amp; Rules</th>
                <th className="py-3 px-4">Validity</th>
                <th className="py-3 px-4">Usage &amp; Revenue</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wbk-lightgrey/60">
              {filteredCoupons.map((c) => {
                const st = analytics[c.code] || {};
                const isExpired = Boolean(c.end_date && Date.now() > new Date(c.end_date).getTime());

                return (
                  <tr key={c.id} className="hover:bg-[#FCFBF9]">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-sm text-wbk-black">{c.code}</span>
                        {c.is_influencer ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase bg-amber-100 text-amber-900 rounded-full">
                            <IconSparkles size={10} />
                            Influencer
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-[10px] font-semibold uppercase bg-[#F4F2F0] text-wbk-brown rounded-full">
                            Standard
                          </span>
                        )}
                        {c.is_influencer ? (
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full ${
                              !c.active
                                ? "bg-gray-100 text-gray-500"
                                : isExpired
                                  ? "bg-red-100 text-red-700"
                                  : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {!c.active ? "Paused" : isExpired ? "Expired" : "Active"}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleToggleActive(c)}
                            className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full cursor-pointer ${
                              !c.active
                                ? "bg-gray-100 text-gray-500"
                                : isExpired
                                  ? "bg-red-100 text-red-700"
                                  : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {!c.active ? "Paused" : isExpired ? "Expired" : "Active"}
                          </button>
                        )}
                      </div>
                      {c.is_influencer ? (
                        <div className="text-[11px] text-wbk-brown mt-1">
                          Partner: <strong className="text-wbk-black">{c.influencer_name || "—"}</strong>
                          {c.influencer_handle ? ` (${c.influencer_handle})` : ""}
                        </div>
                      ) : (
                        c.description && (
                          <div className="text-[11px] text-wbk-brown mt-1">{c.description}</div>
                        )
                      )}
                    </td>

                    <td className="py-3.5 px-4 space-y-1">
                      <div className="font-bold text-wbk-black">
                        {c.discount_type === "fixed"
                          ? `Fixed £${c.fixed_amounts?.GBP || 0} / €${c.fixed_amounts?.EUR || 0} / $${c.fixed_amounts?.USD || 0}`
                          : `${c.discount_value}% OFF`}
                      </div>
                      <div className="flex flex-wrap gap-1 text-[10px]">
                        <span className="px-1.5 py-0.5 bg-[#F4F2F0] text-wbk-brown">
                          {c.target_markets?.length
                            ? c.target_markets.map((m) => m.toUpperCase()).join(", ")
                            : "All Markets"}
                        </span>
                        {c.target_categories?.length > 0 && (
                          <span className="px-1.5 py-0.5 bg-[#F4F2F0] text-wbk-brown">
                            Cats: {c.target_categories.join(", ")}
                          </span>
                        )}
                        <span
                          className={`px-1.5 py-0.5 ${
                            c.allow_stack_with_promotions
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {c.allow_stack_with_promotions ? "Stacks w/ Sale" : "No Sale Stack"}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 ${
                            c.allow_stack_with_delivery_discount
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {c.allow_stack_with_delivery_discount
                            ? "Stacks w/ -5% Deliv"
                            : "No -5% Deliv Stack"}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-[11px] text-wbk-brown whitespace-nowrap">
                      <div>Start: {c.start_date ? String(c.start_date).slice(0, 10) : "Immediate"}</div>
                      <div className={isExpired ? "text-red-600 font-semibold" : ""}>
                        End: {c.end_date ? String(c.end_date).slice(0, 10) : "No expiry"}
                      </div>
                      {c.max_uses && <div>Max uses: {c.max_uses}</div>}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="text-wbk-black">
                        <strong>{st.ordersCount || 0}</strong> orders
                      </div>
                      <div className="text-[11px] text-wbk-brown">
                        Sales: <strong className="text-wbk-black">{formatCurrencyMap(st.revenueByCurrency)}</strong>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {c.is_influencer ? (
                        <Link
                          href={`/admin/influencers?code=${encodeURIComponent(c.code)}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF5EA] hover:bg-wbk-black hover:text-white border border-wbk-gold/50 text-wbk-black text-[11px] font-semibold transition-colors"
                        >
                          <IconSparkles size={13} className="text-wbk-gold" />
                          <span>Manage in Influencers</span>
                          <IconArrowRight size={13} />
                        </Link>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopy(c.code, `code-${c.id}`)}
                            title="Copy code"
                            className="px-2.5 py-1.5 border border-wbk-lightgrey hover:border-wbk-black bg-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === `code-${c.id}` ? (
                              <IconCheck size={13} className="text-emerald-600" />
                            ) : (
                              <IconCopy size={13} />
                            )}
                            <span>{copiedId === `code-${c.id}` ? "Copied" : "Copy"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(c)}
                            title="Edit coupon"
                            className="p-1.5 border border-wbk-lightgrey hover:border-wbk-black bg-white cursor-pointer"
                          >
                            <IconEdit size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCoupon(c)}
                            title="Delete coupon"
                            className="p-1.5 border border-wbk-lightgrey hover:border-red-600 hover:text-red-600 bg-white cursor-pointer"
                          >
                            <IconTrash size={14} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* ── CREATE / EDIT STANDARD COUPON MODAL ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-wbk-lightgrey w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 z-10 bg-white border-b border-wbk-lightgrey px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconTicket size={18} className="text-wbk-gold" />
                <h2 className="font-new-york text-xl text-wbk-black">
                  {form.id ? `Edit Coupon: ${form.code}` : "Create Standard Discount Coupon"}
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

            <form onSubmit={handleSaveCoupon} className="p-6 space-y-6 text-xs">
              {/* 1. Code & Discount */}
              <div className="space-y-4">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-wbk-black border-b border-wbk-lightgrey pb-1.5">
                  1. Coupon Code &amp; Discount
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
                        placeholder="e.g. WELCOME10"
                        className="w-full px-3 py-2 border border-wbk-lightgrey focus:border-wbk-black outline-none font-mono font-bold uppercase"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            code: `WBK${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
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
                        onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })}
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
                        <span className="font-semibold">Coupon Active</span>
                      </label>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-semibold mb-1">Internal Description (optional)</label>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="e.g. Newsletter welcome code or customer goodwill discount"
                    className="w-full px-3 py-2 border border-wbk-lightgrey focus:border-wbk-black outline-none"
                  />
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
                    <span>Stackable with active Sale Campaigns</span>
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

              {/* 2. Restrictions, Markets & Validity */}
              <div className="space-y-4">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-wbk-black border-b border-wbk-lightgrey pb-1.5">
                  2. Restrictions, Markets &amp; Validity
                </h3>

                <div>
                  <label className="block font-semibold mb-1.5">
                    Allowed Markets / Countries (leave all unchecked for All Markets)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {MARKETS.map((m) => {
                      const active = (form.target_markets || []).includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleArrayValue("target_markets", m.id)}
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
                          onClick={() => toggleArrayValue("target_categories", cat.id)}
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
                      onChange={(e) => setForm({ ...form, min_order_amount: Number(e.target.value) })}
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
                    onChange={(e) => setForm({ ...form, one_per_customer: e.target.checked })}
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
                  disabled={saving}
                  className="px-6 py-2 bg-wbk-black hover:bg-wbk-gold hover:text-wbk-black text-white text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : "Save Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
