"use client";

import { useParams, useSearchParams, useRouter } from "next/navigation";
import {
  useState,
  useRef,
  useEffect,
  useContext,
  useMemo,
  useCallback,
} from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/ui/ProductCard";
import { CategoryTileGrid } from "@/components/ui/CategoryTileGrid";
import {
  IconChevronDown,
  IconFilter,
  IconChevronRight,
  IconArrowRight,
  IconX,
} from "@tabler/icons-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Mousewheel } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import {
  ALL_PRODUCTS,
  CATEGORIES_INFO,
  OTHER_CATEGORIES_LIST,
} from "@/data/products";
import { MenuContext } from "@/context/MenuContext";
import { useLocale } from "@/context/LocaleContext";
import { useProductCatalog } from "@/context/ProductCatalogContext";
import { useCategories } from "@/context/CategoriesContext";
import { resolveCategory } from "@/data/slugs";
import { getAllTags, getTagMeta, getLocalizedTagName } from "@/lib/tags";
import { TagIcon } from "@/components/ui/TagBadge";
import { isProductAvailableInLocale } from "@/lib/products";
import {
  getLocalizedCategoryTitle,
  getLocalizedCategoryDescription,
} from "@/lib/categories-utils";

export default function CategoryArchivePage() {
  const params = useParams();
  const router = useRouter();
  const { t, localizedHref, formatPrice, locale } = useLocale();
  const { allProducts } = useProductCatalog();
  const { categories: allDbCategories } = useCategories();
  const rawCategory = params?.category || "beds";
  const currentCategory = resolveCategory(rawCategory, params?.locale);

  // Moonchair direct category route redirects straight to the Moonchair flagship product page
  useEffect(() => {
    if (currentCategory === "moonchair") {
      router.replace(localizedHref("/products/moonchair/moonchair-bluetooth-lounge-chair"));
    }
  }, [currentCategory, router, localizedHref]);

  const catInfo = CATEGORIES_INFO[currentCategory] || {
    label: currentCategory.replace("-", " "),
    title: currentCategory.replace("-", " "),
    description: "Explore our collection.",
    subcategories: [],
  };

  const rawCategoryProducts = useMemo(() => {
    const productsMap = allProducts || ALL_PRODUCTS;
    const list = productsMap[currentCategory] || [];
    if (!locale) return list;
    return list.filter((p) => isProductAvailableInLocale(p, locale));
  }, [allProducts, currentCategory, locale]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const searchParams = useSearchParams();

  // Helper to reliably check if a bed product is MORPHY™
  const isMorphyBed = useCallback((prod) => {
    if (!prod) return false;
    if (prod.isMorphy === true || prod.isMorphy === "true") return true;
    if (prod.isMorphy === false || prod.isMorphy === "false") return false;
    const str =
      `${prod.name || ""} ${prod.title || ""} ${prod.slug || ""} ${prod.badge || ""} ${prod.sub_category || ""} ${prod.type || ""}`.toLowerCase();
    if (str.includes("traditional") || str.includes("jonas")) return false;
    if (str.includes("morphy")) return true;
    return false;
  }, []);

  // Helper to reliably check if a bed product is part of the Jonas Collection
  const isJonasBed = useCallback((prod) => {
    if (!prod) return false;
    if (prod.isJonas === true || prod.isJonas === "true") return true;
    const str =
      `${prod.name || ""} ${prod.title || ""} ${prod.slug || ""} ${prod.category || ""} ${prod.sub_category || ""} ${prod.type || ""}`.toLowerCase();
    return str.includes("jonas");
  }, []);

  const hasJonasInLocale = useMemo(() => {
    if (currentCategory !== "beds") return false;
    return rawCategoryProducts.some((p) => isJonasBed(p));
  }, [currentCategory, rawCategoryProducts, isJonasBed]);

  // Derive collection from query or category slug
  const activeCollectionParam = useMemo(() => {
    const col = searchParams?.get("collection");
    if (col) return col.toLowerCase();
    const rawLower = String(rawCategory || "").toLowerCase();
    if (rawLower.includes("traditional")) return "traditional";
    if (rawLower.includes("jonas")) return "jonas";
    if (rawLower.includes("morphy")) return "morphy";
    if (currentCategory === "beds") return hasJonasInLocale ? "all" : "morphy";
    return "All";
  }, [searchParams, rawCategory, currentCategory, hasJonasInLocale]);

  // ── FILTER STATES ──
  const [selectedOrientation, setSelectedOrientation] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedPrice, setSelectedPrice] = useState("All");
  const [selectedTag, setSelectedTag] = useState("All");
  const [selectedCollection, setSelectedCollection] = useState(
    activeCollectionParam,
  );
  const [activeDropdown, setActiveDropdown] = useState(null);

  const formatTypeLabel = useCallback(
    (opt) => {
      if (opt === "All") return t("categories.all", "All");
      if (opt.toLowerCase() === "classic")
        return t("categories.classicBeds", "Classic");
      if (opt.toLowerCase() === "studio")
        return t("categories.studioBeds", "Studio");
      if (opt.toLowerCase() === "integrated")
        return t("categories.integratedBeds", "Integrated");
      if (opt.toLowerCase() === "lighting")
        return t("categories.lighting", "Lighting");
      if (opt.toLowerCase() === "hardware")
        return t("categories.hardware", "Hardware");
      return opt;
    },
    [t],
  );

  const formatOrientationLabel = useCallback(
    (opt) => {
      if (opt === "All") return t("categories.all", "All");
      if (opt.toLowerCase() === "vertical")
        return t("product.vertical", "Vertical");
      if (opt.toLowerCase() === "horizontal")
        return t("product.horizontal", "Horizontal");
      return opt;
    },
    [t],
  );

  const formatPriceOption = useCallback(
    (opt) => {
      if (opt === "All") return t("categories.all", "All");
      if (opt === "Under £500") return `< ${formatPrice(500)}`;
      if (opt === "£500 - £800")
        return `${formatPrice(500)} - ${formatPrice(800)}`;
      if (opt === "Over £800") return `> ${formatPrice(800)}`;
      return opt;
    },
    [t, formatPrice],
  );

  // Products scoped to current collection (All Wall Beds vs MORPHY™ vs Jonas vs Clearance)
  const collectionScopedProducts = useMemo(() => {
    if (currentCategory !== "beds") return rawCategoryProducts;
    if (selectedCollection === "traditional") {
      return rawCategoryProducts.filter((p) => !isMorphyBed(p) && !isJonasBed(p));
    }
    if (selectedCollection === "jonas") {
      return rawCategoryProducts.filter((p) => isJonasBed(p));
    }
    if (selectedCollection === "morphy") {
      return rawCategoryProducts.filter((p) => isMorphyBed(p));
    }
    // "all" (unified Wall Beds): MORPHY™ + Jonas (excludes Clearance)
    return rawCategoryProducts.filter((p) => isMorphyBed(p) || isJonasBed(p));
  }, [
    rawCategoryProducts,
    currentCategory,
    selectedCollection,
    isMorphyBed,
    isJonasBed,
  ]);

  const distinctOrientations = useMemo(() => {
    const orients = Array.from(
      new Set(
        collectionScopedProducts.map((p) => p.orientation).filter(Boolean),
      ),
    );
    return ["All", ...orients];
  }, [collectionScopedProducts]);

  const distinctTypes = useMemo(() => {
    const defined =
      currentCategory === "beds"
        ? selectedCollection === "traditional"
          ? ["Classic", "Studio"]
          : selectedCollection === "jonas"
            ? []
            : ["Classic", "Studio", "Integrated"]
        : catInfo?.subcategories || [];
    const fromProducts = collectionScopedProducts
      .map((p) => p.sub_category || p.type)
      .filter(Boolean);

    const combined = Array.from(new Set([...defined, ...fromProducts]));
    return ["All", ...combined];
  }, [catInfo, collectionScopedProducts, currentCategory, selectedCollection]);

  const priceOptions = ["All", "Under £500", "£500 - £800", "Over £800"];

  // Sync state from URL search params (e.g. ?type=Vertical or ?orientation=Horizontal)
  useEffect(() => {
    const orient = searchParams?.get("orientation");
    if (orient) {
      const match = distinctOrientations.find(
        (o) => o.toLowerCase() === orient.toLowerCase(),
      );
      setSelectedOrientation(match || orient);
    } else {
      setSelectedOrientation("All");
    }

    const typ = searchParams?.get("type") || searchParams?.get("sub_category");
    if (typ) {
      const cleanTyp = typ.toLowerCase().replace(/[-_]/g, " ");
      const match = distinctTypes.find(
        (t) =>
          t.toLowerCase() === typ.toLowerCase() ||
          t.toLowerCase() === cleanTyp ||
          t.toLowerCase().replace(/[-_\s]/g, "") ===
            typ.toLowerCase().replace(/[-_\s]/g, ""),
      );
      setSelectedType(match || typ);
    } else {
      setSelectedType("All");
    }

    const price = searchParams?.get("price");
    if (price) {
      const match = priceOptions.find(
        (p) => p.toLowerCase() === price.toLowerCase(),
      );
      setSelectedPrice(match || "All");
    } else {
      setSelectedPrice("All");
    }

    const tag = searchParams?.get("tag");
    if (tag) {
      setSelectedTag(tag);
    } else {
      setSelectedTag("All");
    }

    setSelectedCollection(activeCollectionParam);
  }, [
    searchParams,
    activeCollectionParam,
    distinctOrientations,
    distinctTypes,
  ]);

  // Sync state changes to URL query parameters
  const updateUrlParams = useCallback(
    (newOrientation, newType, newPrice, newTag, newCollection) => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (newOrientation && newOrientation !== "All") {
        url.searchParams.set("orientation", newOrientation);
      } else {
        url.searchParams.delete("orientation");
      }
      if (newType && newType !== "All") {
        url.searchParams.set("type", newType);
      } else {
        url.searchParams.delete("type");
        url.searchParams.delete("sub_category");
      }
      if (newPrice && newPrice !== "All") {
        url.searchParams.set("price", newPrice);
      } else {
        url.searchParams.delete("price");
      }
      const tagVal = newTag !== undefined ? newTag : selectedTag;
      if (tagVal && tagVal !== "All") {
        url.searchParams.set("tag", tagVal);
      } else {
        url.searchParams.delete("tag");
      }
      const colVal =
        newCollection !== undefined ? newCollection : selectedCollection;
      if (currentCategory === "beds") {
        if (colVal === "traditional") {
          url.searchParams.set("collection", "traditional");
        } else if (colVal === "jonas") {
          url.searchParams.set("collection", "jonas");
        } else if (colVal === "morphy") {
          url.searchParams.set("collection", "morphy");
        } else {
          url.searchParams.delete("collection");
        }
      } else {
        url.searchParams.delete("collection");
      }
      window.history.replaceState(null, "", url.toString());
    },
    [currentCategory, selectedTag, selectedCollection],
  );

  // ── REAL FILTERING LOGIC ──
  const filteredProducts = useMemo(() => {
    const baseList = rawCategoryProducts;

    return baseList.filter((prod) => {
      // Collection filter (Strict separation: All Wall Beds / MORPHY™ / Jonas / Clearance)
      if (currentCategory === "beds") {
        const isMorphy = isMorphyBed(prod);
        const isJonas = isJonasBed(prod);
        if (selectedCollection === "traditional") {
          if (isMorphy || isJonas) return false;
        } else if (selectedCollection === "jonas") {
          if (!isJonas) return false;
        } else if (selectedCollection === "morphy") {
          if (!isMorphy) return false;
        } else {
          if (!isMorphy && !isJonas) return false;
        }
      }

      // Orientation filter
      if (
        selectedOrientation !== "All" &&
        prod.orientation?.toLowerCase() !== selectedOrientation.toLowerCase()
      ) {
        return false;
      }

      // Type / Sub-category filter
      if (selectedType !== "All") {
        const cleanSelected = selectedType.toLowerCase();
        const matchesType =
          prod.type?.toLowerCase() === cleanSelected ||
          prod.sub_category?.toLowerCase() === cleanSelected ||
          prod.name?.toLowerCase().includes(cleanSelected) ||
          prod.title?.toLowerCase().includes(cleanSelected);
        if (!matchesType) return false;
      }

      // Price filter
      if (selectedPrice !== "All") {
        const priceNum =
          prod.numericPrice ||
          Number(String(prod.price || "").replace(/[^0-9.]/g, "")) ||
          0;
        if (selectedPrice === "Under £500" && priceNum >= 500) return false;
        if (
          selectedPrice === "£500 - £800" &&
          (priceNum < 500 || priceNum > 800)
        )
          return false;
        if (selectedPrice === "Over £800" && priceNum <= 800) return false;
      }

      // Tag filter
      if (selectedTag !== "All") {
        if (!Array.isArray(prod.tags) || !prod.tags.includes(selectedTag)) {
          return false;
        }
      }

      return true;
    });
  }, [
    rawCategoryProducts,
    currentCategory,
    selectedCollection,
    isMorphyBed,
    isJonasBed,
    selectedOrientation,
    selectedType,
    selectedPrice,
    selectedTag,
  ]);

  const { isMenuVisible, subMenu } = useContext(MenuContext);
  const [isSticky, setIsSticky] = useState(false);
  const [filterSwiper, setFilterSwiper] = useState(null);
  const [isFilterEnd, setIsFilterEnd] = useState(false);
  const sentinelRef = useRef(null);
  const filterContainerRef = useRef(null);

  // Close filter dropdown if desktop submenu opens
  useEffect(() => {
    if (subMenu) {
      setActiveDropdown(null);
    }
  }, [subMenu]);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (
        filterContainerRef.current &&
        !filterContainerRef.current.contains(e.target)
      ) {
        setActiveDropdown(null);
      }
    }

    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  // Track sticky state when scrolled past sentinel
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSticky(!entry.isIntersecting);
      },
      {
        threshold: 0,
        rootMargin: "-100px 0px 0px 0px",
      },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const availableTags = useMemo(() => {
    return getAllTags();
  }, []);

  const hasActiveFilters =
    selectedOrientation !== "All" ||
    selectedType !== "All" ||
    selectedPrice !== "All" ||
    selectedTag !== "All";

  const productGridRef = useRef(null);

  // Smoothly scroll to the top of the product grid below sticky header and filter bar
  const scrollToProducts = () => {
    if (typeof window === "undefined") return;

    requestAnimationFrame(() => {
      if (!productGridRef.current) return;
      const headerEl = document.querySelector("header");
      const headerHeight = headerEl ? headerEl.offsetHeight : 92;
      const filterHeight = filterContainerRef.current
        ? filterContainerRef.current.offsetHeight
        : 58;
      const totalStickyOffset = headerHeight + filterHeight;

      const rect = productGridRef.current.getBoundingClientRect();
      const targetScrollY =
        window.pageYOffset + rect.top - totalStickyOffset - 16;

      window.scrollTo({
        top: Math.max(0, targetScrollY),
        behavior: "smooth",
      });
    });
  };

  const handleSelectCollection = (opt) => {
    setSelectedCollection(opt);
    updateUrlParams(
      selectedOrientation,
      selectedType,
      selectedPrice,
      selectedTag,
      opt,
    );
    setActiveDropdown(null);
    scrollToProducts();
  };

  const handleSelectType = (opt) => {
    setSelectedType(opt);
    updateUrlParams(
      selectedOrientation,
      opt,
      selectedPrice,
      selectedTag,
      selectedCollection,
    );
    setActiveDropdown(null);
    scrollToProducts();
  };

  const handleSelectOrientation = (opt) => {
    setSelectedOrientation(opt);
    updateUrlParams(
      opt,
      selectedType,
      selectedPrice,
      selectedTag,
      selectedCollection,
    );
    setActiveDropdown(null);
    scrollToProducts();
  };

  const handleSelectPrice = (opt) => {
    setSelectedPrice(opt);
    updateUrlParams(
      selectedOrientation,
      selectedType,
      opt,
      selectedTag,
      selectedCollection,
    );
    setActiveDropdown(null);
    scrollToProducts();
  };

  const handleSelectTag = (opt) => {
    setSelectedTag(opt);
    updateUrlParams(
      selectedOrientation,
      selectedType,
      selectedPrice,
      opt,
      selectedCollection,
    );
    setActiveDropdown(null);
    scrollToProducts();
  };

  const clearAllFilters = () => {
    setSelectedOrientation("All");
    setSelectedType("All");
    setSelectedPrice("All");
    setSelectedTag("All");
    updateUrlParams("All", "All", "All", "All", selectedCollection);
    setActiveDropdown(null);
    scrollToProducts();
  };

  const isClearancePage = Boolean(
    (currentCategory === "beds" && selectedCollection === "traditional") ||
    currentCategory === "traditional-beds" ||
    (rawCategory && String(rawCategory).toLowerCase().includes("traditional"))
  );

  const categoryTitle = useMemo(() => {
    if (isClearancePage) {
      const found = allDbCategories.find((c) => c.id === "traditional-beds");
      return (
        getLocalizedCategoryTitle(found, locale) ||
        t("clearance.title", "Essential Range – Clearance Sale")
      );
    }
    if (currentCategory === "beds") {
      if (selectedCollection === "jonas") {
        return "Jonas Wall Bed Collection";
      }
      if (selectedCollection === "all" && hasJonasInLocale) {
        return t("nav.morphyBeds", "Wall Beds");
      }
      const found = allDbCategories.find((c) => c.id === "morphy-beds");
      return (
        getLocalizedCategoryTitle(found, locale) ||
        t("nav.morphyBeds", "MORPHY™ Beds")
      );
    }
    const found = allDbCategories.find(
      (c) => c.id === currentCategory || c.slug === currentCategory,
    );
    return (
      getLocalizedCategoryTitle(found, locale) ||
      t(`categories.${currentCategory}`, catInfo.label)
    );
  }, [
    isClearancePage,
    currentCategory,
    selectedCollection,
    hasJonasInLocale,
    t,
    catInfo,
    allDbCategories,
    locale,
  ]);

  const categoryDescription = useMemo(() => {
    if (isClearancePage) {
      const found = allDbCategories.find((c) => c.id === "traditional-beds");
      return (
        t(
          "clearance.description",
          getLocalizedCategoryDescription(found, locale) ||
            "Discover our brand-new Essential wall beds at clearance prices. These previous-generation models offer reliable, space-saving functionality without the modular sizing or TypeFlex features of our latest MORPHY™ range."
        )
      );
    }
    if (currentCategory === "beds") {
      if (selectedCollection === "jonas") {
        return "Complete ready-made wall bed cabinets featuring integrated fold-down desks, motorised remote lift, or integrated front sofas. Complete furniture unit included — mattress sold separately (max 18 cm).";
      }
      if (selectedCollection === "all" && hasJonasInLocale) {
        return "Explore our complete Wall Beds range: our modular next-generation MORPHY™ collection and our all-in-one Jonas cabinet wall beds with integrated desk, electric lift, or sofa.";
      }
      const found = allDbCategories.find((c) => c.id === "morphy-beds");
      return (
        getLocalizedCategoryDescription(found, locale) ||
        t(
          "nav.allMorphyTagline",
          "Next-generation MORPHY™ foldaway wall beds engineered with precision German gas pistons and integrated comfort.",
        )
      );
    }
    const found = allDbCategories.find(
      (c) => c.id === currentCategory || c.slug === currentCategory,
    );
    return (
      getLocalizedCategoryDescription(found, locale) ||
      t(`categories.${currentCategory}Desc`, catInfo.description)
    );
  }, [
    isClearancePage,
    currentCategory,
    selectedCollection,
    hasJonasInLocale,
    t,
    catInfo,
    allDbCategories,
    locale,
  ]);

  const otherCategoriesToDisplay = useMemo(() => {
    return allDbCategories
      .filter((cat) => {
        // Only show visible and featured categories
        if (cat.is_visible === false) return false;
        if (cat.is_featured === false) return false;
        // Exclude generic 'beds' container when displaying distinct categories
        if (cat.id === "beds" && cat.slug === "beds") return false;

        // Filter out categories where all products are unavailable in current locale
        const catKey = cat.id || cat.slug;
        const productsMap = allProducts || ALL_PRODUCTS;
        const catProds = productsMap[catKey];
        if (locale && Array.isArray(catProds)) {
          if (catProds.length === 0) return false;
          const hasAvailable = catProds.some((p) =>
            isProductAvailableInLocale(p, locale),
          );
          if (!hasAvailable) return false;
        }

        if (currentCategory === "beds") {
          if (selectedCollection === "traditional") {
            return (
              cat.id !== "traditional-beds" && !cat.slug?.includes("traditional")
            );
          }
          return cat.id !== "morphy-beds" && !cat.slug?.includes("morphy");
        }
        return cat.id !== currentCategory && cat.slug !== currentCategory;
      })
      .sort((a, b) => (a.display_order ?? 999) - (b.display_order ?? 999));
  }, [
    allDbCategories,
    currentCategory,
    selectedCollection,
    allProducts,
    locale,
  ]);

  if (!mounted) {
    return (
      <div className="bg-wbk-white min-h-screen pt-16 flex items-center justify-center">
        <div className="h-10 w-10 border-4 border-wbk-green border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-wbk-white min-h-screen pt-12 pb-20">
      <Container size="xl">
        {/* Category Header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl">
            <nav className="flex items-center gap-1.5 text-[11px] font-poppins text-wbk-brown/80 mb-2">
              <Link
                href={localizedHref("/products")}
                className="hover:text-wbk-black transition-colors"
              >
                {t("nav.products", "Products")}
              </Link>
              <span>/</span>
              <span className="capitalize text-wbk-black font-medium">
                {isClearancePage ? t("nav.traditionalBeds", "Clearance") : categoryTitle}
              </span>
            </nav>

            {isClearancePage ? (
              <div>
                <h1 className="font-new-york text-4xl sm:text-5xl md:text-6xl text-wbk-black leading-tight tracking-tight">
                  {t("clearance.title", "Essential Range – Clearance Sale")}
                </h1>
                <p className="mt-2 text-base sm:text-lg font-semibold text-wbk-black font-poppins">
                  {t(
                    "clearance.subtitle",
                    "Brand New Wall Beds. Previous-Generation Design. Exceptional Value."
                  )}
                </p>
                <p className="mt-2 text-sm text-wbk-brown font-poppins leading-relaxed">
                  {t(
                    "clearance.description",
                    "Discover our brand-new Essential wall beds at clearance prices. These previous-generation models offer reliable, space-saving functionality without the modular sizing or TypeFlex features of our latest MORPHY™ range."
                  )}
                </p>

                {/* Limited Stock Notice Callout */}
                <div className="mt-4 p-3.5 sm:p-4 bg-[#FAF7F2] border-l-4 border-wbk-green flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-wbk-black font-poppins leading-relaxed">
                    <strong className="block text-xs uppercase tracking-wider font-bold text-wbk-black mb-0.5">
                      {t(
                        "clearance.limitedStockTitle",
                        "Limited Stock – While Stocks Last"
                      )}
                    </strong>
                    <span>
                      {t(
                        "clearance.limitedStockDesc",
                        "Essential models will not be restocked once sold out. If your preferred mattress size is unavailable, explore our MORPHY™ range for the latest-generation alternatives."
                      )}
                    </span>
                  </div>
                  <Link
                    href={localizedHref("/products/beds?collection=morphy")}
                    className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-wbk-black text-wbk-white text-xs font-semibold uppercase tracking-wider hover:bg-wbk-green hover:text-wbk-black transition-all duration-200 self-start sm:self-center cursor-pointer"
                  >
                    <span>{t("clearance.exploreMorphy", "Explore MORPHY™")}</span>
                    <IconArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ) : (
              <div>
                <h1 className="font-new-york text-5xl md:text-6xl text-wbk-black capitalize leading-none tracking-tight">
                  {categoryTitle}
                </h1>
                <p className="mt-3 text-sm text-wbk-brown font-poppins max-w-xl leading-relaxed">
                  {categoryDescription}
                </p>
              </div>
            )}
          </div>
          <div className="text-xs text-wbk-brown font-poppins shrink-0">
            {t("categories.showing", "Showing")}{" "}
            <span className="font-semibold text-wbk-black">
              {filteredProducts.length}
            </span>{" "}
            {filteredProducts.length === 1
              ? t("categories.item", "item")
              : t("categories.items", "items")}
          </div>
        </div>

        {/* Sentinel for sticky detection */}
        <div
          ref={sentinelRef}
          className="h-px w-full pointer-events-none mb-0"
        />

        {/* ── Original Swiper Filter Bar with Unclipped Floating Dropdowns ── */}
        <div
          ref={filterContainerRef}
          style={{
            top: "calc(var(--header-height, 92px) - 1px)",
            transition: "top 0.25s ease-in-out, box-shadow 0.2s ease-in-out",
            overflowX: "clip",
            overflowY: "visible",
          }}
          className={`sticky z-30 bg-wbk-white flex flex-col justify-center -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 mb-3 ${
            isSticky ? "shadow-xs border-b border-wbk-lightgrey/60" : ""
          }`}
        >
          <div className="w-full h-14 sm:h-[58px] flex items-center relative !overflow-visible shrink-0">
            <Swiper
              modules={[FreeMode, Mousewheel]}
              slidesPerView="auto"
              spaceBetween={10}
              freeMode={{
                enabled: true,
                momentumRatio: 0.75,
              }}
              mousewheel={{
                forceToAxis: true,
              }}
              grabCursor={true}
              onSwiper={(swiper) => {
                setFilterSwiper(swiper);
                setIsFilterEnd(swiper.isEnd);
              }}
              onSlideChange={(swiper) => setIsFilterEnd(swiper.isEnd)}
              onReachEnd={() => setIsFilterEnd(true)}
              onFromEdge={() => setIsFilterEnd(false)}
              className="filter-swiper !overflow-visible w-full h-full flex items-center"
            >
              {/* Stable Filters label badge - circular icon-only on mobile */}
              <SwiperSlide className="!w-auto !h-full flex items-center !overflow-visible">
                <div
                  className="flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-wbk-black w-9 sm:w-auto h-9 px-0 sm:px-3.5 rounded-full bg-[#F4F2F0] border border-wbk-lightgrey/80 shrink-0 select-none"
                  title="Filters"
                >
                  <IconFilter size={15} className="text-wbk-gold" />
                  <span className="hidden sm:inline">
                    {t("common.filters", "Filters")}
                  </span>
                </div>
              </SwiperSlide>

              {/* Collection Filter (MORPHY vs Traditional) for Beds */}
              {currentCategory === "beds" && (
                <SwiperSlide className="!w-auto !h-full flex items-center !overflow-visible">
                  <div
                    className="relative flex items-center !overflow-visible"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setActiveDropdown(
                          activeDropdown === "collection" ? null : "collection",
                        )
                      }
                      className="flex items-center justify-between gap-2.5 sm:gap-3 px-4 sm:px-5 h-9 border text-xs font-poppins transition-all rounded-full cursor-pointer whitespace-nowrap select-none border-wbk-black bg-[#FBF9F8] font-semibold text-wbk-black shadow-2xs"
                    >
                      <span>
                        {t("categories.collection", "Collection")}:{" "}
                        <strong className="font-semibold">
                          {selectedCollection === "traditional"
                            ? t("nav.traditionalBeds", "Clearance")
                            : selectedCollection === "jonas"
                              ? "Jonas Collection"
                              : selectedCollection === "all" && hasJonasInLocale
                                ? t("categories.all", "All")
                                : "MORPHY™"}
                        </strong>
                      </span>
                      <IconChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${
                          activeDropdown === "collection"
                            ? "rotate-180 text-wbk-gold"
                            : "text-wbk-brown"
                        }`}
                      />
                    </button>

                    {activeDropdown === "collection" && (
                      <div className="absolute top-full left-0 mt-1.5 z-50 bg-wbk-white border border-wbk-lightgrey/80 shadow-2xl p-2 min-w-[180px] rounded-none">
                        {hasJonasInLocale && (
                          <button
                            type="button"
                            onClick={() => handleSelectCollection("all")}
                            className={`w-full text-left px-4 py-2 text-xs font-poppins rounded-none transition-colors whitespace-nowrap cursor-pointer ${
                              selectedCollection === "all"
                                ? "bg-[#F4F2F0] font-semibold text-wbk-black"
                                : "text-wbk-black hover:bg-[#FBF9F8] hover:text-wbk-green"
                            }`}
                          >
                            All Wall Beds
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleSelectCollection("morphy")}
                          className={`w-full text-left px-4 py-2 text-xs font-poppins rounded-none transition-colors whitespace-nowrap cursor-pointer ${
                            selectedCollection === "morphy"
                              ? "bg-[#F4F2F0] font-semibold text-wbk-black"
                              : "text-wbk-black hover:bg-[#FBF9F8] hover:text-wbk-green"
                          }`}
                        >
                          MORPHY™
                        </button>
                        {hasJonasInLocale && (
                          <button
                            type="button"
                            onClick={() => handleSelectCollection("jonas")}
                            className={`w-full text-left px-4 py-2 text-xs font-poppins rounded-none transition-colors whitespace-nowrap cursor-pointer ${
                              selectedCollection === "jonas"
                                ? "bg-[#F4F2F0] font-semibold text-wbk-black"
                                : "text-wbk-black hover:bg-[#FBF9F8] hover:text-wbk-green"
                            }`}
                          >
                            Jonas Collection
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleSelectCollection("traditional")}
                          className={`w-full text-left px-4 py-2 text-xs font-poppins rounded-none transition-colors whitespace-nowrap cursor-pointer ${
                            selectedCollection === "traditional"
                              ? "bg-[#F4F2F0] font-semibold text-wbk-black"
                              : "text-wbk-black hover:bg-[#FBF9F8] hover:text-wbk-green"
                          }`}
                        >
                          {t("nav.traditionalBeds", "Clearance")}
                        </button>
                      </div>
                    )}
                  </div>
                </SwiperSlide>
              )}

              {/* Type / Model Filter */}
              {distinctTypes.length > 2 && (
                <SwiperSlide className="!w-auto !h-full flex items-center !overflow-visible">
                  <div
                    className="relative flex items-center !overflow-visible"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setActiveDropdown(
                          activeDropdown === "type" ? null : "type",
                        )
                      }
                      className={`flex items-center justify-between gap-2.5 sm:gap-3 px-4 sm:px-5 h-9 border text-xs font-poppins transition-all rounded-full cursor-pointer whitespace-nowrap select-none ${
                        selectedType !== "All"
                          ? "border-wbk-black bg-[#FBF9F8] font-semibold text-wbk-black shadow-2xs"
                          : "border-wbk-lightgrey bg-white text-wbk-black hover:border-wbk-black shadow-2xs"
                      }`}
                    >
                      <span>
                        {t("common.style", "Type")}:{" "}
                        <strong className="font-semibold">
                          {formatTypeLabel(selectedType)}
                        </strong>
                      </span>
                      <IconChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${
                          activeDropdown === "type"
                            ? "rotate-180 text-wbk-gold"
                            : "text-wbk-brown"
                        }`}
                      />
                    </button>

                    {activeDropdown === "type" && (
                      <div className="absolute top-full left-0 mt-1.5 z-50 bg-wbk-white border border-wbk-lightgrey/80 shadow-2xl p-2 min-w-[170px] rounded-none">
                        {distinctTypes.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectType(opt)}
                            className={`w-full text-left px-4 py-2 text-xs font-poppins rounded-none transition-colors whitespace-nowrap cursor-pointer ${
                              selectedType === opt
                                ? "bg-[#F4F2F0] font-semibold text-wbk-black"
                                : "text-wbk-black hover:bg-[#FBF9F8] hover:text-wbk-green"
                            }`}
                          >
                            {formatTypeLabel(opt)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </SwiperSlide>
              )}

              {/* Orientation Filter */}
              {distinctOrientations.length > 2 && (
                <SwiperSlide className="!w-auto !h-full flex items-center !overflow-visible">
                  <div
                    className="relative flex items-center !overflow-visible"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setActiveDropdown(
                          activeDropdown === "orientation"
                            ? null
                            : "orientation",
                        )
                      }
                      className={`flex items-center justify-between gap-2.5 sm:gap-3 px-4 sm:px-5 h-9 border text-xs font-poppins transition-all rounded-full cursor-pointer whitespace-nowrap select-none ${
                        selectedOrientation !== "All"
                          ? "border-wbk-black bg-[#FBF9F8] font-semibold text-wbk-black shadow-2xs"
                          : "border-wbk-lightgrey bg-white text-wbk-black hover:border-wbk-black shadow-2xs"
                      }`}
                    >
                      <span>
                        {t("product.orientation", "Orientation")}:{" "}
                        <strong className="font-semibold">
                          {formatOrientationLabel(selectedOrientation)}
                        </strong>
                      </span>
                      <IconChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${
                          activeDropdown === "orientation"
                            ? "rotate-180 text-wbk-gold"
                            : "text-wbk-brown"
                        }`}
                      />
                    </button>

                    {activeDropdown === "orientation" && (
                      <div className="absolute top-full left-0 mt-1.5 z-50 bg-wbk-white border border-wbk-lightgrey/80 shadow-2xl p-2 min-w-[170px] rounded-none">
                        {distinctOrientations.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectOrientation(opt)}
                            className={`w-full text-left px-4 py-2 text-xs font-poppins rounded-none transition-colors whitespace-nowrap cursor-pointer ${
                              selectedOrientation === opt
                                ? "bg-[#F4F2F0] font-semibold text-wbk-black"
                                : "text-wbk-black hover:bg-[#FBF9F8] hover:text-wbk-green"
                            }`}
                          >
                            {formatOrientationLabel(opt)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </SwiperSlide>
              )}

              {/* Price Filter */}
              <SwiperSlide className="!w-auto !h-full flex items-center !overflow-visible">
                <div
                  className="relative flex items-center !overflow-visible"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActiveDropdown(
                        activeDropdown === "price" ? null : "price",
                      )
                    }
                    className={`flex items-center justify-between gap-2.5 sm:gap-3 px-4 sm:px-5 h-9 border text-xs font-poppins transition-all rounded-full cursor-pointer whitespace-nowrap select-none ${
                      selectedPrice !== "All"
                        ? "border-wbk-black bg-[#FBF9F8] font-semibold text-wbk-black shadow-2xs"
                        : "border-wbk-lightgrey bg-white text-wbk-black hover:border-wbk-black shadow-2xs"
                    }`}
                  >
                    <span>
                      {t("categories.filterPrice", "Price")}:{" "}
                      <strong className="font-semibold">
                        {formatPriceOption(selectedPrice)}
                      </strong>
                    </span>
                    <IconChevronDown
                      size={14}
                      className={`transition-transform duration-200 ${
                        activeDropdown === "price"
                          ? "rotate-180 text-wbk-gold"
                          : "text-wbk-brown"
                      }`}
                    />
                  </button>

                  {activeDropdown === "price" && (
                    <div className="absolute top-full right-0 sm:left-0 mt-1.5 z-50 bg-wbk-white border border-wbk-lightgrey/80 shadow-2xl p-2 min-w-[170px] rounded-none">
                      {priceOptions.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleSelectPrice(opt)}
                          className={`w-full text-left px-4 py-2 text-xs font-poppins rounded-none transition-colors whitespace-nowrap cursor-pointer ${
                            selectedPrice === opt
                              ? "bg-[#F4F2F0] font-semibold text-wbk-black"
                              : "text-wbk-black hover:bg-[#FBF9F8] hover:text-wbk-green"
                          }`}
                        >
                          {formatPriceOption(opt)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </SwiperSlide>

              {/* Tag Filter */}
              {availableTags.length > 0 && (
                <SwiperSlide className="!w-auto !h-full flex items-center !overflow-visible">
                  <div
                    className="relative flex items-center !overflow-visible"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setActiveDropdown(
                          activeDropdown === "tag" ? null : "tag",
                        )
                      }
                      className={`flex items-center justify-between gap-2.5 sm:gap-3 px-4 sm:px-5 h-9 border text-xs font-poppins transition-all rounded-full cursor-pointer whitespace-nowrap select-none ${
                        selectedTag !== "All"
                          ? "border-wbk-black bg-[#FBF9F8] font-semibold text-wbk-black shadow-2xs"
                          : "border-wbk-lightgrey bg-white text-wbk-black hover:border-wbk-black shadow-2xs"
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <TagIcon
                          tagIdOrSlug={
                            selectedTag !== "All" ? selectedTag : "tag"
                          }
                          size={13}
                          className={
                            selectedTag !== "All"
                              ? "text-wbk-black"
                              : "text-wbk-brown"
                          }
                        />
                        <span>
                          {t("common.tags", "Tag")}:{" "}
                          <strong className="font-semibold">
                            {selectedTag === "All"
                              ? t("categories.all", "All")
                              : getLocalizedTagName(selectedTag, locale)}
                          </strong>
                        </span>
                      </span>
                      <IconChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${
                          activeDropdown === "tag"
                            ? "rotate-180 text-wbk-gold"
                            : "text-wbk-brown"
                        }`}
                      />
                    </button>

                    {activeDropdown === "tag" && (
                      <div className="absolute top-full right-0 sm:left-0 mt-1.5 z-50 bg-wbk-white border border-wbk-lightgrey/80 shadow-2xl p-2 min-w-[200px] rounded-none">
                        <button
                          type="button"
                          onClick={() => handleSelectTag("All")}
                          className={`w-full text-left px-4 py-2 text-xs font-poppins rounded-none transition-colors whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                            selectedTag === "All"
                              ? "bg-[#F4F2F0] font-semibold text-wbk-black"
                              : "text-wbk-black hover:bg-[#FBF9F8] hover:text-wbk-green"
                          }`}
                        >
                          <TagIcon
                            tagIdOrSlug="tag"
                            size={13}
                            className="text-wbk-brown shrink-0"
                          />
                          <span>{t("categories.all", "All Tags")}</span>
                        </button>
                        {availableTags.map((tag) => (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() => handleSelectTag(tag.id)}
                            className={`w-full text-left px-4 py-2 text-xs font-poppins rounded-none transition-colors whitespace-nowrap cursor-pointer flex items-center justify-between gap-3 ${
                              selectedTag === tag.id
                                ? "bg-[#F4F2F0] font-semibold text-wbk-black"
                                : "text-wbk-black hover:bg-[#FBF9F8] hover:text-wbk-green"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <TagIcon
                                tagIdOrSlug={tag.id}
                                size={13}
                                className="text-wbk-black/75 shrink-0"
                              />
                              <span>{getLocalizedTagName(tag.id, locale)}</span>
                            </span>
                            {selectedTag === tag.id && (
                              <span className="text-wbk-black font-bold text-xs">
                                ✓
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </SwiperSlide>
              )}

              {/* Reset Filters button */}
              {hasActiveFilters && (
                <SwiperSlide className="!w-auto !h-full flex items-center !overflow-visible">
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-4 h-9 border border-transparent text-xs font-poppins text-wbk-brown hover:text-wbk-black underline cursor-pointer whitespace-nowrap rounded-full hover:bg-[#F4F2F0] transition-colors select-none flex items-center justify-center"
                  >
                    {t("categories.resetFilters", "Reset filters")}
                  </button>
                </SwiperSlide>
              )}
            </Swiper>

            {/* Subtle right gradient to fade filter chips behind arrow - extends to screen edge */}
            {!isFilterEnd && (
              <div
                style={{
                  background:
                    "linear-gradient(to left, #FFFFFF 0%, #FFFFFF 35%, rgba(255, 255, 255, 0.85) 65%, rgba(255, 255, 255, 0) 100%)",
                }}
                className="absolute -right-4 sm:-right-6 lg:-right-8 top-0 bottom-0 w-24 sm:w-28 pointer-events-none z-20"
              />
            )}

            {/* Right scroll indicator green button */}
            <div
              className={`absolute right-0 sm:right-1 top-1/2 -translate-y-1/2 z-30 transition-all duration-200 ${
                isFilterEnd
                  ? "opacity-0 pointer-events-none scale-90"
                  : "opacity-100 scale-100"
              }`}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  filterSwiper?.slideNext();
                }}
                aria-label="Scroll filters right"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-wbk-green text-wbk-black shadow-md hover:bg-wbk-black hover:text-wbk-white transition-all duration-200 cursor-pointer"
              >
                <IconChevronRight size={15} stroke={2.5} />
              </button>
            </div>
          </div>

          {/* ── Low-Profile Black Active Filter Chips Bar (Sticky with Filter Bar) ── */}
          {hasActiveFilters && (
            <div className="w-full py-1.5 border-t border-wbk-lightgrey/50 flex items-center gap-1.5 flex-wrap">
              {selectedType !== "All" && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedType("All");
                    updateUrlParams(
                      selectedOrientation,
                      "All",
                      selectedPrice,
                      selectedTag,
                      selectedCollection,
                    );
                    scrollToProducts();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-wbk-black text-white text-[11px] font-poppins rounded-full hover:bg-neutral-800 transition-all cursor-pointer shadow-xs select-none"
                  title="Remove Type filter"
                >
                  <span className="font-medium text-white">{selectedType}</span>
                  <IconX
                    size={11}
                    className="text-white/80 hover:text-white ml-0.5"
                    stroke={2.5}
                  />
                </button>
              )}

              {selectedOrientation !== "All" && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrientation("All");
                    updateUrlParams(
                      "All",
                      selectedType,
                      selectedPrice,
                      selectedTag,
                      selectedCollection,
                    );
                    scrollToProducts();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-wbk-black text-white text-[11px] font-poppins rounded-full hover:bg-neutral-800 transition-all cursor-pointer shadow-xs select-none"
                  title="Remove Orientation filter"
                >
                  <span className="font-medium text-white">
                    {selectedOrientation}
                  </span>
                  <IconX
                    size={11}
                    className="text-white/80 hover:text-white ml-0.5"
                    stroke={2.5}
                  />
                </button>
              )}

              {selectedPrice !== "All" && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPrice("All");
                    updateUrlParams(
                      selectedOrientation,
                      selectedType,
                      "All",
                      selectedTag,
                      selectedCollection,
                    );
                    scrollToProducts();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-wbk-black text-white text-[11px] font-poppins rounded-full hover:bg-neutral-800 transition-all cursor-pointer shadow-xs select-none"
                  title="Remove Price filter"
                >
                  <span className="font-medium text-white">
                    {selectedPrice}
                  </span>
                  <IconX
                    size={11}
                    className="text-white/80 hover:text-white ml-0.5"
                    stroke={2.5}
                  />
                </button>
              )}

              {selectedTag !== "All" && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTag("All");
                    updateUrlParams(
                      selectedOrientation,
                      selectedType,
                      selectedPrice,
                      "All",
                      selectedCollection,
                    );
                    scrollToProducts();
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-wbk-black text-white text-[11px] font-poppins rounded-full hover:bg-neutral-800 transition-all cursor-pointer shadow-xs select-none"
                  title="Remove Tag filter"
                >
                  <TagIcon
                    tagIdOrSlug={selectedTag}
                    size={11}
                    className="text-white/80 shrink-0"
                  />
                  <span className="font-medium text-white">
                    {getLocalizedTagName(selectedTag, locale)}
                  </span>
                  <IconX
                    size={11}
                    className="text-white/80 hover:text-white ml-0.5"
                    stroke={2.5}
                  />
                </button>
              )}

              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[10px] font-poppins text-wbk-brown hover:text-wbk-black underline ml-1 cursor-pointer py-0.5"
              >
                {t("categories.clearAll", "Clear all")}
              </button>
            </div>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div
            ref={productGridRef}
            className="py-20 text-center space-y-4 bg-[#F4F2F0]/40 rounded-none border border-wbk-lightgrey/60"
          >
            <p className="font-new-york text-2xl text-wbk-black">
              {rawCategoryProducts.length === 0
                ? t(
                    "categories.notAvailableInRegion",
                    "This category is currently not available in your region",
                  )
                : t("categories.noProductsFound", "No products found")}
            </p>
            <p className="text-xs font-poppins text-wbk-brown">
              {rawCategoryProducts.length === 0
                ? t(
                    "categories.exploreOtherCategories",
                    "Please explore our other available categories.",
                  )
                : t(
                    "categories.adjustFilters",
                    "Try adjusting your filters to see more results.",
                  )}
            </p>
            {rawCategoryProducts.length > 0 ? (
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-6 py-2.5 bg-wbk-black text-white text-xs font-poppins font-medium rounded-full cursor-pointer hover:bg-wbk-green hover:text-wbk-black transition-colors"
              >
                {t("categories.clearAllFilters", "Clear all filters")}
              </button>
            ) : (
              <Link
                href={localizedHref("/products")}
                className="inline-block px-6 py-2.5 bg-wbk-black text-white text-xs font-poppins font-medium rounded-full cursor-pointer hover:bg-wbk-green hover:text-wbk-black transition-colors"
              >
                {t("home.allProducts", "All products")}
              </Link>
            )}
          </div>
        ) : (
          <div
            ref={productGridRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-24"
          >
            {filteredProducts.map((prod) => (
              <ProductCard key={prod.id || prod.slug} product={prod} />
            ))}
          </div>
        )}

        {/* Other Categories Section (4 columns in a row) */}
        {otherCategoriesToDisplay.length > 0 && (
          <div className="mt-24 border-t border-wbk-lightgrey/80 pt-16">
            <div className="mb-8">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-wbk-gold block mb-2">
                {t("categories.exploreMore", "More To Explore")}
              </span>
              <h2 className="font-new-york text-3xl sm:text-4xl text-wbk-black">
                {t("categories.otherCategories", "Other Categories")}
              </h2>
            </div>

            <CategoryTileGrid
              categories={otherCategoriesToDisplay}
              columns={4}
            />
          </div>
        )}
      </Container>
    </div>
  );
}
