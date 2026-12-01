"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

import { Container } from "@/components/ui/Container";
import { useLocale } from "@/context/LocaleContext";
import { useProductCatalog } from "@/context/ProductCatalogContext";
import { usePromotions } from "@/context/PromotionsContext";
import { getProductPrice } from "@/lib/i18n";
import { ProtectedContact } from "@/components/ui/ProtectedContact";
import {
  FormSecurityFields,
  useFormSecurity,
} from "@/components/ui/FormSecurityFields";
import {
  IconShieldCheck,
  IconArrowRight,
  IconCheck,
  IconMail,
  IconPhoneCall,
  IconClock,
  IconFileText,
  IconTool,
  IconHammer,
  IconBuildingStore,
  IconCompass,
  IconSparkles,
  IconTruck,
  IconPackage,
  IconBuildingFactory2,
  IconUsers,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconLogin,
  IconHome,
  IconBriefcase,
  IconAward,
} from "@tabler/icons-react";

import {
  SECTORS_EN,
  SECTORS_FR,
  SECTORS_ES,
} from "@/data/trade-content";
import {
  CASE_STUDIES_EN,
  CASE_STUDIES_FR,
  CASE_STUDIES_ES,
} from "@/data/case-studies-content";
import {
  PARTNER_ROLES,
  PRODUCT_RANGE_MEDIA,
  PROFESSION_FEATURE_IMAGES,
  BENEFIT_CARD_IMAGES,
  INFLUENCER_BENEFIT_IMAGES,
  SHOWCASE_GALLERY_IMAGES,
  USP_CARD_IMAGES,
  LOGISTICS_CARD_IMAGES,
  MARKET_CARD_IMAGES,
  getProDictionary,
} from "@/data/trade-hub-content";

const ROLE_ICONS = {
  tool: IconTool,
  hammer: IconHammer,
  store: IconBuildingStore,
  compass: IconCompass,
  sparkles: IconSparkles,
};

const INFLUENCER_INTEREST_OPTIONS = [
  "Gifted Wall Bed Collaboration",
  "Paid Content Collaboration",
  "Affiliate / Commission Partnership",
  "Open to Discuss",
];

function formatOrientationShort(locale) {
  const norm = String(locale || "en").toLowerCase();
  if (norm === "de") return "Vertikal & Horizontal";
  if (norm === "fr") return "Vertical et horizontal";
  if (norm === "es") return "Vertical y horizontal";
  if (norm === "it") return "Verticale e orizzontale";
  if (norm === "por" || norm === "pt") return "Vertical e horizontal";
  return "Vertical & Horizontal";
}

export default function TradeHubPage() {
  const { t, localizedHref, locale } = useLocale();
  const { allFlagships } = useProductCatalog();
  const { campaigns } = usePromotions();
  const dict = useMemo(() => getProDictionary(locale), [locale]);

  // Active profession ("fitter_installer" | "furniture_maker" | "retailer" | "interior_designer" | "influencer")
  const [profession, setProfession] = useState("fitter_installer");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeWhoTab, setActiveWhoTab] = useState(0); // 0=joiners, 1=retailers, 2=designers
  const dropdownRef = useRef(null);

  // Floating white sub-nav: visible by default on load & near top, hides on scroll down, reveals on scroll up
  const [showSubNav, setShowSubNav] = useState(true);
  const lastScrollYRef = useRef(0);
  const upDeltaRef = useRef(0);
  const downDeltaRef = useRef(0);

  // Swiper container-aligned offset & navigation refs (exact homepage ProductSlider pattern)
  const [sliderOffset, setSliderOffset] = useState(32);
  const casePrevRef = useRef(null);
  const caseNextRef = useRef(null);
  const sectorPrevRef = useRef(null);
  const sectorNextRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width >= 1548) {
        setSliderOffset((width - 1548) / 2 + 32);
      } else if (width >= 1280) {
        setSliderOffset(32);
      } else if (width >= 1024) {
        setSliderOffset(24);
      } else {
        setSliderOffset(16);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Scroll direction detection for light floating sub-nav
  useEffect(() => {
    lastScrollYRef.current = window.scrollY || 0;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = Math.max(0, window.scrollY || 0);
        const diff = y - lastScrollYRef.current;

        if (y <= 40) {
          setShowSubNav(true);
          upDeltaRef.current = 0;
          downDeltaRef.current = 0;
        } else if (diff > 2 && y > 80) {
          // Scrolling down -> hide cleanly
          upDeltaRef.current = 0;
          downDeltaRef.current += diff;
          if (downDeltaRef.current >= 24) {
            setShowSubNav(false);
          }
        } else if (diff < -2) {
          // Scrolling up -> reveal cleanly
          downDeltaRef.current = 0;
          upDeltaRef.current += Math.abs(diff);
          if (upDeltaRef.current >= 24) {
            setShowSubNav(true);
          }
        }

        lastScrollYRef.current = y;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close custom profession dropdown on outside click or Escape
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [dropdownOpen]);

  const profDict = dict[profession] || {};
  const isInfluencer = profession === "influencer";
  const activeRoleObj =
    PARTNER_ROLES.find((r) => r.id === profession) || PARTNER_ROLES[0];
  const ActiveRoleIcon = ROLE_ICONS[activeRoleObj.iconName] || IconBriefcase;
  const activeRoleLabel = dict.profession_labels?.[profession] || profession;

  // Verbatim section resolution matching wallbedking-pro.com
  const hero = {
    ...dict.hero,
    ...(profDict.hero || {}),
  };
  const opportunity = profDict.opportunity || dict.opportunity;
  const benefits = profDict.benefits || dict.benefits;
  const market = profDict.market || dict.market;
  const who = profDict.who || dict.who;
  const applyDict = isInfluencer
    ? { ...dict.apply, ...(profDict.apply || {}) }
    : {
        ...dict.apply,
        ...(profDict.apply || {}),
        types: profDict.apply?.types || dict.apply.types,
      };

  const SECTORS =
    locale === "fr"
      ? SECTORS_FR
      : locale === "es"
      ? SECTORS_ES
      : SECTORS_EN;

  const CASE_STUDIES =
    locale === "fr"
      ? CASE_STUDIES_FR
      : locale === "es"
      ? CASE_STUDIES_ES
      : CASE_STUDIES_EN;

  // Match live catalog products for ProductCard-style range cards (gives live prices & hover images)
  const rangeProducts = useMemo(() => {
    return ["classic", "studio", "integrated"]
      .map((key) => {
        const range = dict.ranges?.[key];
        const media = PRODUCT_RANGE_MEDIA[key];
        if (!range || !media) return null;
        const catalogMatch = (allFlagships || []).find(
          (f) => f.slug === media.slug || f.slug?.includes(media.slug)
        );
        const pricing = catalogMatch
          ? getProductPrice(catalogMatch, locale, campaigns)
          : null;
        return {
          key,
          range,
          media,
          catalogMatch,
          pricing,
          image: catalogMatch?.image || media.image,
          hoverImage:
            catalogMatch?.hoverImage ||
            catalogMatch?.hover_image ||
            media.hoverImage,
        };
      })
      .filter(Boolean);
  }, [dict.ranges, allFlagships, locale, campaigns]);

  // Application form state
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    selectedTypeLabel: "",
    location: "",
    sector: "",
    message: "",
    socialLinks: "",
    contentInfo: "",
    fitReason: "",
    roomTransformation: "",
    interest: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // "success" | "error" | null
  const [errorDetail, setErrorDetail] = useState("");
  const security = useFormSecurity();

  const handleSelectProfession = (roleId) => {
    setProfession(roleId);
    setDropdownOpen(false);
    setFormData((prev) => ({ ...prev, selectedTypeLabel: "" }));
    if (roleId === "retailer") setActiveWhoTab(1);
    else if (roleId === "interior_designer") setActiveWhoTab(2);
    else setActiveWhoTab(0);
  };

  const handleJumpToApply = (roleId, sectorName = "") => {
    if (roleId) {
      setProfession(roleId);
      setFormData((prev) => ({
        ...prev,
        selectedTypeLabel: "",
        sector: sectorName || prev.sector,
      }));
    } else if (sectorName) {
      setFormData((prev) => ({ ...prev, sector: sectorName }));
    }
    const el = document.getElementById("apply");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorDetail("");

    if (!security.isTurnstileReady) {
      setSubmitStatus("error");
      setErrorDetail(
        t("security.completeCaptcha", "Please complete the security check below.")
      );
      return;
    }

    setSubmitting(true);
    setSubmitStatus(null);

    try {
      const res = await fetch("/api/trade/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          company: isInfluencer
            ? formData.company || "Influencer Application"
            : formData.company,
          email: formData.email,
          phone: formData.phone,
          partnerType: profession,
          location: formData.location,
          sector: formData.sector || formData.selectedTypeLabel,
          units: isInfluencer ? formData.interest : formData.selectedTypeLabel,
          message: formData.message,
          socialLinks: formData.socialLinks,
          contentInfo: formData.contentInfo,
          fitReason: formData.fitReason,
          roomTransformation: formData.roomTransformation,
          locale: locale || "en",
          ...security.getSecurityPayload(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data?.success) {
        setSubmitStatus("success");
        if (typeof window !== "undefined" && typeof window.fbq === "function") {
          try {
            window.fbq("track", "Lead", {
              content_name: `Trade Application - ${profession}`,
            });
          } catch {
            // ignore
          }
        }
        setFormData({
          name: "",
          company: "",
          email: "",
          phone: "",
          selectedTypeLabel: "",
          location: "",
          sector: "",
          message: "",
          socialLinks: "",
          contentInfo: "",
          fitReason: "",
          roomTransformation: "",
          interest: "",
        });
        security.resetSecurity();
      } else {
        security.resetTurnstileOnly();
        setErrorDetail(data?.error || applyDict.errorGen || "");
        setSubmitStatus("error");
      }
    } catch (err) {
      console.error("Trade Hub submit error:", err);
      security.resetTurnstileOnly();
      setErrorDetail(applyDict.errorGen || "");
      setSubmitStatus("error");
    } finally {
      setSubmitting(false);
    }
  };

  const statsList = [
    dict.stats?.years,
    dict.stats?.sold,
    dict.stats?.sizes,
    dict.stats?.countries,
  ].filter(Boolean);

  const whoTabKeys = ["joiners", "retailers", "designers"];
  const whoCtas = [who.cta1, who.cta2, who.cta3];
  const whoRoleMap = ["furniture_maker", "retailer", "interior_designer"];
  const currentWhoKey = whoTabKeys[activeWhoTab] || "joiners";
  const currentWhoPanel = who[currentWhoKey] || who.joiners;

  return (
    <div className="bg-white min-h-screen pb-24 font-poppins text-wbk-black">
      {/* ── FLOATING LIGHT SUB-NAV (Visible on load & scroll-up; completely unmounted on scroll-down) ── */}
      <AnimatePresence initial={false}>
        {showSubNav && (
          <motion.div
            key="trade-floating-subnav"
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            style={{ top: "var(--header-height, 64px)" }}
            className="fixed left-0 right-0 z-30 bg-white/95 backdrop-blur-md text-wbk-black shadow-[0_8px_28px_-12px_rgba(9,10,10,0.12)]"
          >
            <Container
              size="xl"
              className="py-2.5 flex items-center justify-between gap-4 overflow-x-auto"
            >
              <div className="flex items-center gap-5 shrink-0 text-[11px] font-medium uppercase tracking-wider">
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F2EC] text-wbk-black font-semibold normal-case tracking-normal text-xs">
                  <ActiveRoleIcon size={14} className="text-wbk-gold" />
                  <span>{activeRoleLabel}</span>
                </span>
                <a
                  href="#opportunity"
                  className="text-wbk-brown hover:text-wbk-black transition-colors whitespace-nowrap"
                >
                  {dict.nav?.why}
                </a>
                {!isInfluencer && (
                  <>
                    <a
                      href="#profit"
                      className="text-wbk-brown hover:text-wbk-black transition-colors whitespace-nowrap"
                    >
                      {dict.nav?.profit}
                    </a>
                    <a
                      href="#products"
                      className="text-wbk-brown hover:text-wbk-black transition-colors whitespace-nowrap"
                    >
                      {dict.nav?.products}
                    </a>
                    <a
                      href="#how-it-works"
                      className="text-wbk-brown hover:text-wbk-black transition-colors whitespace-nowrap"
                    >
                      {dict.nav?.how}
                    </a>
                  </>
                )}
                <a
                  href="#case-studies"
                  className="text-wbk-brown hover:text-wbk-black transition-colors whitespace-nowrap hidden md:inline"
                >
                  {t("nav.caseStudies", "Case Studies")}
                </a>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={localizedHref("/wholesale")}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F5F2EC] hover:bg-wbk-lightgrey/70 text-wbk-black text-[10px] font-semibold uppercase tracking-wider transition-colors whitespace-nowrap"
                >
                  <IconLogin size={13} />
                  <span>Wholesale Portal</span>
                </Link>
                <a
                  href="#apply"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-wbk-black text-white hover:bg-wbk-gold hover:text-wbk-black text-[10px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
                >
                  <span>{dict.nav?.apply}</span>
                </a>
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── LIGHT CENTERED HERO + PROMINENT CUSTOM PROFESSION DROPDOWN ── */}
      <section className="relative bg-gradient-to-b from-[#F8F5F0] via-[#FAF8F5] to-white text-wbk-black pt-20 sm:pt-24 pb-16 sm:pb-24">
        <Container size="xl" className="relative z-10">
          {/* Centered Breadcrumb */}
          <nav className="flex items-center justify-center gap-1.5 text-[11px] text-wbk-brown mb-7">
            <Link
              href={localizedHref("/")}
              className="hover:text-wbk-black transition-colors"
            >
              {t("nav.home", "Home")}
            </Link>
            <span>/</span>
            <span className="text-wbk-black font-medium">
              {dict.nav?.sub || t("nav.trade", "Trade Partners")}
            </span>
          </nav>

          {/* Centerpiece Profession Selector Dropdown */}
          <div className="max-w-xl mx-auto mb-10 text-center" ref={dropdownRef}>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-gold mb-3">
              {dict.profession_popup?.title || "What is your profession?"}
            </span>

            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-expanded={dropdownOpen}
                aria-haspopup="listbox"
                className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 rounded-full bg-white shadow-[0_14px_40px_-12px_rgba(9,10,10,0.12)] hover:shadow-[0_18px_48px_-12px_rgba(210,170,124,0.38)] transition-all duration-200 cursor-pointer text-left group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-11 h-11 rounded-full bg-wbk-gold/20 text-wbk-black flex items-center justify-center shrink-0 group-hover:bg-wbk-gold transition-colors">
                    <ActiveRoleIcon size={20} strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-wbk-brown">
                      {dict.nav?.sub || "Partner Program"}
                    </span>
                    <span className="block font-poppins font-semibold text-base sm:text-lg text-wbk-black truncate">
                      {activeRoleLabel}
                    </span>
                  </div>
                </div>
                <span
                  className={`w-9 h-9 rounded-full bg-[#F6F3EE] text-wbk-black flex items-center justify-center shrink-0 transition-transform duration-200 ${
                    dropdownOpen ? "rotate-180 bg-wbk-black text-white" : ""
                  }`}
                >
                  <IconChevronDown size={18} />
                </span>
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    role="listbox"
                    className="absolute left-0 right-0 top-full mt-3 z-40 bg-white shadow-[0_24px_64px_-12px_rgba(9,10,10,0.18)] p-2.5 text-left space-y-1"
                  >
                    {PARTNER_ROLES.map((role) => {
                      const Icon = ROLE_ICONS[role.iconName] || IconBriefcase;
                      const active = profession === role.id;
                      const label = dict.profession_labels?.[role.id] || role.id;
                      return (
                        <button
                          key={role.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => handleSelectProfession(role.id)}
                          className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 transition-all cursor-pointer ${
                            active
                              ? "bg-[#F7F3EC] text-wbk-black font-semibold"
                              : "bg-transparent text-wbk-black/80 hover:bg-[#FAF8F5] hover:text-wbk-black"
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <span
                              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                active
                                  ? "bg-wbk-gold text-wbk-black"
                                  : "bg-[#F4F1EC] text-wbk-brown"
                              }`}
                            >
                              <Icon size={17} strokeWidth={1.8} />
                            </span>
                            <span className="font-poppins text-sm sm:text-[15px]">
                              {label}
                            </span>
                          </div>
                          {active && (
                            <span className="w-6 h-6 rounded-full bg-wbk-black text-white flex items-center justify-center shrink-0">
                              <IconCheck size={13} strokeWidth={2.5} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Centered Editorial Hero Copy */}
          <div className="max-w-3xl mx-auto text-center space-y-5">
            {hero.badge && (
              <span className="inline-block px-4 py-1.5 rounded-full bg-wbk-gold/18 text-wbk-black/85 text-[11px] font-semibold uppercase tracking-[0.18em]">
                {hero.badge}
              </span>
            )}

            <h1
              className="font-new-york text-4xl sm:text-5xl lg:text-[58px] text-wbk-black tracking-tight leading-[1.08] [&_span]:text-wbk-gold"
              dangerouslySetInnerHTML={{ __html: hero.h1 }}
            />

            {hero.sub && (
              <p
                className="text-sm sm:text-base text-wbk-brown leading-relaxed max-w-2xl mx-auto"
                dangerouslySetInnerHTML={{ __html: hero.sub }}
              />
            )}

            {hero.proof && (
              <p
                className="text-xs sm:text-sm text-wbk-black/80 font-medium [&_strong]:font-semibold [&_strong]:text-wbk-black"
                dangerouslySetInnerHTML={{ __html: hero.proof }}
              />
            )}

            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#apply"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-wbk-black text-white hover:bg-wbk-gold hover:text-wbk-black text-xs font-semibold uppercase tracking-wider transition-all shadow-sm cursor-pointer"
              >
                <span>{hero.btnApply || dict.hero.btnApply}</span>
                <IconArrowRight size={15} />
              </a>
              {!isInfluencer && hero.btnProfit && (
                <a
                  href="#profit"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#F2EFEA] text-wbk-black hover:bg-wbk-lightgrey/80 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <span>{hero.btnProfit}</span>
                </a>
              )}
              <Link
                href={localizedHref("/wholesale")}
                className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full text-wbk-brown hover:text-wbk-black text-xs font-medium underline underline-offset-4 transition-colors"
              >
                <IconLogin size={14} />
                <span>Wholesale Portal Login</span>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* ── CLEAN STATS STRIP (Borderless tonal cards) ── */}
      {!isInfluencer && statsList.length > 0 && (
        <section className="py-10 sm:py-12 bg-white">
          <Container size="xl">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {statsList.map((stat, idx) => (
                <div
                  key={idx}
                  className="bg-[#FAF8F5] p-6 sm:p-7 text-center"
                >
                  <p className="font-new-york text-3xl sm:text-4xl text-wbk-black tracking-tight">
                    {stat.num}
                  </p>
                  <p className="mt-2 font-poppins text-xs text-wbk-brown leading-snug">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ── THE OPPORTUNITY SECTION (#opportunity — CLEAN, UNIFIED, CONSISTENT) ── */}
      <section
        id="opportunity"
        className="py-16 sm:py-24 bg-[#FAF8F5] scroll-mt-24"
      >
        <Container size="xl" className="space-y-14">
          {/* Editorial Header + Narrative alongside Profession Feature Photo */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-gold block">
                {dict.nav?.why}
              </span>
              <h2 className="font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black leading-tight">
                {opportunity.title}
              </h2>

              <div className="space-y-4 text-sm sm:text-[15px] text-wbk-brown leading-relaxed font-poppins pt-1">
                {opportunity.p1 && <p>{opportunity.p1}</p>}
                {opportunity.p2 && <p>{opportunity.p2}</p>}
                {opportunity.p3 && <p>{opportunity.p3}</p>}
                {opportunity.p4 && !opportunity.list && <p>{opportunity.p4}</p>}
              </div>
            </div>

            <div className="lg:col-span-6">
              {(() => {
                const feat =
                  PROFESSION_FEATURE_IMAGES[profession] ||
                  PROFESSION_FEATURE_IMAGES.fitter_installer;
                return (
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFEAE1]">
                    <Image
                      src={feat.src}
                      alt={feat.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Optional Opportunity Checklist — Structured Editorial Split (sharp, borderless, balanced) */}
          {Array.isArray(opportunity.list) && opportunity.list.length > 0 && (
            opportunity.p4 || opportunity.p5 ? (
              <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12">
                {/* Left: Structured deliverable / criteria tiles */}
                <div className="lg:col-span-7 bg-white p-8 sm:p-10 space-y-5">
                  {opportunity.list_title && (
                    <h3 className="font-poppins text-xs font-bold uppercase tracking-[0.2em] text-wbk-gold">
                      {String(opportunity.list_title).replace(/:+\s*$/, "")}
                    </h3>
                  )}
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-poppins">
                    {opportunity.list.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-3 bg-[#FAF8F5] px-4 py-3.5 text-sm text-wbk-black"
                      >
                        <span className="w-6 h-6 rounded-full bg-wbk-gold/20 text-wbk-black flex items-center justify-center shrink-0">
                          <IconCheck size={13} strokeWidth={2.5} />
                        </span>
                        <span className="font-medium leading-snug first-letter:uppercase">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right: Warm editorial takeaway highlight */}
                <div className="lg:col-span-5 bg-[#EFEAE1] p-8 sm:p-10 flex flex-col justify-center space-y-4 font-poppins">
                  <span className="w-10 h-[2px] bg-wbk-gold block" />
                  {opportunity.p4 && (
                    <p className="text-base sm:text-lg font-semibold text-wbk-black leading-snug">
                      {opportunity.p4}
                    </p>
                  )}
                  {opportunity.p5 && (
                    <p className="text-xs sm:text-sm text-wbk-black/75 leading-relaxed">
                      {opportunity.p5}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto bg-white p-8 sm:p-10 space-y-5">
                {opportunity.list_title && (
                  <h3 className="font-poppins text-xs font-bold uppercase tracking-[0.2em] text-wbk-gold text-center">
                    {String(opportunity.list_title).replace(/:+\s*$/, "")}
                  </h3>
                )}
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 font-poppins">
                  {opportunity.list.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 bg-[#FAF8F5] px-5 py-4 text-sm text-wbk-black"
                    >
                      <span className="w-6 h-6 rounded-full bg-wbk-gold/20 text-wbk-black flex items-center justify-center shrink-0 mt-0.5">
                        <IconCheck size={13} strokeWidth={2.5} />
                      </span>
                      <span className="leading-relaxed first-letter:uppercase">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          )}

          {!opportunity.list && opportunity.p5 && (
            <p className="max-w-3xl mx-auto text-center text-sm sm:text-[15px] font-semibold text-wbk-black font-poppins">
              {opportunity.p5}
            </p>
          )}

          {/* Profession-specific: business_sense (fitter_installer & furniture_maker) */}
          {profDict.business_sense && (
            <div className="space-y-8">
              <div className="text-center max-w-2xl mx-auto">
                <h2 className="font-new-york text-2xl sm:text-3xl md:text-4xl text-wbk-black">
                  {profDict.business_sense.title}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {profDict.business_sense.items?.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-7 space-y-2.5"
                  >
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#FAF8F5] text-wbk-gold font-poppins text-xs font-bold">
                      0{idx + 1}
                    </span>
                    <h3 className="font-poppins font-semibold text-base text-wbk-black leading-snug pt-1">
                      {item.title}
                    </h3>
                    <p className="font-poppins text-xs sm:text-sm text-wbk-brown leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Profession-specific: framing (furniture_maker) — Light architectural 2-col card */}
          {profDict.framing && (
            <div className="bg-white p-8 sm:p-11 space-y-8">
              <h2 className="font-new-york text-2xl sm:text-3xl text-wbk-black text-center">
                {profDict.framing.title}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                <div className="bg-[#FAF8F5] p-6 sm:p-7 space-y-4">
                  <h3 className="font-poppins text-xs font-bold uppercase tracking-[0.16em] text-wbk-gold">
                    {profDict.framing.supply_title}
                  </h3>
                  <ul className="space-y-3 text-sm text-wbk-black font-poppins">
                    {profDict.framing.supply_items?.map((it, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <IconCheck
                          size={16}
                          className="text-wbk-green shrink-0 mt-0.5"
                        />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-[#FAF8F5] p-6 sm:p-7 space-y-4">
                  <h3 className="font-poppins text-xs font-bold uppercase tracking-[0.16em] text-wbk-gold">
                    {profDict.framing.deliver_title}
                  </h3>
                  <ul className="space-y-3 text-sm text-wbk-black font-poppins">
                    {profDict.framing.deliver_items?.map((it, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <IconCheck
                          size={16}
                          className="text-wbk-green shrink-0 mt-0.5"
                        />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              {profDict.framing.footer && (
                <p className="text-center text-sm font-medium text-wbk-black font-poppins">
                  {profDict.framing.footer}
                </p>
              )}
            </div>
          )}

          {/* Profession-specific: business_value + retail_options + extra (retailer) */}
          {profDict.business_value && (
            <div className="space-y-12">
              <div className="bg-white p-7 sm:p-10 space-y-6">
                <div className="text-center max-w-2xl mx-auto space-y-2">
                  <h2 className="font-new-york text-2xl sm:text-3xl text-wbk-black">
                    {profDict.business_value.title}
                  </h2>
                  <p className="text-sm text-wbk-brown font-poppins">
                    {profDict.business_value.sub}
                  </p>
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {profDict.business_value.items?.map((b, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 bg-[#FAF8F5] p-5 text-xs sm:text-sm text-wbk-black font-poppins"
                    >
                      <IconCheck
                        size={16}
                        className="text-wbk-green shrink-0 mt-0.5"
                      />
                      <span className="leading-relaxed">{b}</span>
                    </li>
                  ))}
                </ul>
                {profDict.business_value.modular && (
                  <p className="text-sm text-wbk-brown leading-relaxed bg-[#FAF8F5] p-5 text-center font-poppins">
                    {profDict.business_value.modular}
                  </p>
                )}
              </div>

              {profDict.retail_options && (
                <div className="space-y-6">
                  <div className="text-center max-w-2xl mx-auto space-y-2">
                    <h2 className="font-new-york text-2xl sm:text-3xl text-wbk-black">
                      {profDict.retail_options.title}
                    </h2>
                    <p className="text-sm text-wbk-brown font-poppins">
                      {profDict.retail_options.sub}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {profDict.retail_options.options?.map((opt, idx) => (
                      <div
                        key={idx}
                        className="bg-white p-7 flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-2">
                          <h3 className="font-poppins font-semibold text-base text-wbk-black">
                            {opt.title}
                          </h3>
                          <p className="font-poppins text-xs sm:text-sm text-wbk-brown leading-relaxed">
                            {opt.desc}
                          </p>
                        </div>
                        {opt.support && (
                          <p className="font-poppins text-xs text-wbk-black bg-[#FAF8F5] p-4 leading-relaxed">
                            {opt.support}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {profDict.extra && (
                <div className="bg-white p-8 sm:p-10 text-center space-y-4">
                  <h2 className="font-new-york text-2xl sm:text-3xl text-wbk-black">
                    {profDict.extra.title}
                  </h2>
                  <p className="text-sm text-wbk-brown max-w-2xl mx-auto font-poppins">
                    {profDict.extra.p1}
                  </p>
                  {profDict.extra.list_title && (
                    <p className="text-xs font-semibold uppercase tracking-wider text-wbk-gold pt-2 font-poppins">
                      {profDict.extra.list_title}
                    </p>
                  )}
                  <ul className="flex flex-wrap justify-center gap-2.5 pt-1">
                    {profDict.extra.list?.map((it, idx) => (
                      <li
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF8F5] text-xs font-medium text-wbk-black font-poppins"
                      >
                        <IconCheck size={14} className="text-wbk-green" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </Container>
      </section>

      {/* ── YOUR PROFIT SECTION (#profit — Borderless cards + refined accent summary) ── */}
      {!isInfluencer && dict.profit && (
        <section id="profit" className="py-16 sm:py-24 bg-white scroll-mt-24">
          <Container size="xl">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-gold">
                {dict.profit.tag}
              </span>
              <h2 className="mt-2 font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black">
                {dict.profit.title}
              </h2>
              <p className="mt-3 text-sm text-wbk-brown font-poppins">
                {dict.profit.sub}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {dict.profit.calcs?.map((calc, idx) => (
                <div
                  key={idx}
                  className="p-7 bg-[#FAF8F5] text-center space-y-2"
                >
                  <span className="text-[11px] uppercase tracking-widest font-semibold text-wbk-brown block font-poppins">
                    {calc.label}
                  </span>
                  <p className="font-new-york text-3xl sm:text-4xl text-wbk-black">
                    {calc.value}
                  </p>
                  <p
                    className="text-xs text-wbk-brown leading-relaxed font-poppins"
                    dangerouslySetInnerHTML={{ __html: calc.desc }}
                  />
                </div>
              ))}
            </div>

            <div className="bg-wbk-black text-white p-8 sm:p-12 text-center space-y-4">
              <span className="text-xs uppercase tracking-[0.2em] text-wbk-gold font-semibold block font-poppins">
                {dict.profit.gross_label}
              </span>
              <p className="font-new-york text-4xl sm:text-6xl text-white">
                {dict.profit.gross_value}
              </p>
              <p className="text-sm text-white/80 max-w-2xl mx-auto leading-relaxed font-poppins">
                {dict.profit.gross_sub}
              </p>
              <div className="pt-5 max-w-2xl mx-auto space-y-5">
                <p
                  className="text-xs sm:text-sm text-white/75 [&_strong]:text-white font-poppins"
                  dangerouslySetInnerHTML={{ __html: dict.profit.note }}
                />
                <a
                  href="#apply"
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-wbk-gold text-wbk-black hover:bg-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <span>{dict.profit.note_cta}</span>
                  <IconArrowRight size={15} />
                </a>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ── WHAT WE BRING TO THE PARTNERSHIP (Borderless + Poppins small titles) ── */}
      {benefits && (
        <section className="py-16 sm:py-24 bg-[#FAF8F5]">
          <Container size="xl">
            <div className="text-center max-w-2xl mx-auto mb-14">
              {benefits.tag && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-gold">
                  {benefits.tag}
                </span>
              )}
              <h2 className="mt-2 font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black">
                {benefits.title}
              </h2>
              {benefits.sub && (
                <p className="mt-3 text-sm text-wbk-brown font-poppins">
                  {benefits.sub}
                </p>
              )}
            </div>

            <div
              className={`grid grid-cols-1 md:grid-cols-2 ${
                benefits.items?.length === 4 ? "lg:grid-cols-2" : "lg:grid-cols-3"
              } gap-6`}
            >
              {benefits.items?.map((item, idx) => {
                const benefitImg = isInfluencer
                  ? INFLUENCER_BENEFIT_IMAGES[idx % INFLUENCER_BENEFIT_IMAGES.length]
                  : BENEFIT_CARD_IMAGES[idx % BENEFIT_CARD_IMAGES.length];
                return (
                  <div
                    key={idx}
                    className="group bg-white flex flex-col overflow-hidden hover:shadow-[0_12px_36px_-14px_rgba(9,10,10,0.08)] transition-shadow"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EFEAE1]">
                      <Image
                        src={benefitImg}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-7 sm:p-8 space-y-2.5 flex-1">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#FAF8F5] text-wbk-gold font-poppins text-xs font-bold">
                        0{idx + 1}
                      </span>
                      <h3 className="font-poppins font-semibold text-base text-wbk-black pt-1 leading-snug">
                        {item.title}
                      </h3>
                      <p className="font-poppins text-xs sm:text-sm text-wbk-brown leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Container>
        </section>
      )}

      {/* ── EDITORIAL SHOWCASE GALLERY (1 big square + 2 stacked small squares per row: 2W+gap === W+gap+W) ── */}
      <section className="py-12 sm:py-16 bg-white">
        <Container size="xl" className="space-y-4">
          {/* Row 1: Large Square Left (2 cols) + 2 Stacked Small Squares Right (1 col) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 relative aspect-square w-full overflow-hidden bg-[#F4F1EC] group">
              <Image
                src={SHOWCASE_GALLERY_IMAGES.row1Big.src}
                alt={SHOWCASE_GALLERY_IMAGES.row1Big.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="lg:col-span-1 grid grid-cols-2 lg:grid-cols-1 gap-4">
              <div className="relative aspect-square w-full overflow-hidden bg-[#F4F1EC] group">
                <Image
                  src={SHOWCASE_GALLERY_IMAGES.row1Small1.src}
                  alt={SHOWCASE_GALLERY_IMAGES.row1Small1.alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="relative aspect-square w-full overflow-hidden bg-[#F4F1EC] group">
                <Image
                  src={SHOWCASE_GALLERY_IMAGES.row1Small2.src}
                  alt={SHOWCASE_GALLERY_IMAGES.row1Small2.alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>
          </div>

          {/* Row 2: 2 Stacked Small Squares Left (1 col) + Large Square Right (2 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-1 grid grid-cols-2 lg:grid-cols-1 gap-4 order-2 lg:order-1">
              <div className="relative aspect-square w-full overflow-hidden bg-[#F4F1EC] group">
                <Image
                  src={SHOWCASE_GALLERY_IMAGES.row2Small1.src}
                  alt={SHOWCASE_GALLERY_IMAGES.row2Small1.alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="relative aspect-square w-full overflow-hidden bg-[#F4F1EC] group">
                <Image
                  src={SHOWCASE_GALLERY_IMAGES.row2Small2.src}
                  alt={SHOWCASE_GALLERY_IMAGES.row2Small2.alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>
            <div className="lg:col-span-2 relative aspect-square w-full overflow-hidden bg-[#F4F1EC] group order-1 lg:order-2">
              <Image
                src={SHOWCASE_GALLERY_IMAGES.row2Big.src}
                alt={SHOWCASE_GALLERY_IMAGES.row2Big.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* ── INTERIOR DESIGNER STOCKIST BLOCK ── */}
      {profDict.stockist && (
        <section className="py-16 bg-wbk-black text-white">
          <Container size="xl">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-wbk-gold font-poppins">
                {profDict.stockist.tag}
              </span>
              <h2 className="font-new-york text-3xl sm:text-4xl text-white">
                {profDict.stockist.title}
              </h2>
              <p className="text-sm text-white/80 leading-relaxed font-poppins">
                {profDict.stockist.p1}
              </p>
              <p className="text-sm text-white/80 leading-relaxed font-poppins">
                {profDict.stockist.p2}
              </p>
              <p className="text-sm text-white/80 leading-relaxed font-poppins">
                {profDict.stockist.p3}
              </p>
              <p className="font-new-york text-2xl sm:text-3xl text-wbk-gold pt-2">
                {profDict.stockist.highlight}
              </p>
              <p className="text-xs text-white/70 font-poppins">
                {profDict.stockist.secondary}
              </p>
              <div className="pt-3">
                <a
                  href="#apply"
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-wbk-gold text-wbk-black hover:bg-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <span>{profDict.stockist.btn}</span>
                  <IconArrowRight size={15} />
                </a>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ── WHY WALL BED KING (USPs) + PRODUCT RANGE CARDS (Matching Homepage ProductCard) ── */}
      {!isInfluencer && (
        <section id="products" className="py-16 sm:py-24 bg-white scroll-mt-24">
          <Container size="xl">
            {/* USPs — Borderless tonal tiles with Poppins titles */}
            {dict.usps && (
              <div className="mb-20">
                <div className="text-center max-w-2xl mx-auto mb-12">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-gold">
                    {dict.usps.tag}
                  </span>
                  <h2 className="mt-2 font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black">
                    {dict.usps.title}
                  </h2>
                  <p className="mt-3 text-sm text-wbk-brown font-poppins">
                    {dict.usps.desc}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {dict.usps.features?.map((f, idx) => {
                    const uspImg = USP_CARD_IMAGES[idx % USP_CARD_IMAGES.length];
                    return (
                      <div
                        key={idx}
                        className="group bg-[#FAF8F5] flex flex-col overflow-hidden"
                      >
                        <div className="relative aspect-square w-full overflow-hidden bg-white">
                          <Image
                            src={uspImg}
                            alt={f.title}
                            fill
                            sizes="(max-width: 1024px) 50vw, 25vw"
                            className="object-contain group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="p-6 space-y-2 flex-1">
                          <h3 className="font-poppins font-semibold text-sm sm:text-base text-wbk-black leading-snug">
                            {f.title}
                          </h3>
                          <p className="font-poppins text-xs text-wbk-brown leading-relaxed">
                            {f.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3 Product Ranges — Styled identically to Homepage / Products ProductCard */}
            {dict.ranges && rangeProducts.length > 0 && (
              <div>
                <div className="text-center max-w-2xl mx-auto mb-12">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-gold">
                    {dict.ranges.tag}
                  </span>
                  <h2 className="mt-2 font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black">
                    {dict.ranges.title}
                  </h2>
                  <p className="mt-3 text-sm text-wbk-brown font-poppins">
                    {dict.ranges.sub}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {rangeProducts.map(
                    ({ key, range, media, pricing, image, hoverImage }) => {
                      const scaleClass = media.isIntegrated
                        ? "scale-[1.18] group-hover:scale-[1.3]"
                        : "scale-[1.26] group-hover:scale-[1.4]";
                      return (
                        <div
                          key={key}
                          className="group flex flex-col justify-between space-y-4"
                        >
                          <div className="space-y-4">
                            {/* Square ProductCard-style Image Box (borderless, crossfade hover) */}
                            <Link
                              href={localizedHref(media.href)}
                              className="relative aspect-square w-full overflow-hidden bg-[#E4E0DE]/45 flex items-center justify-center p-3 sm:p-4 transition-colors duration-300 group-hover:bg-[#E4E0DE]/65 block"
                            >
                              <img
                                src={image}
                                alt={range.name}
                                className={`h-full w-full object-contain transition-all duration-500 group-hover:opacity-0 relative z-1 ${scaleClass}`}
                              />
                              <img
                                src={hoverImage}
                                alt={`${range.name} open`}
                                className={`absolute inset-0 h-full w-full object-contain p-3 sm:p-4 opacity-0 transition-all duration-500 group-hover:opacity-100 z-1 ${scaleClass}`}
                              />
                              {range.tagline && (
                                <span className="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-wbk-black/90 text-wbk-gold text-[10px] font-semibold uppercase tracking-wider">
                                  {range.tagline}
                                </span>
                              )}
                            </Link>

                            {/* Unboxed Product Details (matching ProductCard.jsx) */}
                            <div className="space-y-2.5 px-1">
                              <Link
                                href={localizedHref(media.href)}
                                className="block"
                              >
                                <h3 className="font-poppins font-medium text-base sm:text-lg text-wbk-black group-hover:text-wbk-green transition-colors leading-snug">
                                  {range.name}
                                </h3>
                              </Link>

                              {/* Specs row matching ProductCard */}
                              <div className="text-xs text-wbk-black space-y-1 font-poppins">
                                <div>
                                  <span className="text-wbk-brown">
                                    {t("product.orientation", "Orientation")}:
                                  </span>{" "}
                                  <span className="font-medium text-wbk-black">
                                    {formatOrientationShort(locale)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 pt-0.5">
                                  <span className="text-wbk-brown">
                                    {t("product.colors", "Colors")}:
                                  </span>
                                  <div className="flex items-center">
                                    {media.colors.map((color, cIdx) => (
                                      <span
                                        key={cIdx}
                                        className="inline-block h-3.5 w-3.5 rounded-full border border-wbk-lightgrey/80 -mr-1"
                                        style={{ backgroundColor: color }}
                                      />
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {pricing?.display && (
                                <div className="pt-0.5 text-sm text-wbk-black font-poppins">
                                  <span className="text-xs text-wbk-brown mr-1">
                                    {t("common.from", "from")}
                                  </span>
                                  <span className="font-semibold text-base text-wbk-black">
                                    {pricing.display}
                                  </span>
                                </div>
                              )}

                              <p className="text-xs text-wbk-brown leading-relaxed font-poppins pt-1">
                                {range.desc}
                              </p>

                              {range.trade && (
                                <div
                                  className="mt-2 p-3.5 bg-[#FAF8F5] text-xs text-wbk-black leading-relaxed font-poppins"
                                  dangerouslySetInnerHTML={{
                                    __html: range.trade,
                                  }}
                                />
                              )}
                            </div>
                          </div>

                          {/* Clean Rounded-Full Actions */}
                          <div className="px-1 pt-2 flex items-center gap-2.5 flex-wrap">
                            <Link
                              href={localizedHref(media.href)}
                              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-wbk-black text-white hover:bg-wbk-green hover:text-wbk-black text-[11px] font-semibold uppercase tracking-wider transition-colors"
                            >
                              <span>{dict.nav?.products}</span>
                              <IconArrowRight size={14} />
                            </Link>
                            <a
                              href="#apply"
                              className="inline-flex items-center gap-1 px-4 py-2.5 rounded-full bg-[#F5F2EC] text-wbk-black hover:bg-wbk-gold text-[11px] font-semibold uppercase tracking-wider transition-colors"
                            >
                              <span>{dict.nav?.apply}</span>
                            </a>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            )}
          </Container>
        </section>
      )}

      {/* ── WHO WE WORK WITH (Borderless) ── */}
      {who && (
        <section className="py-16 sm:py-24 bg-[#FAF8F5]">
          <Container size="xl">
            <div className="text-center max-w-2xl mx-auto mb-10">
              {who.tag && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-gold">
                  {who.tag}
                </span>
              )}
              <h2 className="mt-2 font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black">
                {who.title}
              </h2>
            </div>

            {Array.isArray(who.tabs) && who.tabs.length > 1 && (
              <div className="flex flex-wrap justify-center gap-2 mb-8">
                {who.tabs.map((tabLabel, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveWhoTab(idx)}
                    className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                      activeWhoTab === idx
                        ? "bg-wbk-black text-white shadow-sm"
                        : "bg-white text-wbk-brown hover:text-wbk-black"
                    }`}
                  >
                    {tabLabel}
                  </button>
                ))}
              </div>
            )}

            {currentWhoPanel && (
              <div className="max-w-4xl mx-auto bg-white p-8 sm:p-11 space-y-6">
                {currentWhoPanel.subtitle && (
                  <h3 className="font-poppins font-semibold text-xl sm:text-2xl text-wbk-black leading-snug">
                    {currentWhoPanel.subtitle}
                  </h3>
                )}
                {(!currentWhoPanel.items ||
                  currentWhoPanel.items.length === 0) && (
                  <div className="space-y-3 text-sm text-wbk-brown leading-relaxed font-poppins">
                    {currentWhoPanel.p1 && <p>{currentWhoPanel.p1}</p>}
                    {currentWhoPanel.p2 && <p>{currentWhoPanel.p2}</p>}
                  </div>
                )}
                {Array.isArray(currentWhoPanel.items) &&
                  currentWhoPanel.items.length > 0 && (
                    <ul className="space-y-3.5 font-poppins">
                      {currentWhoPanel.items.map((b, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-xs sm:text-sm text-wbk-brown leading-relaxed"
                        >
                          <IconCheck
                            size={16}
                            className="text-wbk-green shrink-0 mt-0.5"
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleJumpToApply(
                        isInfluencer ? "influencer" : whoRoleMap[activeWhoTab]
                      )
                    }
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-wbk-black text-white hover:bg-wbk-gold hover:text-wbk-black text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <span>{whoCtas[activeWhoTab] || who.btn}</span>
                    <IconArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </Container>
        </section>
      )}

      {/* ── LOGISTICS + HOW IT WORKS (#how-it-works) + 60-DAY GUARANTEE (Borderless + Poppins small titles) ── */}
      {!isInfluencer && (
        <section
          id="how-it-works"
          className="py-16 sm:py-24 bg-white scroll-mt-24"
        >
          <Container size="xl">
            {/* Logistics */}
            {dict.logistics && (
              <div className="mb-16">
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-gold">
                    {dict.logistics.tag}
                  </span>
                  <h2 className="mt-2 font-new-york text-3xl sm:text-4xl text-wbk-black">
                    {dict.logistics.title}
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {dict.logistics.items?.map((item, idx) => {
                    const Icon =
                      idx === 0
                        ? IconPackage
                        : idx === 1
                        ? IconTruck
                        : IconBuildingFactory2;
                    const logImg =
                      LOGISTICS_CARD_IMAGES[idx % LOGISTICS_CARD_IMAGES.length];
                    return (
                      <div
                        key={idx}
                        className="group bg-[#FAF8F5] flex flex-col overflow-hidden"
                      >
                        <div className="relative aspect-square w-full overflow-hidden bg-[#EFEAE1]">
                          <Image
                            src={logImg}
                            alt={item.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="p-7 flex items-start gap-4 flex-1">
                          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 text-wbk-black">
                            <Icon size={19} />
                          </div>
                          <div>
                            <h3 className="font-poppins font-semibold text-sm sm:text-base text-wbk-black">
                              {item.title}
                            </h3>
                            <p className="font-poppins text-xs text-wbk-brown mt-1.5 leading-relaxed">
                              {item.desc}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4 Numbered Steps */}
            {dict.how && (
              <div className="mb-14">
                <div className="text-center max-w-2xl mx-auto mb-12">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-gold">
                    {dict.how.tag}
                  </span>
                  <h2 className="mt-2 font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black">
                    {dict.how.title}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {dict.how.steps?.map((step) => (
                    <div
                      key={step.num}
                      className="p-7 bg-[#FAF8F5] space-y-2.5"
                    >
                      <span className="font-new-york text-4xl text-wbk-gold block">
                        {step.num}
                      </span>
                      <h3 className="font-poppins font-semibold text-base text-wbk-black leading-snug">
                        {step.title}
                      </h3>
                      <p className="font-poppins text-xs text-wbk-brown leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 60-Day Trial Guarantee */}
            {dict.guarantee && (
              <div className="bg-wbk-black text-white p-8 sm:p-11">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="max-w-3xl space-y-2.5">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-wbk-gold font-poppins">
                      <IconShieldCheck size={18} />
                      <span>{dict.guarantee.title}</span>
                    </div>
                    <h3 className="font-new-york text-2xl sm:text-3xl text-white">
                      {dict.guarantee.sub}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-poppins">
                      {dict.guarantee.p1}
                    </p>
                    <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-poppins">
                      {dict.guarantee.p2}
                    </p>
                  </div>
                  <a
                    href="#apply"
                    className="px-8 py-4 rounded-full bg-wbk-gold text-wbk-black hover:bg-white text-xs font-bold uppercase tracking-wider transition-colors shrink-0 text-center"
                  >
                    {dict.nav?.apply}
                  </a>
                </div>
              </div>
            )}
          </Container>
        </section>
      )}

      {/* ── THE MARKET (Borderless + Poppins small titles) ── */}
      {market && (
        <section className="py-16 sm:py-24 bg-[#FAF8F5]">
          <Container size="xl">
            <div className="text-center max-w-2xl mx-auto mb-12">
              {market.tag && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-gold">
                  {market.tag}
                </span>
              )}
              <h2 className="mt-2 font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black">
                {market.title}
              </h2>
              {market.sub && (
                <p className="mt-3 text-sm text-wbk-brown font-poppins">
                  {market.sub}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {market.cards?.map((item, idx) => {
                const marketImg =
                  MARKET_CARD_IMAGES[idx % MARKET_CARD_IMAGES.length];
                return (
                  <div
                    key={idx}
                    className="group bg-white flex flex-col overflow-hidden"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EFEAE1]">
                      <Image
                        src={marketImg}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-6 sm:p-7 space-y-2 flex-1">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-[#FAF8F5] text-wbk-gold flex items-center justify-center shrink-0">
                          <IconHome size={16} />
                        </span>
                        <h3 className="font-poppins font-semibold text-sm sm:text-base text-wbk-black">
                          {item.title}
                        </h3>
                      </div>
                      <p className="font-poppins text-xs sm:text-sm text-wbk-brown leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Container>
        </section>
      )}

      {/* ── CASE STUDIES HORIZONTAL SWIPER (#case-studies — Exact Homepage Swiper style, borderless) ── */}
      <section
        id="case-studies"
        className="py-16 sm:py-24 bg-white overflow-hidden scroll-mt-24"
      >
        <Container size="xl" className="mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-green">
                {t(
                  "tradePage.sectorsBadge",
                  "Commercial Applications & Case Studies"
                )}
              </span>
              <h2 className="mt-2 font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black">
                {t("caseStudiesPage.heroTitle", "Trade Customer Case Studies")}
              </h2>
              <p className="mt-3 text-sm text-wbk-brown font-poppins">
                {t(
                  "caseStudiesPage.heroSubtitle",
                  "Discover how architects, developers, public services, and boutique hospitality providers transform spaces and maximise ROI with Wall Bed King."
                )}
              </p>
            </div>
            <Link
              href={localizedHref("/case-studies")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-wbk-black text-white hover:bg-wbk-gold hover:text-wbk-black text-xs font-semibold uppercase tracking-wider transition-colors shrink-0 self-start md:self-auto"
            >
              <IconFileText size={15} />
              <span>
                {t("tradePage.viewCaseStudies", "View All Case Studies")}
              </span>
            </Link>
          </div>
        </Container>

        <div className="relative w-full">
          <button
            ref={casePrevRef}
            aria-label="Previous case studies"
            className="absolute left-2 sm:left-4 md:left-8 top-[32%] -translate-y-1/2 z-30 flex h-9 w-9 sm:h-11 sm:w-11 md:h-13 md:w-13 items-center justify-center rounded-full bg-wbk-green text-wbk-black shadow-md hover:bg-wbk-black hover:text-white transition-all duration-300 cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
          >
            <IconChevronLeft className="w-5 h-5" />
          </button>
          <button
            ref={caseNextRef}
            aria-label="Next case studies"
            className="absolute right-2 sm:right-4 md:right-8 top-[32%] -translate-y-1/2 z-30 flex h-9 w-9 sm:h-11 sm:w-11 md:h-13 md:w-13 items-center justify-center rounded-full bg-wbk-green text-wbk-black shadow-md hover:bg-wbk-black hover:text-white transition-all duration-300 cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
          >
            <IconChevronRight className="w-5 h-5" />
          </button>

          <Swiper
            modules={[Navigation]}
            onInit={(swiper) => {
              swiper.params.navigation.prevEl = casePrevRef.current;
              swiper.params.navigation.nextEl = caseNextRef.current;
              swiper.navigation.init();
              swiper.navigation.update();
            }}
            slidesOffsetBefore={sliderOffset}
            slidesOffsetAfter={sliderOffset}
            slidesPerView={1.2}
            spaceBetween={20}
            breakpoints={{
              540: { slidesPerView: 1.6, spaceBetween: 20 },
              768: { slidesPerView: 2.3, spaceBetween: 24 },
              1024: { slidesPerView: 3.2, spaceBetween: 24 },
              1280: { slidesPerView: 3.8, spaceBetween: 26 },
            }}
            className="overflow-visible"
          >
            {CASE_STUDIES.map((study) => (
              <SwiperSlide key={study.id} className="select-none h-auto">
                <Link
                  href={localizedHref("/case-studies")}
                  className="group flex flex-col h-full space-y-4"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F1EC]">
                    <Image
                      src={study.image}
                      alt={study.title}
                      fill
                      sizes="(max-width: 768px) 85vw, 28vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="px-1 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-wbk-gold block font-poppins">
                        {study.client}
                      </span>
                      <h3 className="font-poppins font-semibold text-base text-wbk-black leading-snug group-hover:text-wbk-green transition-colors">
                        {study.title}
                      </h3>
                      <p className="font-poppins text-xs text-wbk-brown line-clamp-3 leading-relaxed">
                        {study.summary || study.challenge}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-wbk-black group-hover:text-wbk-gold transition-colors font-poppins pt-1">
                      <span>
                        {t("tradePage.viewCaseStudies", "Read Case Study")}
                      </span>
                      <IconArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* ── SPECIALIZED SECTORS HORIZONTAL SWIPER (Matching borderless uniform tiles) ── */}
      <section className="py-16 sm:py-24 bg-[#FAF8F5] overflow-hidden">
        <Container size="xl" className="mb-10">
          <div className="max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-gold">
              {t("tradePage.sectorsBadge", "Commercial Applications")}
            </span>
            <h2 className="mt-2 font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black">
              {t("tradePage.sectorsTitle", "Sectors We Specialize In")}
            </h2>
          </div>
        </Container>

        <div className="relative w-full">
          <button
            ref={sectorPrevRef}
            aria-label="Previous sectors"
            className="absolute left-2 sm:left-4 md:left-8 top-[32%] -translate-y-1/2 z-30 flex h-9 w-9 sm:h-11 sm:w-11 md:h-13 md:w-13 items-center justify-center rounded-full bg-wbk-green text-wbk-black shadow-md hover:bg-wbk-black hover:text-white transition-all duration-300 cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
          >
            <IconChevronLeft className="w-5 h-5" />
          </button>
          <button
            ref={sectorNextRef}
            aria-label="Next sectors"
            className="absolute right-2 sm:right-4 md:right-8 top-[32%] -translate-y-1/2 z-30 flex h-9 w-9 sm:h-11 sm:w-11 md:h-13 md:w-13 items-center justify-center rounded-full bg-wbk-green text-wbk-black shadow-md hover:bg-wbk-black hover:text-white transition-all duration-300 cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
          >
            <IconChevronRight className="w-5 h-5" />
          </button>

          <Swiper
            modules={[Navigation]}
            onInit={(swiper) => {
              swiper.params.navigation.prevEl = sectorPrevRef.current;
              swiper.params.navigation.nextEl = sectorNextRef.current;
              swiper.navigation.init();
              swiper.navigation.update();
            }}
            slidesOffsetBefore={sliderOffset}
            slidesOffsetAfter={sliderOffset}
            slidesPerView={1.2}
            spaceBetween={20}
            breakpoints={{
              540: { slidesPerView: 1.6, spaceBetween: 20 },
              768: { slidesPerView: 2.3, spaceBetween: 24 },
              1024: { slidesPerView: 3.2, spaceBetween: 24 },
              1280: { slidesPerView: 3.8, spaceBetween: 26 },
            }}
            className="overflow-visible"
          >
            {SECTORS.map((sector) => (
              <SwiperSlide key={sector.id} className="select-none h-auto">
                <div
                  id={sector.id}
                  className="group flex flex-col h-full space-y-4"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-white">
                    <Image
                      src={sector.image}
                      alt={sector.title}
                      fill
                      sizes="(max-width: 768px) 85vw, 28vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="px-1 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-wbk-gold block font-poppins line-clamp-1">
                        {sector.tagline}
                      </span>
                      <h3 className="font-poppins font-semibold text-base text-wbk-black leading-snug">
                        {sector.title}
                      </h3>
                      <p className="font-poppins text-xs text-wbk-brown line-clamp-3 leading-relaxed">
                        {sector.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJumpToApply(null, sector.title)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-wbk-black hover:text-wbk-gold transition-colors cursor-pointer self-start font-poppins pt-1"
                    >
                      <span>{dict.nav?.apply}</span>
                      <IconArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* ── APPLICATION FORM (#apply — Borderless, clean surfaces, rounded-full controls) ── */}
      <section id="apply" className="py-16 sm:py-24 bg-white scroll-mt-24">
        <Container size="xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            {/* Left: Direct Trade Contact & Wholesale Portal */}
            <div className="lg:col-span-5 space-y-7">
              <div>
                <h2 className="font-new-york text-3xl sm:text-4xl text-wbk-black">
                  {applyDict.title}
                </h2>
                <p className="mt-3 text-sm text-wbk-brown leading-relaxed font-poppins">
                  {applyDict.sub}
                </p>
              </div>

              {dict.contact && (
                <div className="p-6 bg-[#FAF8F5] space-y-2">
                  <h3 className="font-poppins text-xs font-bold uppercase tracking-wider text-wbk-black">
                    {dict.contact.title}
                  </h3>
                  <p className="font-poppins text-xs text-wbk-brown leading-relaxed">
                    {dict.contact.desc}
                  </p>
                </div>
              )}

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#FAF8F5] flex items-center justify-center shrink-0 text-wbk-gold">
                    <IconPhoneCall size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-wbk-black font-poppins">
                      Direct Commercial Line
                    </p>
                    <div className="mt-1">
                      <ProtectedContact type="phone" />
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#FAF8F5] flex items-center justify-center shrink-0 text-wbk-gold">
                    <IconMail size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-wbk-black font-poppins">
                      Trade Email Desk
                    </p>
                    <div className="mt-1">
                      <ProtectedContact type="email" />
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#FAF8F5] flex items-center justify-center shrink-0 text-wbk-gold">
                    <IconClock size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-wbk-black font-poppins">
                      24h Application Review
                    </p>
                    <p className="text-xs text-wbk-brown font-poppins">
                      {applyDict.note || dict.apply.note}
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct Wholesale Portal Card */}
              <div className="p-7 bg-wbk-black text-white space-y-3.5">
                <div className="flex items-center gap-2 text-wbk-gold text-[10px] font-bold uppercase tracking-[0.2em] font-poppins">
                  <IconUsers size={15} />
                  <span>Wholesale Portal</span>
                </div>
                <p className="text-xs text-white/75 leading-relaxed font-poppins">
                  Already have an approved Wall Bed King Trade account? Sign in
                  to access net pricing and container ordering.
                </p>
                <Link
                  href={localizedHref("/wholesale")}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-wbk-gold text-wbk-black hover:bg-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <IconLogin size={14} />
                  <span>Open Wholesale Portal</span>
                </Link>
              </div>
            </div>

            {/* Right: Verbatim Application Form (Borderless soft-surface card) */}
            <div className="lg:col-span-7">
              <div className="bg-[#FAF8F5] p-7 sm:p-10">
                {submitStatus === "success" ? (
                  <div className="p-6 bg-white text-emerald-900 text-center space-y-3">
                    <div className="w-12 h-12 bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center rounded-full">
                      <IconCheck size={24} />
                    </div>
                    <h3 className="font-poppins font-semibold text-xl text-emerald-950">
                      {applyDict.successTitle}
                    </h3>
                    <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed max-w-md mx-auto font-poppins">
                      {applyDict.successDesc}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitStatus(null);
                        security.resetSecurity();
                      }}
                      className="mt-4 px-6 py-2.5 rounded-full bg-wbk-black text-white text-xs font-semibold uppercase tracking-wider hover:bg-wbk-gold hover:text-wbk-black transition-colors cursor-pointer"
                    >
                      {applyDict.btn}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {submitStatus === "error" && (
                      <div className="p-4 bg-red-50 text-red-800 text-xs font-poppins">
                        {errorDetail || applyDict.errorGen}
                      </div>
                    )}

                    {/* Profession Mode Selector inside Form */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-2.5 font-poppins">
                        {dict.profession_popup?.title ||
                          "What is your profession?"}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {PARTNER_ROLES.map((role) => (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => handleSelectProfession(role.id)}
                            className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                              profession === role.id
                                ? "bg-wbk-gold text-wbk-black font-semibold shadow-2xs"
                                : "bg-white text-wbk-brown hover:text-wbk-black"
                            }`}
                          >
                            {dict.profession_labels?.[role.id]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {isInfluencer ? (
                      /* ── VERBATIM INFLUENCER FORM FIELDS ── */
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                              {applyDict.labels?.name} *
                            </label>
                            <input
                              type="text"
                              name="name"
                              required
                              value={formData.name}
                              onChange={handleInputChange}
                              placeholder={applyDict.placeholders?.name}
                              className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                              {applyDict.labels?.email} *
                            </label>
                            <input
                              type="email"
                              name="email"
                              required
                              value={formData.email}
                              onChange={handleInputChange}
                              placeholder={applyDict.placeholders?.email}
                              className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                              {applyDict.labels?.socialLinks} *
                            </label>
                            <input
                              type="text"
                              name="socialLinks"
                              required
                              value={formData.socialLinks}
                              onChange={handleInputChange}
                              placeholder={applyDict.placeholders?.socialLinks}
                              className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                              {applyDict.labels?.country} *
                            </label>
                            <input
                              type="text"
                              name="location"
                              required
                              value={formData.location}
                              onChange={handleInputChange}
                              placeholder={applyDict.placeholders?.country}
                              className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                            {applyDict.labels?.contentInfo} *
                          </label>
                          <textarea
                            name="contentInfo"
                            required
                            rows={2}
                            value={formData.contentInfo}
                            onChange={handleInputChange}
                            placeholder={applyDict.placeholders?.contentInfo}
                            className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow resize-y"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                            {applyDict.labels?.fitReason}
                          </label>
                          <textarea
                            name="fitReason"
                            rows={2}
                            value={formData.fitReason}
                            onChange={handleInputChange}
                            placeholder={applyDict.placeholders?.fitReason}
                            className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow resize-y"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                            {applyDict.labels?.roomTransformation}
                          </label>
                          <input
                            type="text"
                            name="roomTransformation"
                            value={formData.roomTransformation}
                            onChange={handleInputChange}
                            placeholder={
                              applyDict.placeholders?.roomTransformation
                            }
                            className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow"
                          />
                        </div>

                        {applyDict.labels?.interest && (
                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-2">
                              {applyDict.labels.interest}
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {INFLUENCER_INTEREST_OPTIONS.map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    setFormData((prev) => ({
                                      ...prev,
                                      interest: opt,
                                    }))
                                  }
                                  className={`px-4 py-2 rounded-full text-xs cursor-pointer transition-colors ${
                                    formData.interest === opt
                                      ? "bg-wbk-black text-white font-semibold"
                                      : "bg-white text-wbk-black hover:bg-wbk-gold/25"
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      /* ── VERBATIM TRADE PARTNER FORM FIELDS ── */
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                              {applyDict.labels?.name}
                            </label>
                            <input
                              type="text"
                              name="name"
                              required
                              value={formData.name}
                              onChange={handleInputChange}
                              placeholder={applyDict.placeholders?.name}
                              className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                              {applyDict.labels?.company}
                            </label>
                            <input
                              type="text"
                              name="company"
                              required
                              value={formData.company}
                              onChange={handleInputChange}
                              placeholder={applyDict.placeholders?.company}
                              className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                              {applyDict.labels?.email}
                            </label>
                            <input
                              type="email"
                              name="email"
                              required
                              value={formData.email}
                              onChange={handleInputChange}
                              placeholder={applyDict.placeholders?.email}
                              className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                              {applyDict.labels?.phone}
                            </label>
                            <input
                              type="tel"
                              name="phone"
                              value={formData.phone}
                              onChange={handleInputChange}
                              placeholder={applyDict.placeholders?.phone}
                              className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow"
                            />
                          </div>
                        </div>

                        {Array.isArray(applyDict.types) &&
                          applyDict.types.length > 0 && (
                            <div>
                              <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-2">
                                {applyDict.labels?.type}
                              </label>
                              <div className="flex flex-wrap gap-2">
                                {applyDict.types.map((typeLabel) => (
                                  <button
                                    key={typeLabel}
                                    type="button"
                                    onClick={() =>
                                      setFormData((prev) => ({
                                        ...prev,
                                        selectedTypeLabel: typeLabel,
                                      }))
                                    }
                                    className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                                      formData.selectedTypeLabel === typeLabel
                                        ? "bg-wbk-black text-white font-semibold"
                                        : "bg-white text-wbk-black hover:bg-wbk-gold/25"
                                    }`}
                                  >
                                    {typeLabel}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                            {applyDict.labels?.country}
                          </label>
                          <input
                            type="text"
                            name="location"
                            required
                            value={formData.location}
                            onChange={handleInputChange}
                            placeholder={applyDict.placeholders?.country}
                            className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-1.5">
                            {applyDict.labels?.message}
                          </label>
                          <textarea
                            name="message"
                            rows={3}
                            value={formData.message}
                            onChange={handleInputChange}
                            placeholder={applyDict.placeholders?.message}
                            className="w-full px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-wbk-gold/60 transition-shadow resize-y"
                          />
                        </div>
                      </>
                    )}

                    <FormSecurityFields
                      security={security}
                      action="trade_apply"
                    />

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-4 rounded-full bg-wbk-black text-white text-xs font-bold uppercase tracking-wider hover:bg-wbk-gold hover:text-wbk-black transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {submitting ? applyDict.btnSubmitting : applyDict.btn}
                    </button>

                    {applyDict.note && (
                      <p className="text-[11px] text-center text-wbk-brown font-poppins">
                        {applyDict.note}
                      </p>
                    )}
                  </form>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
