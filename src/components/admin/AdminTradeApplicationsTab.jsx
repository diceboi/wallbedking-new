"use client";

import { useState, useEffect, useMemo } from "react";
import {
  IconSearch,
  IconDownload,
  IconTrash,
  IconCheck,
  IconClock,
  IconAlertCircle,
  IconBuildingStore,
  IconMail,
  IconPhone,
  IconMapPin,
  IconSparkles,
  IconBriefcase,
  IconRefresh,
  IconDatabase,
} from "@tabler/icons-react";

const PARTNER_TYPE_LABELS = {
  fitter_installer: "Fitter / Installer",
  furniture_maker: "Furniture Maker / Joiner",
  retailer: "Furniture Retailer",
  interior_designer: "Interior Designer",
  influencer: "Creator / Influencer",
  commercial: "Commercial / Developer",
  other: "Other",
};

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-900 border-amber-300",
  contacted: "bg-blue-100 text-blue-900 border-blue-300",
  approved: "bg-emerald-100 text-emerald-900 border-emerald-300",
  rejected: "bg-red-100 text-red-800 border-red-200",
};

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-GB", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function AdminTradeApplicationsTab({
  users = [],
  onOpenWholesaleModal,
  onOpenSqlModal,
  onStatsChange,
}) {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    contacted: 0,
    approved: 0,
    rejected: 0,
    influencers: 0,
  });
  const [hasTable, setHasTable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);
  const [toast, setToast] = useState(null);

  const userByEmail = useMemo(() => {
    const map = new Map();
    for (const u of users) {
      if (u.email) map.set(String(u.email).toLowerCase().trim(), u);
    }
    return map;
  }, [users]);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  };

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/trade-applications", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setApplications(Array.isArray(data.applications) ? data.applications : []);
        setHasTable(Boolean(data.hasTable));
        if (data.stats) {
          setStats(data.stats);
          onStatsChange?.(data.stats);
        }
      } else {
        showToast("error", data.error || "Failed to load trade applications.");
      }
    } catch {
      showToast("error", "Network error loading trade applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return applications.filter((app) => {
      const appStatus = app.status || "pending";
      if (statusFilter !== "all" && appStatus !== statusFilter) return false;
      if (typeFilter !== "all" && app.partner_type !== typeFilter) return false;
      if (!q) return true;
      const detailsStr = app.details ? JSON.stringify(app.details).toLowerCase() : "";
      return (
        String(app.full_name || "").toLowerCase().includes(q) ||
        String(app.company_name || "").toLowerCase().includes(q) ||
        String(app.email || "").toLowerCase().includes(q) ||
        String(app.location || "").toLowerCase().includes(q) ||
        String(app.message || "").toLowerCase().includes(q) ||
        detailsStr.includes(q)
      );
    });
  }, [applications, statusFilter, typeFilter, search]);

  const handleStatusChange = async (app, newStatus) => {
    setBusyId(app.id);
    try {
      const res = await fetch("/api/admin/trade-applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: app.id, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("success", `Status updated to ${newStatus.toUpperCase()} for ${app.full_name}.`);
        await fetchApplications();
      } else {
        showToast("error", data.error || "Failed to update status.");
      }
    } catch {
      showToast("error", "Network error updating status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (app) => {
    if (!window.confirm(`Permanently delete trade application from ${app.full_name} (${app.email})?`)) {
      return;
    }
    setBusyId(app.id);
    try {
      const res = await fetch("/api/admin/trade-applications", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: app.id }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("success", "Trade application deleted.");
        await fetchApplications();
      } else {
        showToast("error", data.error || "Failed to delete application.");
      }
    } catch {
      showToast("error", "Network error deleting application.");
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    if (filtered.length === 0) {
      showToast("error", "No trade applications to export.");
      return;
    }
    const headers = [
      "Name",
      "Company",
      "Email",
      "Phone",
      "Partner Type",
      "Location",
      "Locale",
      "Units / Audience",
      "Social Links",
      "Message",
      "Status",
      "Submitted At",
    ];
    const esc = (v) => {
      const s = String(v ?? "");
      return s.includes(",") || s.includes('"') || s.includes("\n")
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };
    const lines = [
      headers.join(","),
      ...filtered.map((a) => {
        const d = a.details || {};
        return [
          a.full_name,
          a.company_name,
          a.email,
          a.phone,
          PARTNER_TYPE_LABELS[a.partner_type] || a.partner_type,
          a.location,
          (a.locale || "en").toUpperCase(),
          d.units || d.content_info || "",
          d.social_links || "",
          a.message || "",
          a.status || "pending",
          a.created_at || "",
        ]
          .map(esc)
          .join(",");
      }),
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wbk-trade-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("success", `Exported ${filtered.length} application(s) to CSV.`);
  };

  return (
    <div className="space-y-5">
      {/* Supabase Table Notice if not migrated yet */}
      {!loading && !hasTable && (
        <div className="p-4 bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <IconDatabase size={18} className="text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong>Local fallback storage active for Trade Applications.</strong>{" "}
              Run the <code className="font-mono bg-amber-100 px-1">trade_applications</code> SQL snippet in Supabase to persist applications directly in your cloud database.
            </div>
          </div>
          {onOpenSqlModal && (
            <button
              type="button"
              onClick={onOpenSqlModal}
              className="px-3.5 py-1.5 bg-wbk-black text-white text-[11px] font-semibold uppercase tracking-wider cursor-pointer shrink-0"
            >
              Open SQL Schema
            </button>
          )}
        </div>
      )}

      {toast && (
        <div
          className={`p-3.5 text-xs flex items-center gap-2 border ${
            toast.type === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : "bg-emerald-50 border-emerald-200 text-emerald-900"
          }`}
        >
          {toast.type === "error" ? <IconAlertCircle size={16} /> : <IconCheck size={16} />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-wbk-lightgrey/80 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-wbk-brown">
            <span className="text-[11px] uppercase font-semibold tracking-wider">Total Applications</span>
            <IconBriefcase size={17} />
          </div>
          <div className="text-2xl font-semibold text-wbk-black">{stats.total}</div>
        </div>

        <div
          className={`p-4 border shadow-2xs space-y-1 ${
            stats.pending > 0
              ? "bg-amber-50/70 border-amber-300"
              : "bg-white border-wbk-lightgrey/80"
          }`}
        >
          <div className="flex items-center justify-between text-amber-800">
            <span className="text-[11px] uppercase font-semibold tracking-wider">Pending Review</span>
            <IconClock size={17} />
          </div>
          <div className="text-2xl font-semibold text-amber-950">{stats.pending}</div>
        </div>

        <div className="p-4 bg-white border border-wbk-lightgrey/80 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-emerald-700">
            <span className="text-[11px] uppercase font-semibold tracking-wider text-wbk-black">Approved Partners</span>
            <IconCheck size={17} />
          </div>
          <div className="text-2xl font-semibold text-emerald-900">{stats.approved}</div>
        </div>

        <div className="p-4 bg-white border border-wbk-lightgrey/80 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-wbk-gold">
            <span className="text-[11px] uppercase font-semibold tracking-wider text-wbk-black">Creators / Influencers</span>
            <IconSparkles size={17} />
          </div>
          <div className="text-2xl font-semibold text-wbk-black">{stats.influencers}</div>
        </div>
      </div>

      {/* Filters & Export */}
      <div className="p-4 bg-white border border-wbk-lightgrey/80 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[210px] max-w-md">
          <IconSearch
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-wbk-brown pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, company, email, region..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-[#FBF9F8] border border-wbk-lightgrey focus:border-wbk-black focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 text-xs bg-white border border-wbk-lightgrey focus:border-wbk-black focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending ({stats.pending})</option>
            <option value="contacted">Contacted ({stats.contacted})</option>
            <option value="approved">Approved ({stats.approved})</option>
            <option value="rejected">Rejected ({stats.rejected})</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-9 px-3 text-xs bg-white border border-wbk-lightgrey focus:border-wbk-black focus:outline-none cursor-pointer"
          >
            <option value="all">All Partner Types</option>
            {Object.entries(PARTNER_TYPE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-wbk-black text-white hover:bg-wbk-gold hover:text-wbk-black text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <IconDownload size={14} />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={fetchApplications}
            disabled={loading}
            className="h-9 w-9 flex items-center justify-center bg-white border border-wbk-lightgrey hover:border-wbk-black cursor-pointer"
            title="Refresh applications"
          >
            <IconRefresh size={15} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="bg-white border border-wbk-lightgrey/80 p-12 text-center text-xs text-wbk-brown">
          Loading trade partner applications...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-wbk-lightgrey/80 p-12 text-center space-y-2">
          <IconBriefcase size={30} className="mx-auto text-wbk-brown/40" />
          <p className="text-sm font-semibold text-wbk-black">No trade applications yet</p>
          <p className="text-xs text-wbk-brown">
            Partner applications submitted from the /trade Hub will appear here for review and approval.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => {
            const appStatus = app.status || "pending";
            const d = app.details && typeof app.details === "object" ? app.details : {};
            const matchedUser = userByEmail.get(String(app.email || "").toLowerCase().trim());
            const isBusy = busyId === app.id;

            return (
              <div
                key={app.id}
                className="bg-white border border-wbk-lightgrey/80 p-5 shadow-2xs space-y-3"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-wbk-black">{app.full_name}</h3>
                      {app.company_name && (
                        <span className="text-xs text-wbk-brown font-medium">
                          — {app.company_name}
                        </span>
                      )}
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-wbk-black text-wbk-gold">
                        {PARTNER_TYPE_LABELS[app.partner_type] || app.partner_type || "Trade"}
                      </span>
                      <span className="px-1.5 py-0.5 text-[10px] font-mono uppercase bg-[#F4F2F0] text-wbk-black">
                        {app.locale || "en"}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
                          STATUS_STYLES[appStatus] || STATUS_STYLES.pending
                        }`}
                      >
                        {appStatus}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-wbk-brown">
                      <a
                        href={`mailto:${app.email}`}
                        className="inline-flex items-center gap-1 text-wbk-black hover:text-wbk-gold underline"
                      >
                        <IconMail size={13} />
                        <span>{app.email}</span>
                      </a>
                      {app.phone && (
                        <span className="inline-flex items-center gap-1">
                          <IconPhone size={13} />
                          <span>{app.phone}</span>
                        </span>
                      )}
                      {app.location && (
                        <span className="inline-flex items-center gap-1">
                          <IconMapPin size={13} />
                          <span>{app.location}</span>
                        </span>
                      )}
                      <span className="text-[11px] text-wbk-brown/80">
                        Submitted: {formatDate(app.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      value={appStatus}
                      disabled={isBusy}
                      onChange={(e) => handleStatusChange(app, e.target.value)}
                      className="h-8 px-2.5 text-[11px] font-semibold uppercase tracking-wider bg-[#FBF9F8] border border-wbk-lightgrey focus:border-wbk-black cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="contacted">Contacted</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>

                    {matchedUser && onOpenWholesaleModal && (
                      <button
                        type="button"
                        onClick={() => onOpenWholesaleModal(matchedUser)}
                        className="inline-flex items-center gap-1 h-8 px-3 bg-wbk-gold text-wbk-black hover:bg-wbk-black hover:text-white text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        title="This applicant already has a store account — grant Wholesale tier access"
                      >
                        <IconBuildingStore size={13} />
                        <span>Wholesale Access</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(app)}
                      className="h-8 w-8 flex items-center justify-center border border-wbk-lightgrey hover:border-red-500 text-wbk-brown hover:text-red-600 cursor-pointer"
                      title="Delete application"
                    >
                      <IconTrash size={14} />
                    </button>
                  </div>
                </div>

                {/* Extra structured details + message */}
                {(d.units || d.sector || d.social_links || d.content_info || d.room_transformation || app.message) && (
                  <div className="pt-3 border-t border-wbk-lightgrey/60 text-xs space-y-1.5 bg-[#FAF8F6] p-3.5">
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-[11px]">
                      {d.units && (
                        <span>
                          <strong className="text-wbk-black">Est. Volume:</strong>{" "}
                          <span className="text-wbk-brown">{d.units}</span>
                        </span>
                      )}
                      {d.sector && (
                        <span>
                          <strong className="text-wbk-black">Sector:</strong>{" "}
                          <span className="text-wbk-brown">{d.sector}</span>
                        </span>
                      )}
                      {d.content_info && (
                        <span>
                          <strong className="text-wbk-black">Audience:</strong>{" "}
                          <span className="text-wbk-brown">{d.content_info}</span>
                        </span>
                      )}
                      {d.social_links && (
                        <span>
                          <strong className="text-wbk-black">Socials:</strong>{" "}
                          <span className="text-wbk-brown break-all">{d.social_links}</span>
                        </span>
                      )}
                      {d.room_transformation && (
                        <span>
                          <strong className="text-wbk-black">Idea:</strong>{" "}
                          <span className="text-wbk-brown">{d.room_transformation}</span>
                        </span>
                      )}
                    </div>
                    {app.message && (
                      <p className="text-xs text-wbk-black whitespace-pre-wrap leading-relaxed pt-1">
                        {app.message}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
