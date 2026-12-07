"use client";

import { Fragment, useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  IconGift,
  IconPlus,
  IconSearch,
  IconRefresh,
  IconCheck,
  IconX,
  IconCopy,
  IconMail,
  IconTrash,
  IconExternalLink,
  IconShieldLock,
  IconWorld,
  IconChevronDown,
  IconChevronUp,
  IconEdit,
  IconLoader2,
  IconAlertCircle,
  IconBan,
  IconPlayerPlay,
} from "@tabler/icons-react";
import {
  GIFT_CARD_DENOMINATIONS,
  formatGiftCardMoney,
  getCurrencySymbol,
} from "@/lib/gift-cards";

const INITIAL_FORM = {
  currency: "GBP",
  amount: 200,
  code: "",
  recipient_name: "",
  recipient_email: "",
  sender_name: "Wall Bed King",
  message: "",
  note: "",
  locale: "en",
  send_email: true,
};

export default function AdminGiftCardsPage() {
  const [cards, setCards] = useState([]);
  const [config, setConfig] = useState({
    storefront_mode: "admin_only",
    denominations: GIFT_CARD_DENOMINATIONS,
  });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [togglingMode, setTogglingMode] = useState(false);
  const [toast, setToast] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [currencyFilter, setCurrencyFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [expandedId, setExpandedId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [busyCardId, setBusyCardId] = useState(null);

  // Create Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  // Balance Adjust Modal
  const [adjustCard, setAdjustCard] = useState(null);
  const [adjustValue, setAdjustValue] = useState("");
  const [adjustNote, setAdjustNote] = useState("");
  const [savingAdjust, setSavingAdjust] = useState(false);

  const showToast = useCallback((type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/gift-cards?_t=${Date.now()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (data?.success) {
        setCards(Array.isArray(data.cards) ? data.cards : []);
        if (data.config) setConfig(data.config);
        if (data.stats) setStats(data.stats);
      } else {
        showToast("error", data?.error || "Failed to load gift cards.");
      }
    } catch (err) {
      showToast("error", err?.message || "Failed to load gift cards.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleStorefrontMode = async () => {
    const nextMode =
      config.storefront_mode === "live" ? "admin_only" : "live";

    if (
      nextMode === "live" &&
      !window.confirm(
        "Switch Digital Gift Cards to LIVE on the storefront? Customers will be able to access /gift-cards and redeem gift cards in cart & checkout."
      )
    ) {
      return;
    }

    setTogglingMode(true);
    try {
      const res = await fetch("/api/admin/gift-cards", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_config",
          storefront_mode: nextMode,
        }),
      });
      const data = await res.json();
      if (data?.success && data?.config) {
        setConfig(data.config);
        window.dispatchEvent(new Event("wbk_gift_cards_config_updated"));
        showToast(
          "success",
          nextMode === "live"
            ? "Gift cards are now LIVE on the storefront."
            : "Gift cards switched back to Admin Preview Only (hidden from customers)."
        );
      } else {
        showToast("error", data?.error || "Could not update visibility mode.");
      }
    } catch (err) {
      showToast("error", err?.message || "Could not update visibility mode.");
    } finally {
      setTogglingMode(false);
    }
  };

  const handleCreateManual = async (e) => {
    e.preventDefault();
    setCreateError("");
    setCreating(true);
    try {
      const res = await fetch("/api/admin/gift-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount),
        }),
      });
      const data = await res.json();
      if (data?.success) {
        setCards(data.cards || []);
        if (data.stats) setStats(data.stats);
        setShowCreateModal(false);
        setForm(INITIAL_FORM);
        const emailNote =
          form.send_email && form.recipient_email
            ? data.emailResult?.success
              ? " & email sent!"
              : ` (email warning: ${data.emailResult?.error || "failed"})`
            : "";
        showToast(
          "success",
          `Gift card ${data.card?.code} created${emailNote}`
        );
      } else {
        setCreateError(data?.error || "Failed to create gift card.");
      }
    } catch (err) {
      setCreateError(err?.message || "Failed to create gift card.");
    } finally {
      setCreating(false);
    }
  };

  const handleToggleCardStatus = async (card) => {
    const nextStatus = card.status === "disabled" ? "active" : "disabled";
    setBusyCardId(card.id);
    try {
      const res = await fetch("/api/admin/gift-cards", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: card.id, status: nextStatus }),
      });
      const data = await res.json();
      if (data?.success) {
        setCards(data.cards || []);
        if (data.stats) setStats(data.stats);
        showToast(
          "success",
          `Gift card ${card.code} is now ${nextStatus}.`
        );
      } else {
        showToast("error", data?.error || "Could not update gift card.");
      }
    } finally {
      setBusyCardId(null);
    }
  };

  const handleResendEmail = async (card) => {
    const target =
      card.recipient_email ||
      card.purchaser_email ||
      window.prompt("Enter email address to send this gift card to:", "");
    if (!target) return;

    setBusyCardId(card.id);
    try {
      const res = await fetch("/api/admin/gift-cards", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resend_email",
          id: card.id,
          email: target,
        }),
      });
      const data = await res.json();
      if (data?.success) {
        setCards(data.cards || []);
        showToast("success", `Gift card email sent to ${target}.`);
      } else {
        showToast("error", data?.error || "Failed to send email.");
      }
    } finally {
      setBusyCardId(null);
    }
  };

  const handleSaveAdjust = async (e) => {
    e.preventDefault();
    if (!adjustCard) return;
    setSavingAdjust(true);
    try {
      const res = await fetch("/api/admin/gift-cards", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: adjustCard.id,
          remaining_balance: Number(adjustValue),
          adjustment_note: adjustNote || "Manual admin balance adjustment",
        }),
      });
      const data = await res.json();
      if (data?.success) {
        setCards(data.cards || []);
        if (data.stats) setStats(data.stats);
        setAdjustCard(null);
        showToast("success", `Balance updated for ${adjustCard.code}.`);
      } else {
        showToast("error", data?.error || "Failed to update balance.");
      }
    } finally {
      setSavingAdjust(false);
    }
  };

  const handleDeleteCard = async (card) => {
    if (
      !window.confirm(
        `Delete gift card ${card.code} (${formatGiftCardMoney(card.remaining_balance, card.currency)} remaining)? This cannot be undone.`
      )
    ) {
      return;
    }
    setBusyCardId(card.id);
    try {
      const res = await fetch(
        `/api/admin/gift-cards?id=${encodeURIComponent(card.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (data?.success) {
        setCards(data.cards || []);
        if (data.stats) setStats(data.stats);
        showToast("success", `Deleted gift card ${card.code}.`);
      } else {
        showToast("error", data?.error || "Failed to delete gift card.");
      }
    } finally {
      setBusyCardId(null);
    }
  };

  const handleCopy = (text, id) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cards.filter((c) => {
      if (currencyFilter !== "ALL" && c.currency !== currencyFilter) return false;
      if (statusFilter !== "ALL") {
        const effectiveStatus =
          c.status === "disabled"
            ? "disabled"
            : Number(c.remaining_balance) <= 0 || c.status === "depleted"
              ? "depleted"
              : "active";
        if (effectiveStatus !== statusFilter) return false;
      }
      if (!q) return true;
      return (
        String(c.code || "").toLowerCase().includes(q) ||
        String(c.recipient_name || "").toLowerCase().includes(q) ||
        String(c.recipient_email || "").toLowerCase().includes(q) ||
        String(c.purchaser_email || "").toLowerCase().includes(q) ||
        String(c.purchased_order_id || "").toLowerCase().includes(q)
      );
    });
  }, [cards, search, currencyFilter, statusFilter]);

  const isLive = config.storefront_mode === "live";

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto space-y-6 font-poppins">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 shadow-lg border text-xs font-medium flex items-center gap-2 ${
            toast.type === "error"
              ? "bg-red-50 border-red-300 text-red-800"
              : "bg-emerald-50 border-emerald-300 text-emerald-900"
          }`}
        >
          {toast.type === "error" ? (
            <IconAlertCircle size={16} />
          ) : (
            <IconCheck size={16} />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <IconGift size={24} className="text-[#C5A059]" />
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Digital Gift Cards
            </h1>
            <span
              className={`px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded-full border ${
                isLive
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-300"
              }`}
            >
              {isLive ? "Live on Storefront" : "Admin Preview Only"}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Market-locked digital gift cards (£100/£200/£500 UK • €100/€200/€500 EU • $100/$200/$500 US). Never expire, partial balance preserved, stackable with coupons &amp; sales.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg cursor-pointer"
          >
            <IconRefresh size={15} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCreateError("");
              setShowCreateModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-black hover:bg-neutral-800 rounded-lg cursor-pointer shadow-xs"
          >
            <IconPlus size={15} />
            <span>Issue Gift Card</span>
          </button>
        </div>
      </div>

      {/* Storefront Visibility Control & Preview Links */}
      <div
        className={`p-5 border rounded-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
          isLive
            ? "bg-emerald-50/70 border-emerald-200"
            : "bg-amber-50/80 border-amber-200"
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
              isLive
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {isLive ? <IconWorld size={20} /> : <IconShieldLock size={20} />}
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-900 font-poppins">
              {isLive
                ? "Storefront Status: LIVE (Publicly Visible)"
                : "Storefront Status: ADMIN PREVIEW ONLY (Hidden from Customers)"}
            </h2>
            <p className="text-xs text-gray-600 mt-0.5 max-w-2xl">
              {isLive
                ? "Customers can purchase digital gift cards on /gift-cards and redeem codes in Cart & Checkout across UK, EU, and US stores."
                : "Regular visitors see a 404 on /gift-cards and do NOT see gift card redemption fields in Cart or Checkout. Only logged-in Admins can preview & test."}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-2.5">
              <span className="text-[11px] font-medium text-gray-500">
                Preview Storefront:
              </span>
              {[
                { label: "UK (£ GBP)", href: "/en/gift-cards" },
                { label: "EU DE (€ EUR)", href: "/de/gift-cards" },
                { label: "US ($ USD)", href: "/us/gift-cards" },
              ].map((lnk) => (
                <Link
                  key={lnk.href}
                  href={lnk.href}
                  target="_blank"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-white border border-gray-300 text-gray-800 hover:border-black rounded-md transition-colors"
                >
                  <span>{lnk.label}</span>
                  <IconExternalLink size={12} />
                </Link>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleStorefrontMode}
          disabled={togglingMode}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors shrink-0 cursor-pointer flex items-center justify-center gap-2 ${
            isLive
              ? "bg-amber-700 text-white hover:bg-amber-800"
              : "bg-emerald-700 text-white hover:bg-emerald-800"
          }`}
        >
          {togglingMode ? (
            <IconLoader2 size={15} className="animate-spin" />
          ) : isLive ? (
            <IconShieldLock size={15} />
          ) : (
            <IconWorld size={15} />
          )}
          <span>
            {isLive ? "Hide (Switch to Admin Preview)" : "Publish Live to Storefront"}
          </span>
        </button>
      </div>

      {/* Multi-Currency KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Issued Cards
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {stats?.totalCards ?? 0}
          </div>
          <div className="flex items-center gap-3 mt-2 text-[11px] text-gray-500">
            <span className="text-emerald-700 font-medium">
              {stats?.activeCards ?? 0} active
            </span>
            <span>•</span>
            <span>{stats?.depletedCards ?? 0} redeemed</span>
            <span>•</span>
            <span className="text-red-600">{stats?.disabledCards ?? 0} disabled</span>
          </div>
        </div>

        {["GBP", "EUR", "USD"].map((curr) => {
          const cStats = stats?.byCurrency?.[curr] || {
            issued: 0,
            remaining: 0,
            redeemed: 0,
            count: 0,
          };
          const marketLabel =
            curr === "GBP" ? "UK Store (GBP)" : curr === "USD" ? "US Store (USD)" : "EU Store (EUR)";
          return (
            <div key={curr} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  {marketLabel}
                </span>
                <span className="text-[11px] font-mono text-gray-400">
                  {cStats.count} cards
                </span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-1">
                {formatGiftCardMoney(cStats.remaining, curr)}
                <span className="text-[11px] font-normal text-gray-500 ml-1.5">
                  outstanding
                </span>
              </div>
              <div className="flex items-center justify-between mt-2 text-[11px] text-gray-500">
                <span>Issued: {formatGiftCardMoney(cStats.issued, curr)}</span>
                <span className="text-emerald-700 font-medium">
                  Used: {formatGiftCardMoney(cStats.redeemed, curr)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <IconSearch
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by code, recipient, email, or order ID..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border border-gray-200 rounded-lg overflow-hidden text-xs">
            {["ALL", "GBP", "EUR", "USD"].map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrencyFilter(curr)}
                className={`px-3 py-1.5 font-medium cursor-pointer ${
                  currencyFilter === curr
                    ? "bg-black text-white"
                    : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {curr}
              </button>
            ))}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:border-black cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="active">Active</option>
            <option value="depleted">Depleted (0 left)</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>
      </div>

      {/* Cards Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center text-gray-500 text-xs gap-2">
            <IconLoader2 size={18} className="animate-spin" />
            <span>Loading gift cards...</span>
          </div>
        ) : filteredCards.length === 0 ? (
          <div className="py-16 text-center space-y-3 px-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
              <IconGift size={24} />
            </div>
            <p className="text-sm font-semibold text-gray-800">
              No gift cards found
            </p>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              Issue a manual test gift card right here or place a test order via the Admin Preview page to see automated email delivery and balance tracking in action.
            </p>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-black hover:bg-neutral-800 rounded-lg cursor-pointer"
            >
              <IconPlus size={14} />
              <span>Issue First Gift Card</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  <th className="py-3 px-4">Code &amp; Source</th>
                  <th className="py-3 px-4">Balance</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Recipient / Buyer</th>
                  <th className="py-3 px-4">Email Delivery</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {filteredCards.map((card) => {
                  const isExpanded = expandedId === card.id;
                  const pctLeft =
                    card.initial_balance > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (Number(card.remaining_balance) /
                              Number(card.initial_balance)) *
                              100
                          )
                        )
                      : 0;
                  const effectiveStatus =
                    card.status === "disabled"
                      ? "disabled"
                      : Number(card.remaining_balance) <= 0 ||
                          card.status === "depleted"
                        ? "depleted"
                        : "active";

                  return (
                    <Fragment key={card.id}>
                      <tr className="hover:bg-gray-50/70">
                        <td className="py-3.5 px-4 align-top">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-gray-900">
                              {card.code}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(card.code, card.id)}
                              title="Copy code"
                              className="text-gray-400 hover:text-black cursor-pointer"
                            >
                              {copiedId === card.id ? (
                                <IconCheck size={14} className="text-emerald-600" />
                              ) : (
                                <IconCopy size={14} />
                              )}
                            </button>
                          </div>
                          <div className="flex items-center gap-1.5 mt-1 text-[11px] text-gray-500">
                            <span className="px-1.5 py-0.5 bg-gray-100 text-gray-700 font-semibold rounded">
                              {card.currency}
                            </span>
                            {card.purchased_order_id ? (
                              <span>Order {card.purchased_order_id}</span>
                            ) : (
                              <span>Admin Manual</span>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top min-w-[160px]">
                          <div className="font-bold text-gray-900">
                            {formatGiftCardMoney(
                              card.remaining_balance,
                              card.currency
                            )}
                            <span className="font-normal text-gray-400 ml-1">
                              /{" "}
                              {formatGiftCardMoney(
                                card.initial_balance,
                                card.currency
                              )}
                            </span>
                          </div>
                          <div className="w-28 h-1.5 bg-gray-200 rounded-full overflow-hidden mt-1.5">
                            <div
                              className="h-full bg-[#C5A059]"
                              style={{ width: `${pctLeft}%` }}
                            />
                          </div>
                          <div className="text-[10px] text-gray-400 mt-1">
                            Never expires
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          <span
                            className={`inline-flex px-2 py-0.5 text-[11px] font-semibold rounded-full ${
                              effectiveStatus === "active"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : effectiveStatus === "disabled"
                                  ? "bg-red-50 text-red-700 border border-red-200"
                                  : "bg-gray-100 text-gray-600 border border-gray-200"
                            }`}
                          >
                            {effectiveStatus === "active"
                              ? "Active"
                              : effectiveStatus === "disabled"
                                ? "Disabled"
                                : "Depleted"}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          <div className="font-medium text-gray-900">
                            {card.recipient_name || "—"}
                          </div>
                          <div className="text-[11px] text-gray-500">
                            {card.recipient_email || "No recipient email"}
                          </div>
                          {card.purchaser_email &&
                            card.purchaser_email !== card.recipient_email && (
                              <div className="text-[10px] text-gray-400 mt-0.5">
                                Buyer: {card.purchaser_email}
                              </div>
                            )}
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          {card.email_sent_at ? (
                            <div>
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium text-[11px]">
                                <IconCheck size={13} />
                                Sent
                              </span>
                              <div className="text-[10px] text-gray-400 mt-0.5">
                                {new Date(card.email_sent_at).toLocaleString()}
                              </div>
                            </div>
                          ) : (
                            <span className="text-[11px] text-gray-400">
                              Not emailed yet
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 align-top text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId(isExpanded ? null : card.id)
                              }
                              title="Transaction History"
                              className="p-1.5 text-gray-500 hover:text-black border border-gray-200 rounded-md cursor-pointer"
                            >
                              {isExpanded ? (
                                <IconChevronUp size={14} />
                              ) : (
                                <IconChevronDown size={14} />
                              )}
                            </button>

                            <button
                              type="button"
                              disabled={busyCardId === card.id}
                              onClick={() => handleResendEmail(card)}
                              title="Send / Resend Email"
                              className="p-1.5 text-gray-500 hover:text-black border border-gray-200 rounded-md cursor-pointer disabled:opacity-50"
                            >
                              <IconMail size={14} />
                            </button>

                            <button
                              type="button"
                              disabled={busyCardId === card.id}
                              onClick={() => {
                                setAdjustCard(card);
                                setAdjustValue(String(card.remaining_balance));
                                setAdjustNote("");
                              }}
                              title="Adjust Balance"
                              className="p-1.5 text-gray-500 hover:text-black border border-gray-200 rounded-md cursor-pointer disabled:opacity-50"
                            >
                              <IconEdit size={14} />
                            </button>

                            <button
                              type="button"
                              disabled={busyCardId === card.id}
                              onClick={() => handleToggleCardStatus(card)}
                              title={
                                card.status === "disabled"
                                  ? "Re-enable Card"
                                  : "Disable Card"
                              }
                              className={`p-1.5 border border-gray-200 rounded-md cursor-pointer disabled:opacity-50 ${
                                card.status === "disabled"
                                  ? "text-emerald-600 hover:bg-emerald-50"
                                  : "text-amber-600 hover:bg-amber-50"
                              }`}
                            >
                              {card.status === "disabled" ? (
                                <IconPlayerPlay size={14} />
                              ) : (
                                <IconBan size={14} />
                              )}
                            </button>

                            <button
                              type="button"
                              disabled={busyCardId === card.id}
                              onClick={() => handleDeleteCard(card)}
                              title="Delete Gift Card"
                              className="p-1.5 text-red-500 hover:bg-red-50 border border-gray-200 rounded-md cursor-pointer disabled:opacity-50"
                            >
                              <IconTrash size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Audit History Row */}
                      {isExpanded && (
                        <tr key={`${card.id}-history`} className="bg-gray-50/80">
                          <td colSpan={6} className="px-6 py-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1.5 text-xs">
                                <div className="font-semibold text-gray-800">
                                  Gift Card Details
                                </div>
                                <div>
                                  <span className="text-gray-500">Sender:</span>{" "}
                                  {card.sender_name || "—"}
                                </div>
                                <div>
                                  <span className="text-gray-500">Message:</span>{" "}
                                  {card.message ? `"${card.message}"` : "—"}
                                </div>
                                <div>
                                  <span className="text-gray-500">Note:</span>{" "}
                                  {card.note || "—"}
                                </div>
                                <div>
                                  <span className="text-gray-500">Created:</span>{" "}
                                  {card.created_at
                                    ? new Date(card.created_at).toLocaleString()
                                    : "—"}
                                </div>
                              </div>

                              <div className="space-y-2">
                                <div className="font-semibold text-gray-800 text-xs">
                                  Transaction Audit Log (
                                  {Array.isArray(card.transactions)
                                    ? card.transactions.length
                                    : 0}
                                  )
                                </div>
                                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                                  {(card.transactions || []).map((tx) => (
                                    <div
                                      key={tx.id}
                                      className="flex items-center justify-between gap-2 px-3 py-2 bg-white border border-gray-200 rounded text-[11px]"
                                    >
                                      <div>
                                        <span className="font-semibold uppercase text-gray-700 mr-1.5">
                                          {tx.type}
                                        </span>
                                        <span className="text-gray-500">
                                          {tx.note || tx.order_id || ""}
                                        </span>
                                        <div className="text-[10px] text-gray-400">
                                          {tx.created_at
                                            ? new Date(tx.created_at).toLocaleString()
                                            : ""}
                                        </div>
                                      </div>
                                      <div className="text-right shrink-0">
                                        <div
                                          className={`font-mono font-bold ${
                                            Number(tx.amount) < 0
                                              ? "text-red-600"
                                              : "text-emerald-700"
                                          }`}
                                        >
                                          {Number(tx.amount) > 0 ? "+" : ""}
                                          {formatGiftCardMoney(
                                            tx.amount,
                                            card.currency
                                          )}
                                        </div>
                                        <div className="text-[10px] text-gray-400">
                                          Bal:{" "}
                                          {formatGiftCardMoney(
                                            tx.balance_after,
                                            card.currency
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Manual Gift Card Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-base font-bold text-gray-900 font-poppins flex items-center gap-2">
                <IconGift size={18} className="text-[#C5A059]" />
                <span>Issue Digital Gift Card</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-black cursor-pointer"
              >
                <IconX size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateManual} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Currency (Market Lock)
                  </label>
                  <select
                    value={form.currency}
                    onChange={(e) => {
                      const curr = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        currency: curr,
                        locale:
                          curr === "GBP" ? "en" : curr === "USD" ? "us" : "de",
                      }));
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="GBP">GBP (£) — UK Store</option>
                    <option value="EUR">EUR (€) — EU Store</option>
                    <option value="USD">USD ($) — US Store</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Email Language
                  </label>
                  <select
                    value={form.locale}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, locale: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="en">English (UK)</option>
                    <option value="us">English (US)</option>
                    <option value="de">Deutsch (DE)</option>
                    <option value="fr">Français (FR)</option>
                    <option value="es">Español (ES)</option>
                    <option value="it">Italiano (IT)</option>
                    <option value="por">Português (PT)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1.5">
                  Value ({getCurrencySymbol(form.currency)})
                </label>
                <div className="flex items-center gap-2 mb-2">
                  {GIFT_CARD_DENOMINATIONS.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, amount: val }))
                      }
                      className={`flex-1 py-2 border rounded-lg font-semibold cursor-pointer ${
                        Number(form.amount) === val
                          ? "bg-black text-white border-black"
                          : "bg-white text-gray-700 border-gray-300 hover:border-black"
                      }`}
                    >
                      {getCurrencySymbol(form.currency)}
                      {val}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={form.amount}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, amount: e.target.value }))
                  }
                  placeholder="Or custom amount..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Custom Code (Optional — leave blank for secure random code)
                </label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, code: e.target.value }))
                  }
                  placeholder="Auto-generated: WBK-XXXX-XXXX-XXXX"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Recipient Name
                  </label>
                  <input
                    type="text"
                    value={form.recipient_name}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        recipient_name: e.target.value,
                      }))
                    }
                    placeholder="e.g. Jane Doe"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Recipient Email
                  </label>
                  <input
                    type="email"
                    value={form.recipient_email}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        recipient_email: e.target.value,
                      }))
                    }
                    placeholder="recipient@example.com"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Personal Message (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.message}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, message: e.target.value }))
                  }
                  placeholder="Shown inside the gift card email..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Internal Admin Note
                </label>
                <input
                  type="text"
                  value={form.note}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, note: e.target.value }))
                  }
                  placeholder="e.g. VIP gift / test card / support credit"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.send_email}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      send_email: e.target.checked,
                    }))
                  }
                  className="accent-black"
                />
                <span className="text-gray-700 font-medium">
                  Send digital gift card email immediately (requires Recipient Email)
                </span>
              </label>

              {createError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                  {createError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 bg-black text-white font-semibold rounded-lg hover:bg-neutral-800 cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {creating && <IconLoader2 size={14} className="animate-spin" />}
                  <span>Create Gift Card</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Balance Adjustment Modal */}
      {adjustCard && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-sm font-bold text-gray-900 font-poppins">
                Adjust Balance — {adjustCard.code}
              </h2>
              <button
                type="button"
                onClick={() => setAdjustCard(null)}
                className="text-gray-400 hover:text-black cursor-pointer"
              >
                <IconX size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveAdjust} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  New Remaining Balance ({adjustCard.currency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={adjustValue}
                  onChange={(e) => setAdjustValue(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Reason / Audit Note
                </label>
                <input
                  type="text"
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  placeholder="e.g. Refunded cancelled order credit"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setAdjustCard(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAdjust}
                  className="px-5 py-2 bg-black text-white font-semibold rounded-lg hover:bg-neutral-800 cursor-pointer disabled:opacity-50"
                >
                  {savingAdjust ? "Saving..." : "Update Balance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
