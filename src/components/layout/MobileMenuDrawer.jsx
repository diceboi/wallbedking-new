"use client";

import { useState, useContext, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconChevronLeft,
  IconChevronRight,
  IconX,
  IconUser,
  IconTruck,
  IconShieldCheck,
  IconTools,
  IconWorld,
} from "@tabler/icons-react";
import { MenuContext } from "@/context/MenuContext";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { usePromotions } from "@/context/PromotionsContext";
import { useProductCatalog } from "@/context/ProductCatalogContext";
import { getProductPrice } from "@/lib/i18n";
import { FlagIcon } from "@/components/ui/FlagIcon";
import {
  MAIN_NAV_ITEMS,
  SUBMENU_DATA,
  isNavItemAvailableInLocale,
} from "@/data/navigation";

const LANGUAGES = [
  { code: "en", label: "UK", flag: "🇬🇧" },
  { code: "us", label: "US", flag: "🇺🇸" },
  { code: "de", label: "DE", flag: "🇩🇪" },
  { code: "fr", label: "FR", flag: "🇫🇷" },
  { code: "es", label: "ES", flag: "🇪🇸" },
  { code: "por", label: "POR", flag: "🇵🇹" },
  { code: "it", label: "IT", flag: "🇮🇹" },
];

export function MobileMenuDrawer() {
  const { isMobileOpen, closeMobileMenu, navItems } = useContext(MenuContext);
  const { locale, market, switchLocale, localizedHref, t, formatPrice } =
    useLocale();
  const { campaigns } = usePromotions();
  const { allFlagships } = useProductCatalog();
  const rawItems = navItems || MAIN_NAV_ITEMS;

  const getSubmenuItemPrice = (item) => {
    if (!item) return null;
    const cleanHref = item.href
      ? item.href.split("?")[0].replace(/\/+$/, "")
      : "";
    const slug = cleanHref.split("/").pop();
    const flagship = allFlagships?.find(
      (f) =>
        f.slug === slug ||
        (Array.isArray(f.aliases) && f.aliases.includes(slug)) ||
        f.link === item.href ||
        f.link?.split("?")[0].replace(/\/+$/, "") === cleanHref,
    );

    if (flagship) {
      if (flagship.is_coming_soon) {
        return t("product.comingSoonPriceLabel", "Coming in January");
      }
      const pricing = getProductPrice(flagship, locale, campaigns);
      if (pricing?.display) {
        return `${t("common.from", "from")} ${pricing.display}`;
      }
    }
    if (item.isComingSoon) {
      return t("product.comingSoonPriceLabel", "Coming in January");
    }

    if (item.price && item.price.includes("£")) {
      return `${t("common.from", "from")} ${formatPrice(Number(item.price.replace(/[^0-9]/g, "")))}`;
    }
    return item.price;
  };

  const items = useMemo(() => {
    return rawItems.filter((item) => isNavItemAvailableInLocale(item, locale));
  }, [rawItems, locale]);

  const showMoreLinks =
    !rawItems.some((it) => it.id === "more" || it.slug === "more") ||
    items.some((it) => it.id === "more" || it.slug === "more");
  const { user, openUserDrawer } = useAuth();

  // Navigation depth: 0 = Top menu, 1 = Category details
  const [level, setLevel] = useState(0);
  const [direction, setDirection] = useState(1);
  const [activeCategorySlug, setActiveCategorySlug] = useState(null);

  // Reset level when opened/closed
  useEffect(() => {
    if (isMobileOpen) {
      setLevel(0);
      setActiveCategorySlug(null);
    }
  }, [isMobileOpen]);

  const pageVariants = {
    enter: (dir) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0 }),
  };

  const pageTransition = { type: "tween", duration: 0.25, ease: "easeInOut" };

  const goToCategory = (slug) => {
    setDirection(1);
    setActiveCategorySlug(slug);
    setLevel(1);
  };

  const goBack = () => {
    setDirection(-1);
    setLevel(0);
  };

  const activeCategoryData = activeCategorySlug
    ? SUBMENU_DATA[activeCategorySlug] ||
      SUBMENU_DATA[
        items.find(
          (it) =>
            it.slug === activeCategorySlug || it.id === activeCategorySlug,
        )?.category_id
      ]
    : null;

  return (
    <AnimatePresence>
      {isMobileOpen && (
        <div className="fixed inset-0 z-[999] min-[1440px]:hidden flex">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeMobileMenu}
            className="fixed inset-0 bg-wbk-black/60 backdrop-blur-xs"
          />

          {/* Slide-in drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="relative ml-auto w-full max-w-[340px] sm:max-w-[380px] h-full bg-wbk-white border-l border-wbk-lightgrey flex flex-col z-10 font-poppins"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between h-14 px-4 border-b border-wbk-lightgrey bg-[#FBF9F8]">
              {level === 0 ? (
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-wbk-black">
                  {t("nav.menu", "Navigation Menu")}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={goBack}
                  className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-wbk-black hover:text-wbk-green p-1 transition-colors"
                >
                  <IconChevronLeft size={16} />
                  <span>{t("common.back", "Back")}</span>
                </button>
              )}

              <button
                type="button"
                onClick={closeMobileMenu}
                className="w-8 h-8 flex items-center justify-center border border-wbk-lightgrey bg-white text-wbk-black hover:bg-wbk-black hover:text-white transition-colors"
                aria-label="Close menu"
              >
                <IconX size={16} />
              </button>
            </div>

            {/* Quick Language Selector Bar */}
            <div className="px-4 py-2.5 bg-[#F4F2F0] border-b border-wbk-lightgrey flex flex-col gap-2">
              <span className="text-[10px] uppercase font-semibold tracking-wider text-wbk-brown flex items-center gap-1.5">
                <IconWorld size={13} className="text-wbk-gold" />
                {t("common.language", "Language")}
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {LANGUAGES.map((lang) => {
                  const isSelected = locale === lang.code;

                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        closeMobileMenu();
                        switchLocale(lang.code);
                      }}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-wbk-black text-wbk-white shadow-2xs"
                          : "bg-white text-wbk-black hover:bg-wbk-green hover:text-white border border-wbk-lightgrey"
                      }`}
                    >
                      <FlagIcon country={lang.code} size={14} />
                      <span>{lang.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="relative flex-1 overflow-y-auto">
              <AnimatePresence initial={false} custom={direction} mode="wait">
                {level === 0 ? (
                  /* ── Level 0: Main Navigation ── */
                  <motion.div
                    key="level-0"
                    custom={direction}
                    variants={pageVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={pageTransition}
                    className="flex flex-col divide-y divide-wbk-lightgrey/70"
                  >
                    {/* Catalog Categories */}
                    {items
                      .filter(
                        (item) => item.id !== "more" && item.slug !== "more",
                      )
                      .map((item) => {
                        const submenuKey =
                          item.slug || item.category_id || item.id;
                        const hasSub =
                          Boolean(item.hasSubmenu ?? item.has_submenu) &&
                          Boolean(SUBMENU_DATA[submenuKey]);
                        return (
                          <div
                            key={item.id}
                            className="flex items-stretch justify-between bg-wbk-white hover:bg-[#FBF9F8] transition-colors"
                          >
                            <Link
                              href={localizedHref(item.href)}
                              onClick={closeMobileMenu}
                              className="flex-1 py-3.5 px-4 text-xs font-medium uppercase tracking-[0.14em] text-wbk-black hover:text-wbk-green transition-colors flex items-center gap-2"
                            >
                              <span>{t(`nav.${item.id}`, item.title)}</span>
                              {item.badge && (
                                <span
                                  className={`px-1.5 py-0.5 text-[9px] font-bold rounded tracking-wider uppercase bg-wbk-gold/20 ${
                                    item.badge === "%"
                                      ? "text-red-600 font-extrabold"
                                      : "text-wbk-black"
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </Link>

                            {hasSub && (
                              <button
                                type="button"
                                onClick={() => goToCategory(submenuKey)}
                                className="px-4 border-l border-wbk-lightgrey/60 text-wbk-brown hover:text-wbk-green hover:bg-[#F4F2F0] flex items-center justify-center transition-colors"
                                aria-label={`Open ${item.title} subcategories`}
                              >
                                <IconChevronRight size={16} />
                              </button>
                            )}
                          </div>
                        );
                      })}

                    {/* User Account Button (Styled exactly like category rows) */}
                    <div className="flex items-stretch justify-between bg-wbk-white hover:bg-[#FBF9F8] transition-colors border-t border-wbk-lightgrey/80">
                      <button
                        type="button"
                        onClick={() => {
                          closeMobileMenu();
                          openUserDrawer();
                        }}
                        className="flex-1 py-3.5 px-4 text-xs font-medium uppercase tracking-[0.14em] text-wbk-black hover:text-wbk-green transition-colors flex items-center justify-between cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <IconUser size={16} className="text-wbk-gold" />
                          <span>
                            {user
                              ? user.user_metadata?.full_name ||
                                user.email ||
                                t("header.account", "My Account")
                              : t("header.account", "My Account")}
                          </span>
                        </div>
                        <IconChevronRight
                          size={16}
                          className="text-wbk-brown"
                        />
                      </button>
                    </div>

                    {/* Secondary Information & Support Links (From Desktop Black Menu, category button style) */}
                    {showMoreLinks && (
                      <div className="flex flex-col divide-y divide-wbk-lightgrey/60 bg-[#FAF9F7] border-t-2 border-wbk-lightgrey/80">
                        {[
                          {
                            id: "delivery",
                            href: "/support/delivery",
                            label: t("topbar.delivery", "Delivery & Shipping"),
                          },
                          {
                            id: "faq",
                            href: "/support/faq",
                            label: t("topbar.faq", "FAQ"),
                          },
                          {
                            id: "trade",
                            href: "/trade",
                            label: t("topbar.tradeFull", "Trade Customers"),
                          },
                          {
                            id: "influencers",
                            href: "/creators",
                            label: t("topbar.influencers", "For Influencers"),
                          },
                          {
                            id: "caseStudies",
                            href: "/case-studies",
                            label: t("topbar.caseStudies", "Case Studies"),
                          },
                          {
                            id: "reviews",
                            href: "/reviews",
                            label: t("topbar.reviews", "Reviews"),
                          },
                          {
                            id: "about",
                            href: "/about",
                            label: t("topbar.about", "About Us"),
                          },
                          {
                            id: "contact",
                            href: "/contact",
                            label: t("topbar.contact", "Contact"),
                          },
                        ].map((link) => (
                          <Link
                            key={link.id}
                            href={localizedHref(link.href)}
                            onClick={closeMobileMenu}
                            className="flex items-center justify-between py-3.5 px-4 text-xs font-medium uppercase tracking-[0.13em] text-wbk-brown hover:text-wbk-black hover:bg-[#F0EDE8] transition-colors"
                          >
                            <span>{link.label}</span>
                            <IconChevronRight
                              size={14}
                              className="text-wbk-brown/60"
                            />
                          </Link>
                        ))}
                      </div>
                    )}

                    {/* Brand Trust Assurances */}
                    <div className="p-4 bg-[#F4F2F0] border-t border-wbk-lightgrey/70 space-y-2.5 text-[11px] text-wbk-brown">
                      <Link
                        href={localizedHref("/support/delivery")}
                        onClick={closeMobileMenu}
                        className="flex items-center gap-2 hover:text-wbk-black transition-colors"
                      >
                        <IconTruck
                          size={15}
                          className="text-wbk-gold shrink-0"
                          strokeWidth={1.5}
                        />
                        <span className="text-wbk-black/80 font-medium">
                          {t(
                            "topbar.freeDelivery",
                            "Free UK Mainland Delivery",
                          )}
                        </span>
                      </Link>
                      <div className="flex items-center gap-2">
                        <IconShieldCheck
                          size={15}
                          className="text-wbk-gold shrink-0"
                          strokeWidth={1.5}
                        />
                        <span className="text-wbk-black/80 font-medium">
                          {t("topbar.warranty", "Lifetime Mechanism Warranty")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <IconTools
                          size={15}
                          className="text-wbk-gold shrink-0"
                          strokeWidth={1.5}
                        />
                        <span className="text-wbk-black/80 font-medium">
                          {t(
                            "topbar.precision",
                            "Precision Engineered Mechanisms",
                          )}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  /* ── Level 1: Subcategories & Products ── */
                  <motion.div
                    key="level-1"
                    custom={direction}
                    variants={pageVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={pageTransition}
                    className="flex flex-col divide-y divide-wbk-lightgrey/70"
                  >
                    {/* Category Title & View All (for categories without sections) */}
                    {!activeCategoryData?.sections &&
                      activeCategoryData?.parent && (
                        <Link
                          href={localizedHref(activeCategoryData.parent.href)}
                          onClick={closeMobileMenu}
                          className="flex items-center gap-3 p-3 bg-[#F4F2F0] hover:bg-[#E4E0DE] transition-colors"
                        >
                          <div className="w-12 h-12 shrink-0 bg-white border border-wbk-lightgrey/60 p-1 flex items-center justify-center">
                            <Image
                              src={activeCategoryData.parent.image}
                              alt={
                                activeCategoryData.parent.titleKey
                                  ? t(
                                      activeCategoryData.parent.titleKey,
                                      activeCategoryData.parent.title,
                                    )
                                  : activeCategoryData.parent.title
                              }
                              width={42}
                              height={42}
                              className="object-contain"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] uppercase font-semibold tracking-wider text-wbk-gold block">
                              {t("common.allModels", "All Models")}
                            </span>
                            <span className="text-xs font-semibold text-wbk-black truncate block">
                              {activeCategoryData.parent.titleKey
                                ? t(
                                    activeCategoryData.parent.titleKey,
                                    activeCategoryData.parent.title,
                                  )
                                : activeCategoryData.parent.title}
                            </span>
                          </div>
                          <IconChevronRight
                            size={16}
                            className="text-wbk-brown"
                          />
                        </Link>
                      )}

                    {/* Subcategories list or sections */}
                    {activeCategoryData?.sections ? (
                      <div className="flex flex-col divide-y divide-wbk-lightgrey/70">
                        {activeCategoryData.sections.map((section) => (
                          <div
                            key={section.id || section.title}
                            className="flex flex-col"
                          >
                            <div className="px-3.5 py-2 bg-[#F4F2F0] flex items-center justify-between border-b border-wbk-lightgrey/50">
                              <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-wbk-black">
                                {section.title}
                              </span>
                              {section.badge && (
                                <span className="px-1.5 py-0.5 rounded bg-wbk-gold/15 text-wbk-black text-[9px] font-semibold uppercase">
                                  {section.badge}
                                </span>
                              )}
                            </div>

                            {/* Section parent overview link */}
                            {section.parent && (
                              <Link
                                href={localizedHref(section.parent.href)}
                                onClick={closeMobileMenu}
                                className="flex items-center gap-3 p-3 bg-[#FAF8F6] border-b border-wbk-lightgrey/50 hover:bg-[#F4F2F0] transition-colors group"
                              >
                                <div className="w-11 h-11 shrink-0 bg-white border border-wbk-lightgrey/60 p-1 flex items-center justify-center">
                                  <Image
                                    src={section.parent.image}
                                    alt={
                                      section.parent.titleKey
                                        ? t(
                                            section.parent.titleKey,
                                            section.parent.title,
                                          )
                                        : section.parent.title
                                    }
                                    width={38}
                                    height={38}
                                    className="object-contain"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <span className="text-[9px] uppercase font-semibold tracking-wider text-wbk-gold block">
                                    {t(
                                      "nav.categoryOverview",
                                      "Category Overview",
                                    )}
                                  </span>
                                  <span className="text-xs font-semibold text-wbk-black group-hover:text-wbk-green transition-colors truncate block">
                                    {section.parent.titleKey
                                      ? t(
                                          section.parent.titleKey,
                                          section.parent.title,
                                        )
                                      : section.parent.title}
                                  </span>
                                </div>
                                <IconChevronRight
                                  size={14}
                                  className="text-wbk-brown group-hover:text-wbk-green"
                                />
                              </Link>
                            )}

                            <div className="divide-y divide-wbk-lightgrey/50">
                              {section.items?.map((item, idx) => {
                                const itemTitle = item.titleKey
                                  ? t(item.titleKey, item.title)
                                  : item.title;
                                const formattedPrice =
                                  getSubmenuItemPrice(item);

                                return (
                                  <Link
                                    key={idx}
                                    href={localizedHref(item.href)}
                                    onClick={closeMobileMenu}
                                    className="flex items-center gap-3 p-3 bg-wbk-white hover:bg-[#FBF9F8] transition-colors group"
                                  >
                                    <div className="w-12 h-12 shrink-0 bg-[#F4F2F0] border border-wbk-lightgrey/50 p-1 flex items-center justify-center">
                                      <Image
                                        src={item.image}
                                        alt={itemTitle}
                                        width={42}
                                        height={42}
                                        className="object-contain group-hover:scale-105 transition-transform duration-200"
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="text-xs font-medium text-wbk-black group-hover:text-wbk-green transition-colors leading-snug">
                                        {itemTitle}
                                      </div>
                                      {formattedPrice && (
                                        <div className="text-[11px] font-semibold text-wbk-black mt-0.5 font-poppins">
                                          {formattedPrice}
                                        </div>
                                      )}
                                    </div>
                                    <IconChevronRight
                                      size={14}
                                      className="text-wbk-brown group-hover:text-wbk-green group-hover:translate-x-0.5 transition-all"
                                    />
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      activeCategoryData?.items?.map((item, idx) => {
                        const itemTitle = item.titleKey
                          ? t(item.titleKey, item.title)
                          : item.title;
                        const formattedPrice = getSubmenuItemPrice(item);

                        return (
                          <Link
                            key={idx}
                            href={localizedHref(item.href)}
                            onClick={closeMobileMenu}
                            className="flex items-center gap-3 p-3 bg-wbk-white hover:bg-[#FBF9F8] transition-colors group"
                          >
                            <div className="w-12 h-12 shrink-0 bg-[#F4F2F0] border border-wbk-lightgrey/50 p-1 flex items-center justify-center">
                              <Image
                                src={item.image}
                                alt={itemTitle}
                                width={42}
                                height={42}
                                className="object-contain group-hover:scale-105 transition-transform duration-200"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-medium text-wbk-black group-hover:text-wbk-green transition-colors leading-snug">
                                {itemTitle}
                              </div>
                              {formattedPrice && (
                                <div className="text-[11px] font-semibold text-wbk-black mt-0.5 font-poppins">
                                  {formattedPrice}
                                </div>
                              )}
                            </div>
                            <IconChevronRight
                              size={14}
                              className="text-wbk-brown group-hover:text-wbk-green group-hover:translate-x-0.5 transition-all"
                            />
                          </Link>
                        );
                      })
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
