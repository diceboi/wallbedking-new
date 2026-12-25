"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  IconSearch,
  IconPlus,
  IconDeviceFloppy,
  IconSparkles,
  IconTrash,
  IconCheck,
  IconAlertCircle,
  IconRefresh,
  IconX,
  IconPlayerStop,
} from "@tabler/icons-react";
import { FlagIcon } from "@/components/ui/FlagIcon";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminPagination } from "@/components/admin/AdminPagination";

const TRANSLATIONS_PAGE_SIZE = 20;

const LOCALES = [
  { code: "en", label: "UK", name: "English (UK)", flag: "gb" },
  { code: "us", label: "US", name: "English (US)", flag: "us" },
  { code: "de", label: "DE", name: "German", flag: "de" },
  { code: "fr", label: "FR", name: "French", flag: "fr" },
  { code: "es", label: "ES", name: "Spanish", flag: "es" },
  { code: "por", label: "POR", name: "Portuguese", flag: "por" },
  { code: "it", label: "IT", name: "Italian", flag: "it" },
];

const DEFAULT_CATEGORIES = [
  "nav",
  "topbar",
  "header",
  "home",
  "common",
  "cart",
  "checkout",
  "product",
  "support",
  "footer",
];

export default function AdminTranslationsPage() {
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [totalKeys, setTotalKeys] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: TRANSLATIONS_PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });

  // Delta change tracking across pages (O(1) dirty check & safe cross-page editing)
  const [editedRows, setEditedRows] = useState({});
  const [addedRows, setAddedRows] = useState([]);
  const [deletedKeys, setDeletedKeys] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [missingOnly, setMissingOnly] = useState(false);
  const [aiTranslatingKey, setAiTranslatingKey] = useState(null);
  const [aiProgress, setAiProgress] = useState(null);
  const cancelAiRef = useRef(false);

  // New key form modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newCategory, setNewCategory] = useState("common");
  const [newEnText, setNewEnText] = useState("");

  // Debounce search input so typing never hammers the API
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchTranslations = useCallback(
    async (targetPage = page) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("page", String(targetPage));
        params.set("pageSize", String(TRANSLATIONS_PAGE_SIZE));
        if (selectedCategory && selectedCategory !== "all") {
          params.set("category", selectedCategory);
        }
        if (debouncedSearch.trim()) {
          params.set("search", debouncedSearch.trim());
        }
        if (missingOnly) {
          params.set("missingOnly", "1");
        }

        const res = await fetch(`/api/admin/translations?${params.toString()}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.rows)) {
          setRows(data.rows);
          if (Array.isArray(data.categories) && data.categories.length > 0) {
            setCategories(data.categories);
          }
          if (typeof data.totalKeys === "number") {
            setTotalKeys(data.totalKeys);
          }
          if (data.pagination) {
            setPagination(data.pagination);
            if (data.pagination.page !== targetPage) {
              setPage(data.pagination.page);
            }
          }
        }
      } catch (err) {
        setMessage({ type: "error", text: "Failed to load translations." });
      } finally {
        setLoading(false);
      }
    },
    [page, selectedCategory, debouncedSearch, missingOnly]
  );

  useEffect(() => {
    fetchTranslations(page);
  }, [fetchTranslations, page]);

  const deletedSet = useMemo(() => new Set(deletedKeys), [deletedKeys]);

  const unsavedCount =
    Object.keys(editedRows).length + addedRows.length + deletedKeys.length;
  const hasChanges = unsavedCount > 0;

  // Overlay unsaved edits & newly added keys onto the current 20-row page
  const visibleRows = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const matchingAdded =
      page === 1
        ? addedRows.filter((r) => {
            if (selectedCategory !== "all" && r.category !== selectedCategory) {
              return false;
            }
            if (missingOnly) {
              const hasMissing = LOCALES.some((l) => !(r[l.code] || "").trim());
              if (!hasMissing) return false;
            }
            if (q) {
              const matches =
                r.key.toLowerCase().includes(q) ||
                LOCALES.some((l) => (r[l.code] || "").toLowerCase().includes(q));
              if (!matches) return false;
            }
            return true;
          })
        : [];

    const addedKeys = new Set(matchingAdded.map((r) => r.key));
    const pageRows = rows
      .filter((r) => !deletedSet.has(r.key) && !addedKeys.has(r.key))
      .map((r) => editedRows[r.key] || r);

    return [...matchingAdded, ...pageRows];
  }, [
    rows,
    editedRows,
    addedRows,
    deletedSet,
    page,
    selectedCategory,
    debouncedSearch,
    missingOnly,
  ]);

  const handleCellChange = (key, locale, value) => {
    // Check if this key is in addedRows (unsaved new key)
    if (addedRows.some((r) => r.key === key)) {
      setAddedRows((prev) =>
        prev.map((r) => (r.key === key ? { ...r, [locale]: value } : r))
      );
      return;
    }

    const baseRow = editedRows[key] || rows.find((r) => r.key === key);
    if (!baseRow) return;

    const updated = { ...baseRow, [locale]: value };
    setEditedRows((prev) => ({
      ...prev,
      [key]: updated,
    }));
  };

  const handleDiscardChanges = () => {
    if (!hasChanges) return;
    if (!confirm("Discard all unsaved translation edits?")) return;
    setEditedRows({});
    setAddedRows([]);
    setDeletedKeys([]);
  };

  const handleSave = async () => {
    if (!hasChanges) return;
    setSaving(true);
    setMessage(null);
    try {
      const upsertsMap = new Map();
      for (const r of addedRows) upsertsMap.set(r.key, r);
      for (const [k, r] of Object.entries(editedRows)) {
        if (!deletedSet.has(k)) upsertsMap.set(k, r);
      }

      const res = await fetch("/api/admin/translations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          upserts: Array.from(upsertsMap.values()),
          deletes: deletedKeys,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setEditedRows({});
        setAddedRows([]);
        setDeletedKeys([]);
        await fetchTranslations(page);
        setMessage({
          type: "success",
          text: data.supabaseSynced
            ? "Translations saved to local files & synced to Supabase!"
            : "Translations saved to local dictionaries.",
        });
      } else {
        setMessage({ type: "error", text: data.error || "Save failed." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Error saving translations." });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleAddKey = (e) => {
    e.preventDefault();
    if (!newKey.trim()) return;

    const formattedKey = newKey.includes(".")
      ? newKey.trim()
      : `${newCategory}.${newKey.trim()}`;

    if (
      addedRows.some((r) => r.key === formattedKey) ||
      rows.some((r) => r.key === formattedKey && !deletedSet.has(r.key))
    ) {
      alert("This translation key already exists!");
      return;
    }

    const derivedCategory = formattedKey.includes(".")
      ? formattedKey.split(".")[0]
      : newCategory;

    const newRow = {
      key: formattedKey,
      category: derivedCategory,
      en: newEnText,
      us: newEnText,
      de: "",
      fr: "",
      es: "",
      por: "",
      it: "",
    };

    setAddedRows((prev) => [newRow, ...prev]);
    setDeletedKeys((prev) => prev.filter((k) => k !== formattedKey));
    if (selectedCategory !== "all" && selectedCategory !== derivedCategory) {
      setSelectedCategory("all");
    }
    setPage(1);
    setIsAddOpen(false);
    setNewKey("");
    setNewEnText("");
  };

  const handleDeleteRow = (key) => {
    if (!confirm(`Are you sure you want to delete "${key}"?`)) return;

    if (addedRows.some((r) => r.key === key)) {
      setAddedRows((prev) => prev.filter((r) => r.key !== key));
      return;
    }

    setEditedRows((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setDeletedKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
  };

  // Shared runner for single-row or full-page AI translation with live progress bar
  const runAiTranslationTasks = async (tasks, mode = "row") => {
    if (!tasks.length) {
      setMessage({
        type: "success",
        text:
          mode === "row"
            ? "All target languages are already filled for this key."
            : "All keys on this page are already translated!",
      });
      setTimeout(() => setMessage(null), 3500);
      return;
    }

    cancelAiRef.current = false;
    let completed = 0;
    let succeeded = 0;
    let failed = 0;
    const total = tasks.length;

    setAiProgress({
      mode,
      currentKey: tasks[0].row.key,
      currentLocale: tasks[0].locale,
      completed: 0,
      total,
      succeeded: 0,
      failed: 0,
      status: "running",
    });

    try {
      for (const task of tasks) {
        if (cancelAiRef.current) break;

        setAiTranslatingKey(task.row.key);
        setAiProgress({
          mode,
          currentKey: task.row.key,
          currentLocale: task.locale,
          completed,
          total,
          succeeded,
          failed,
          status: "running",
        });

        try {
          const res = await fetch("/api/admin/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              englishText: task.row.en,
              targetLocale: task.locale,
              key: task.row.key,
            }),
          });
          const data = await res.json();
          if (data.success && data.translation) {
            succeeded += 1;
            if (addedRows.some((r) => r.key === task.row.key)) {
              setAddedRows((prev) =>
                prev.map((r) =>
                  r.key === task.row.key
                    ? { ...r, [task.locale]: data.translation }
                    : r
                )
              );
            } else {
              setEditedRows((prev) => ({
                ...prev,
                [task.row.key]: {
                  ...(prev[task.row.key] || task.row),
                  [task.locale]: data.translation,
                },
              }));
            }
          } else {
            failed += 1;
          }
        } catch (err) {
          console.error("AI translation error", err);
          failed += 1;
        }

        completed += 1;
        setAiProgress({
          mode,
          currentKey: task.row.key,
          currentLocale: task.locale,
          completed,
          total,
          succeeded,
          failed,
          status: "running",
        });
      }
    } finally {
      const wasCancelled = cancelAiRef.current;
      setAiTranslatingKey(null);
      setAiProgress({
        mode,
        currentKey: "",
        currentLocale: "",
        completed,
        total,
        succeeded,
        failed,
        status: wasCancelled ? "cancelled" : "done",
      });
    }
  };

  // AI translate all 6 target languages for a single row from English (even if already filled)
  const handleAiTranslateRow = async (row) => {
    if (aiProgress?.status === "running") return;
    if (!row.en || !row.en.trim()) {
      setMessage({
        type: "error",
        text: `English (UK) text is required to translate "${row.key}".`,
      });
      setTimeout(() => setMessage(null), 4000);
      return;
    }

    const targetLocales = ["us", "de", "fr", "es", "por", "it"];
    const tasks = targetLocales.map((loc) => ({ row, locale: loc }));

    await runAiTranslationTasks(tasks, "row");
  };

  // AI translate all missing fields across the currently visible 20-row page
  const handleAiTranslatePage = async () => {
    if (aiProgress?.status === "running") return;
    const targetLocales = ["us", "de", "fr", "es", "por", "it"];
    const tasks = [];
    for (const row of visibleRows) {
      if (!row.en || !row.en.trim()) continue;
      for (const loc of targetLocales) {
        if (!(row[loc] || "").trim()) {
          tasks.push({ row, locale: loc });
        }
      }
    }
    await runAiTranslationTasks(tasks, "page");
  };

  const pageMissingCellsCount = useMemo(() => {
    const targetLocales = ["us", "de", "fr", "es", "por", "it"];
    let count = 0;
    for (const row of visibleRows) {
      if (!row.en || !row.en.trim()) continue;
      for (const loc of targetLocales) {
        if (!(row[loc] || "").trim()) count += 1;
      }
    }
    return count;
  }, [visibleRows]);

  const allCategoryTabs = useMemo(() => {
    const merged = Array.from(new Set(categories));
    return ["all", ...merged];
  }, [categories]);

  return (
    <div className="space-y-6 font-poppins">
      {/* Action Header */}
      <AdminPageHeader
        badge="Localization & Multi-Market"
        title="Translation Hub"
        count={totalKeys > 0 ? `${totalKeys.toLocaleString()} keys` : undefined}
        description="Manage dictionaries and 1-click AI translations across all 7 regional markets."
        actions={
          <>
            {hasChanges && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-wbk-gold font-medium flex items-center gap-1">
                  <IconAlertCircle size={15} /> {unsavedCount} unsaved{" "}
                  {unsavedCount === 1 ? "change" : "changes"}
                </span>
                <button
                  type="button"
                  onClick={handleDiscardChanges}
                  className="text-xs text-wbk-brown hover:text-red-600 underline cursor-pointer"
                >
                  Discard
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !hasChanges}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all shadow-md cursor-pointer ${
                hasChanges
                  ? "bg-wbk-black hover:bg-wbk-gold hover:text-wbk-black text-white"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              {saving ? (
                <IconRefresh size={16} className="animate-spin" />
              ) : (
                <IconDeviceFloppy size={16} />
              )}
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </>
        }
      />

      {/* Banner notification */}
      {message && (
        <div
          className={`p-4 rounded-none text-xs font-medium flex items-center gap-2 border ${
            message.type === "success"
              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
              : "bg-red-50 border-red-300 text-red-800"
          }`}
        >
          {message.type === "success" ? (
            <IconCheck size={16} />
          ) : (
            <IconAlertCircle size={16} />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Toolbar & Filters */}
      <div className="bg-white p-5 border border-wbk-lightgrey/50 shadow-xs flex flex-col gap-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search + Missing Toggle + Add */}
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <IconSearch
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-wbk-brown"
              />
              <input
                type="text"
                placeholder="Search keys or words..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-[#FBF9F8] border border-wbk-lightgrey text-xs text-wbk-black rounded-none focus:outline-none focus:border-wbk-black"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-wbk-brown hover:text-wbk-black cursor-pointer"
                >
                  <IconX size={14} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setMissingOnly((prev) => !prev);
                setPage(1);
              }}
              className={`px-3 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                missingOnly
                  ? "bg-amber-100 border-amber-400 text-amber-950 font-semibold"
                  : "bg-[#FBF9F8] border-wbk-lightgrey text-wbk-brown hover:border-wbk-black hover:text-wbk-black"
              }`}
            >
              Missing only
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleAiTranslatePage}
              disabled={
                loading ||
                aiProgress?.status === "running" ||
                pageMissingCellsCount === 0
              }
              title="AI Auto-Translate all missing cells on this page"
              className={`flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-full transition-colors shrink-0 cursor-pointer border ${
                aiProgress?.status === "running"
                  ? "bg-amber-50 border-wbk-gold text-wbk-black"
                  : pageMissingCellsCount > 0
                    ? "bg-[#FAF5EA] border-wbk-gold/60 text-wbk-black hover:bg-wbk-gold"
                    : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              {aiProgress?.status === "running" && aiProgress.mode === "page" ? (
                <IconRefresh size={15} className="animate-spin text-wbk-gold" />
              ) : (
                <IconSparkles size={15} className="text-wbk-gold" />
              )}
              <span>
                AI Translate Page
                {pageMissingCellsCount > 0 ? ` (${pageMissingCellsCount})` : ""}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="flex items-center justify-center gap-1.5 px-4 py-2 bg-[#9A9A8C] hover:bg-wbk-black text-white text-xs font-semibold uppercase tracking-wider rounded-full transition-colors shrink-0 cursor-pointer"
            >
              <IconPlus size={15} />
              <span>Add Key</span>
            </button>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {allCategoryTabs.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-medium uppercase tracking-wider rounded-full transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? "bg-wbk-black text-white"
                    : "bg-[#F4F2F0] text-wbk-brown hover:text-wbk-black"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live AI Translation Progress Bar */}
      {aiProgress && (() => {
        const pct =
          aiProgress.total > 0
            ? Math.min(100, Math.round((aiProgress.completed / aiProgress.total) * 100))
            : 100;
        const isRunning = aiProgress.status === "running";
        const isCancelled = aiProgress.status === "cancelled";
        const activeLocaleMeta = LOCALES.find(
          (l) => l.code === aiProgress.currentLocale
        );

        return (
          <div
            className={`sticky top-3 z-30 p-4 border shadow-md transition-colors ${
              isRunning
                ? "bg-white border-wbk-gold"
                : isCancelled
                  ? "bg-amber-50 border-amber-300"
                  : aiProgress.failed > 0
                    ? "bg-amber-50 border-amber-300"
                    : "bg-emerald-50 border-emerald-300"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                {isRunning ? (
                  <IconRefresh
                    size={16}
                    className="animate-spin text-wbk-gold shrink-0"
                  />
                ) : isCancelled ? (
                  <IconAlertCircle size={16} className="text-amber-700 shrink-0" />
                ) : (
                  <IconCheck size={16} className="text-emerald-700 shrink-0" />
                )}

                <div className="min-w-0">
                  <div className="font-semibold text-wbk-black flex flex-wrap items-center gap-2">
                    <span>
                      {isRunning
                        ? "AI Translation in progress"
                        : isCancelled
                          ? "AI Translation stopped"
                          : "AI Translation complete"}
                    </span>
                    <span className="font-mono text-[11px] px-2 py-0.5 bg-[#F4F2F0] text-wbk-black">
                      {aiProgress.completed} / {aiProgress.total} ({pct}%)
                    </span>
                    {isRunning && activeLocaleMeta && (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#FAF5EA] border border-wbk-gold/50 text-[11px] font-semibold">
                        <FlagIcon country={activeLocaleMeta.code} size={13} />
                        <span>{activeLocaleMeta.label}</span>
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] text-wbk-brown mt-0.5 truncate">
                    {isRunning ? (
                      <>
                        Translating key:{" "}
                        <strong className="font-mono text-wbk-black">
                          {aiProgress.currentKey}
                        </strong>
                      </>
                    ) : (
                      <>
                        Translated <strong>{aiProgress.succeeded}</strong>{" "}
                        {aiProgress.succeeded === 1 ? "field" : "fields"}
                        {aiProgress.failed > 0
                          ? ` • ${aiProgress.failed} failed`
                          : ""}
                        {aiProgress.succeeded > 0
                          ? " — Click Save Changes to persist."
                          : ""}
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isRunning ? (
                  <button
                    type="button"
                    onClick={() => {
                      cancelAiRef.current = true;
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    <IconPlayerStop size={13} />
                    <span>Stop</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAiProgress(null)}
                    aria-label="Dismiss progress bar"
                    className="p-1 text-wbk-brown hover:text-wbk-black cursor-pointer"
                  >
                    <IconX size={15} />
                  </button>
                )}
              </div>
            </div>

            {/* Smooth Progress Track */}
            <div className="mt-3 h-2 w-full bg-[#ECE8E4] overflow-hidden rounded-full">
              <div
                className={`h-full transition-all duration-300 ease-out rounded-full ${
                  isRunning
                    ? "bg-wbk-gold"
                    : isCancelled
                      ? "bg-amber-500"
                      : "bg-emerald-600"
                }`}
                style={{ width: `${Math.max(isRunning ? 4 : 0, pct)}%` }}
              />
            </div>
          </div>
        );
      })()}

      {/* Statistics Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-wbk-brown px-1">
        <span>
          Matched <strong>{pagination.total.toLocaleString()}</strong> of{" "}
          <strong>{totalKeys.toLocaleString()}</strong> translation keys across{" "}
          <strong>7 markets</strong> ({TRANSLATIONS_PAGE_SIZE} per page).
        </span>
        <span className="text-[11px] text-wbk-brown/70 italic">
          Edits are preserved while browsing pages — click Save Changes when done.
        </span>
      </div>

      {/* Translations Matrix Table */}
      <div className="bg-white border border-wbk-lightgrey/60 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F4F2F0] border-b border-wbk-lightgrey text-wbk-black uppercase tracking-wider text-[10px] font-semibold select-none">
                <th className="py-3 px-4 w-44 shrink-0">Key / Category</th>
                {LOCALES.map((l) => (
                  <th key={l.code} className="py-3 px-3 min-w-[190px]">
                    <div className="flex items-center gap-1.5">
                      <FlagIcon country={l.code} size={14} />
                      <span>{l.label}</span>
                    </div>
                  </th>
                ))}
                <th className="py-3 px-3 w-20 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wbk-lightgrey/40">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-wbk-brown">
                    <IconRefresh size={24} className="animate-spin mx-auto mb-2" />
                    Loading translation hub...
                  </td>
                </tr>
              ) : visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-wbk-brown">
                    No translation keys match the filter.
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => {
                  const isAiTranslating = aiTranslatingKey === row.key;
                  const isEdited =
                    Boolean(editedRows[row.key]) ||
                    addedRows.some((a) => a.key === row.key);
                  return (
                    <tr
                      key={row.key}
                      className={`hover:bg-[#FBF9F8] transition-colors group ${
                        isEdited ? "bg-amber-50/25" : ""
                      }`}
                    >
                      {/* Key & Category */}
                      <td className="py-3 px-4 align-top font-mono text-[11px] text-wbk-black">
                        <div className="font-semibold break-all flex items-start gap-1.5">
                          <span>{row.key}</span>
                          {isEdited && (
                            <span
                              title="Unsaved change"
                              className="mt-1 h-1.5 w-1.5 rounded-full bg-wbk-gold shrink-0"
                            />
                          )}
                        </div>
                        <span className="inline-block mt-1 text-[9px] uppercase px-1.5 py-0.5 bg-wbk-lightgrey/60 text-wbk-brown rounded-xs">
                          {row.category}
                        </span>
                      </td>

                      {/* Language columns */}
                      {LOCALES.map((l) => {
                        const val = row[l.code] || "";
                        const isBase = l.code === "en";
                        const isCellTranslating =
                          aiProgress?.status === "running" &&
                          aiProgress.currentKey === row.key &&
                          aiProgress.currentLocale === l.code;
                        return (
                          <td key={l.code} className="p-1.5 align-top">
                            <textarea
                              rows={val.length > 50 ? 3 : 1}
                              value={val}
                              onChange={(e) =>
                                handleCellChange(row.key, l.code, e.target.value)
                              }
                              placeholder={
                                isCellTranslating
                                  ? `Translating ${l.label}...`
                                  : `Translate ${l.label}...`
                              }
                              className={`w-full p-2 text-xs border rounded-none focus:outline-none transition-all resize-y font-poppins leading-normal ${
                                isCellTranslating
                                  ? "bg-[#FAF5EA] border-wbk-gold ring-2 ring-wbk-gold/40 text-wbk-black animate-pulse"
                                  : isBase
                                    ? "bg-[#F4F2F0]/40 border-wbk-lightgrey/50 font-medium text-wbk-black"
                                    : "bg-white border-wbk-lightgrey/40 focus:border-wbk-black text-wbk-black"
                              } ${!val && !isBase && !isCellTranslating ? "bg-amber-50/30 border-amber-200" : ""}`}
                            />
                          </td>
                        );
                      })}

                      {/* Row Action buttons */}
                      <td className="py-3 px-3 align-top text-center">
                        <div className="flex flex-col items-center justify-center gap-1">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              title="AI Auto-Translate all 6 languages from English (overwrites existing)"
                              onClick={() => handleAiTranslateRow(row)}
                              disabled={aiProgress?.status === "running"}
                              className="p-1 text-wbk-gold hover:text-wbk-black hover:bg-wbk-lightgrey/40 rounded-full transition-colors cursor-pointer disabled:opacity-40"
                            >
                              {isAiTranslating ? (
                                <IconRefresh size={15} className="animate-spin" />
                              ) : (
                                <IconSparkles size={15} />
                              )}
                            </button>
                            <button
                              type="button"
                              title="Delete translation key"
                              onClick={() => handleDeleteRow(row.key)}
                              disabled={aiProgress?.status === "running"}
                              className="p-1 text-wbk-brown hover:text-red-600 hover:bg-red-50 rounded-full transition-colors cursor-pointer disabled:opacity-40"
                            >
                              <IconTrash size={15} />
                            </button>
                          </div>
                          {isAiTranslating && aiProgress?.status === "running" && (
                            <span className="text-[10px] font-mono font-semibold text-wbk-gold">
                              {aiProgress.completed}/{aiProgress.total}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <AdminPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.total}
          pageSize={TRANSLATIONS_PAGE_SIZE}
          itemLabel="translation keys"
          loading={loading}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </div>

      {/* Add Key Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md p-6 rounded-none border border-wbk-lightgrey shadow-xl space-y-4">
            <h3 className="font-poppins text-lg font-semibold text-wbk-black">
              Add New Translation Key
            </h3>

            <form onSubmit={handleAddKey} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-wbk-brown uppercase tracking-wider mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full p-2.5 text-xs border border-wbk-lightgrey bg-[#FBF9F8] rounded-none focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-wbk-brown uppercase tracking-wider mb-1">
                  Key Name (e.g. &quot;freeUkDelivery&quot; or &quot;checkout.button&quot;)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. springDiscountBanner"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  className="w-full p-2.5 text-xs border border-wbk-lightgrey rounded-none focus:outline-none focus:border-wbk-black"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-wbk-brown uppercase tracking-wider mb-1">
                  Base English Text
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Enter the English phrase..."
                  value={newEnText}
                  onChange={(e) => setNewEnText(e.target.value)}
                  className="w-full p-2.5 text-xs border border-wbk-lightgrey rounded-none focus:outline-none focus:border-wbk-black"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 text-xs text-wbk-brown hover:text-wbk-black cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-wbk-black text-white text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-wbk-green hover:text-wbk-black transition-colors cursor-pointer"
                >
                  Add Translation Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
