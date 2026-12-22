"use client";

import { useState, useRef, useEffect, useMemo, useContext } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { IconSearch, IconX, IconArrowRight } from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import { RAW_CATALOG } from "@/data/products";
import { MenuContext } from "@/context/MenuContext";
import { useLocale } from "@/context/LocaleContext";
import { useProductCatalog } from "@/context/ProductCatalogContext";
import { formatSizeLabel } from "@/lib/i18n";
import { isProductAvailableInLocale } from "@/lib/products";

const normalizeStr = (s) =>
  s ? String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "";

export function SearchBar({
  className = "",
  onSelect = null,
  compact = false,
  dropdown = false,
}) {
  const router = useRouter();
  const { t, localizedHref, formatPrice, locale } = useLocale();
  const { rawCatalog } = useProductCatalog();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const { setIsSearchOpen, setSubMenu } = useContext(MenuContext);

  // Synchronize search open state with MenuContext to lock header during search
  useEffect(() => {
    setIsSearchOpen?.(isOpen);
  }, [isOpen, setIsSearchOpen]);

  // Auto-focus input when opening dropdown mode
  useEffect(() => {
    if (dropdown && isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [dropdown, isOpen]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside, {
      passive: true,
    });
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  // Filter catalog items across all dimensions, metadata and synonyms
  const results = useMemo(() => {
    const rawQ = normalizeStr(query).trim();
    if (!rawQ || rawQ.length < 2) return [];

    // Normalize delimiters and Hungarian suffixes (e.g. 160-as -> 160)
    const cleanQ = rawQ.replace(/\s*[*x×]\s*/g, "x");
    const tokens = cleanQ
      .split(/[\s,]+/)
      .map((tok) => tok.replace(/-(as|es|os|us)$/i, ""))
      .filter(Boolean);

    const catalogList = rawCatalog || RAW_CATALOG;
    return catalogList.filter((item) => {
      const isHidden =
        item.visibility === "Hidden" ||
        item.visibility === "hidden" ||
        item.visibility === "Unlisted" ||
        item.visibility === "unlisted" ||
        item.is_unlisted === true ||
        item.visibility === false ||
        item.is_visible === false;
      if (isHidden) return false;
      if (locale && !isProductAvailableInLocale(item, locale)) return false;
      const widthCm = item.width ? Math.round(item.width / 10) : "";
      const lengthCm = item.length ? Math.round(item.length / 10) : "";
      const dimCm =
        widthCm && lengthCm
          ? [
              `${widthCm}x${lengthCm}`,
              `${lengthCm}x${widthCm}`,
              String(widthCm),
              String(lengthCm),
            ]
          : [];

      const catSynonyms =
        {
          beds: "agy agyak murphy bed lenyithato falagy",
          sofas: "kanape kanapek sofa",
          mattresses: "matrac matracok mattress",
          cabinets: "szekreny szekrenyek cabinet",
          tables: "asztal asztalok szek szekek table chair smart",
          "acoustic-booths": "pod pods booth acoustic soundproof kabin hangszigetelt sileopod",
          moonchair: "moonchair moon chair fotel hangszoro bluetooth speaker lounge",
        }[item.parent_category] || "";

      const searchable = normalizeStr(
        [
          item.name,
          item.name_de,
          item.name_fr,
          item.name_es,
          item.name_it,
          item.name_por,
          item.slug,
          item.parent_category,
          catSynonyms,
          item.category,
          item.sub_category,
          item.type,
          item.orientation,
          item.color,
          item.meta_title,
          item.meta_description,
          item.description,
          item.description_de,
          item.description_fr,
          item.description_es,
          item.description_it,
          item.description_por,
          item.product_image_alt,
          item.ean,
          item.ean_uk,
          item.ean_us,
          item.ean_de,
          item.ean_fr,
          item.ean_es,
          item.ean_it,
          item.ean_pt,
          ...dimCm,
          item.width,
          item.length,
        ]
          .filter(Boolean)
          .join(" ")
      );

      return tokens.every((tok) => searchable.includes(tok));
    }).slice(0, 8);
  }, [query, rawCatalog, locale]);

  const handleSelect = (item) => {
    setIsOpen(false);
    setQuery("");
    onSelect?.();
    router.push(localizedHref(`/products/${item.parent_category}/${item.slug}`));
  };

  const handleSubmitSearch = (e) => {
    e?.preventDefault();
    if (query.trim()) {
      setIsOpen(false);
      onSelect?.();
      router.push(localizedHref(`/products?search=${encodeURIComponent(query.trim())}`));
    } else {
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmitSearch(e);
    } else if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const renderResultsList = () =>
    results.length > 0 ? (
      <div>
        <div className="px-4 py-2 bg-[#F4F2F0] text-[10px] uppercase font-semibold tracking-wider text-wbk-brown flex items-center justify-between">
          <span>Product Suggestions</span>
          <span>{results.length} found</span>
        </div>
        {results.map((item) => {
          const effectivePrice = item.sale_price_gbp || item.price_gbp;
          const isComingSoon = Boolean(item.is_coming_soon) && !effectivePrice;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item)}
              className="w-full flex items-center gap-3 p-3 hover:bg-[#F8F7F5] transition-colors text-left group cursor-pointer"
            >
              <div className="w-12 h-12 shrink-0 bg-white border border-wbk-lightgrey/80 rounded-lg p-1 flex items-center justify-center">
                <Image
                  src={
                    item.image ||
                    "/product-images/morphy-integrated/160x200.jpg"
                  }
                  alt={item.name}
                  width={44}
                  height={44}
                  className="object-contain w-full h-full group-hover:scale-105 transition-transform duration-200"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-wbk-black truncate group-hover:text-wbk-green transition-colors">
                  {locale === "us" && item.name_us
                    ? item.name_us
                    : item[`name_${locale}`] || item.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] uppercase tracking-wider text-wbk-brown">
                    {item.parent_category}
                  </span>
                  {item.width && item.length && (
                    <>
                      <span className="text-[10px] text-wbk-brown/50">•</span>
                      <span className="text-[10px] font-medium text-wbk-brown">
                        {locale === "us"
                          ? item.size_us ||
                            formatSizeLabel(
                              `${Math.round(item.width / 10)}x${Math.round(item.length / 10)} cm`,
                              "us",
                              item
                            )
                          : item.size_eu ||
                            `${Math.round(item.width / 10)}x${Math.round(item.length / 10)} cm`}
                      </span>
                    </>
                  )}
                  <span className="text-[10px] text-wbk-brown/50">•</span>
                  <span className="text-[11px] font-semibold text-wbk-black">
                    {isComingSoon
                      ? t("product.comingSoonPriceLabel", "Coming in January")
                      : formatPrice(effectivePrice)}
                  </span>
                </div>
              </div>
              <IconArrowRight
                size={14}
                className="text-wbk-brown group-hover:text-wbk-green group-hover:translate-x-1 transition-all shrink-0"
              />
            </button>
          );
        })}
        <Link
          href={localizedHref(`/products?search=${encodeURIComponent(query)}`)}
          onClick={() => {
            setIsOpen(false);
            onSelect?.();
          }}
          className="block px-4 py-3 text-center text-xs font-semibold text-wbk-black hover:text-white hover:bg-wbk-green bg-[#F4F2F0] transition-colors tracking-wider uppercase"
        >
          View all results for &ldquo;{query}&rdquo;
        </Link>
      </div>
    ) : (
      <div className="p-6 text-center text-xs text-wbk-brown">
        No matching products found for &ldquo;{query}&rdquo;.
      </div>
    );

  if (dropdown) {
    return (
      <div ref={containerRef} className={`relative font-poppins ${className}`}>
        <button
          type="button"
          onClick={() => {
            setSubMenu?.(null);
            setIsOpen((prev) => !prev);
          }}
          aria-label={t("search.title", "Search")}
          aria-expanded={isOpen}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-2xs active:scale-[0.96] ${
            isOpen
              ? "bg-wbk-green text-wbk-black"
              : "bg-wbk-black text-white hover:bg-wbk-green hover:text-wbk-black"
          }`}
        >
          {isOpen ? (
            <IconX size={15} strokeWidth={2} />
          ) : (
            <IconSearch size={15} strokeWidth={2} />
          )}
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-3 w-[380px] 2xl:w-[430px] bg-wbk-white border border-wbk-lightgrey/90 shadow-2xl z-50 rounded-none overflow-hidden"
            >
              <form
                onSubmit={handleSubmitSearch}
                className="flex items-center gap-2 px-3.5 py-2.5 bg-[#FBF9F8] border-b border-wbk-lightgrey/70"
              >
                <IconSearch
                  size={16}
                  strokeWidth={1.8}
                  className="text-wbk-brown shrink-0"
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t(
                    "header.searchPlaceholder",
                    "Search beds, sofas, mattresses..."
                  )}
                  className="w-full h-8 bg-transparent text-xs text-wbk-black placeholder:text-wbk-brown/70 focus:outline-none min-w-0 font-normal"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    className="p-1 text-wbk-brown hover:text-wbk-black cursor-pointer transition-colors shrink-0"
                    aria-label="Clear search"
                  >
                    <IconX size={14} />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label={t("search.title", "Search")}
                  className="px-3.5 h-7.5 bg-wbk-black hover:bg-wbk-green hover:text-wbk-black text-white text-[10.5px] font-semibold uppercase tracking-wider rounded-full transition-colors cursor-pointer shrink-0 active:scale-[0.97]"
                >
                  {t("search.title", "Search")}
                </button>
              </form>

              {query.trim().length >= 2 && (
                <div className="max-h-[65vh] overflow-y-auto divide-y divide-wbk-lightgrey/60">
                  {renderResultsList()}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${compact ? "h-full" : ""} font-poppins ${className}`}
    >
      {/* Search Input Box */}
      <form
        onSubmit={handleSubmitSearch}
        onClick={(e) => {
          if (compact && e.target === e.currentTarget) {
            inputRef.current?.focus();
          }
        }}
        className={
          compact
            ? "relative flex items-center w-full h-full bg-transparent hover:bg-[#FBF9F8]/60 focus-within:bg-[#FBF9F8] border-x border-wbk-lightgrey px-3.5 xl:px-4 gap-1.5 transition-colors cursor-text"
            : "relative flex items-center w-full bg-white border border-wbk-lightgrey focus-within:border-wbk-black rounded-full shadow-xs hover:border-wbk-black/40 transition-colors p-1 sm:p-1.5"
        }
      >
        {!compact && (
          <div className="pl-3 sm:pl-3.5 pr-2 text-wbk-brown flex items-center justify-center shrink-0">
            <IconSearch size={17} strokeWidth={1.8} />
          </div>
        )}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            setSubMenu?.(null);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={t("header.searchPlaceholder", "Search beds, sofas, mattresses...")}
          className={`w-full bg-transparent text-wbk-black placeholder:text-wbk-brown/70 focus:outline-none min-w-0 font-normal ${
            compact ? "h-full text-xs pr-1" : "h-8 sm:h-8.5 text-xs sm:text-[13px]"
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="p-1 text-wbk-brown hover:text-wbk-black mr-0.5 cursor-pointer transition-colors shrink-0"
            aria-label="Clear search"
          >
            <IconX size={14} />
          </button>
        )}
        {compact ? (
          <button
            type="submit"
            aria-label={t("search.title", "Search")}
            className="w-7 h-7 bg-wbk-black hover:bg-wbk-green hover:text-wbk-black text-white rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-2xs active:scale-[0.96]"
          >
            <IconSearch size={14} strokeWidth={2} />
          </button>
        ) : (
          <button
            type="submit"
            className="px-4 sm:px-5 h-8 sm:h-8.5 bg-wbk-black hover:bg-wbk-green hover:text-wbk-black text-white text-[11px] sm:text-xs font-semibold uppercase tracking-wider rounded-full transition-colors cursor-pointer shrink-0 shadow-2xs active:scale-[0.98]"
          >
            {t("search.title", "Search")}
          </button>
        )}
      </form>

      {/* Instant Results Dropdown */}
      <AnimatePresence>
        {isOpen && query.trim().length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            className={`absolute top-full ${compact ? "mt-1.5" : "mt-2"} bg-wbk-white border border-wbk-lightgrey/90 shadow-2xl z-50 max-h-[65vh] sm:max-h-[70vh] overflow-y-auto rounded-2xl overflow-hidden divide-y divide-wbk-lightgrey/60 ${
              compact
                ? "left-0 right-0 md:left-auto md:right-0 md:w-[390px] xl:w-[430px]"
                : "left-0 right-0"
            }`}
          >
            {renderResultsList()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
