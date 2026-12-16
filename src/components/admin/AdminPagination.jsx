"use client";

import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
} from "@tabler/icons-react";

/**
 * Shared pagination bar for WallBedKing Admin tables (Orders, Users, Products).
 * Displays item range on the left and compact numbered pagination controls on the right.
 */
export function AdminPagination({
  page = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 20,
  itemLabel = "items",
  onPageChange,
  loading = false,
}) {
  const safeTotalPages = Math.max(1, Number(totalPages) || 1);
  const safePage = Math.min(Math.max(1, Number(page) || 1), safeTotalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  // Build compact numbered page list with ellipses: e.g. [1, '...', 4, 5, 6, '...', 12]
  const getPageNumbers = () => {
    if (safeTotalPages <= 7) {
      return Array.from({ length: safeTotalPages }, (_, i) => i + 1);
    }
    const pages = [1];
    const left = Math.max(2, safePage - 1);
    const right = Math.min(safeTotalPages - 1, safePage + 1);

    if (left > 2) pages.push("left-ellipsis");
    for (let p = left; p <= right; p++) pages.push(p);
    if (right < safeTotalPages - 1) pages.push("right-ellipsis");
    pages.push(safeTotalPages);
    return pages;
  };

  const handleGo = (nextPage) => {
    if (loading) return;
    const clamped = Math.min(Math.max(1, nextPage), safeTotalPages);
    if (clamped !== safePage && typeof onPageChange === "function") {
      onPageChange(clamped);
    }
  };

  if (totalItems === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-[#FBF9F8] border-t border-wbk-lightgrey/80 text-xs font-poppins">
      <div className="text-wbk-brown">
        Showing{" "}
        <strong className="text-wbk-black font-semibold">
          {startItem}–{endItem}
        </strong>{" "}
        of{" "}
        <strong className="text-wbk-black font-semibold">
          {totalItems.toLocaleString()}
        </strong>{" "}
        {itemLabel}
        {safeTotalPages > 1 && (
          <span className="ml-2 text-[11px] text-wbk-brown/80">
            (Page {safePage} of {safeTotalPages})
          </span>
        )}
      </div>

      {safeTotalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1 || loading}
            onClick={() => handleGo(1)}
            title="First page"
            className="w-8 h-8 flex items-center justify-center border border-wbk-lightgrey bg-white text-wbk-black hover:border-wbk-black disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <IconChevronsLeft size={14} />
          </button>
          <button
            type="button"
            disabled={safePage <= 1 || loading}
            onClick={() => handleGo(safePage - 1)}
            title="Previous page"
            className="w-8 h-8 flex items-center justify-center border border-wbk-lightgrey bg-white text-wbk-black hover:border-wbk-black disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <IconChevronLeft size={14} />
          </button>

          {getPageNumbers().map((entry, idx) =>
            typeof entry === "string" ? (
              <span
                key={`${entry}-${idx}`}
                className="px-1.5 text-wbk-brown select-none"
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                disabled={loading}
                onClick={() => handleGo(entry)}
                className={`min-w-8 h-8 px-2 flex items-center justify-center border text-xs font-semibold transition-colors cursor-pointer ${
                  entry === safePage
                    ? "bg-wbk-black text-white border-wbk-black"
                    : "bg-white text-wbk-black border-wbk-lightgrey hover:border-wbk-black"
                }`}
              >
                {entry}
              </button>
            )
          )}

          <button
            type="button"
            disabled={safePage >= safeTotalPages || loading}
            onClick={() => handleGo(safePage + 1)}
            title="Next page"
            className="w-8 h-8 flex items-center justify-center border border-wbk-lightgrey bg-white text-wbk-black hover:border-wbk-black disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <IconChevronRight size={14} />
          </button>
          <button
            type="button"
            disabled={safePage >= safeTotalPages || loading}
            onClick={() => handleGo(safeTotalPages)}
            title="Last page"
            className="w-8 h-8 flex items-center justify-center border border-wbk-lightgrey bg-white text-wbk-black hover:border-wbk-black disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <IconChevronsRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
