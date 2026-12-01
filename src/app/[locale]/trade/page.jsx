"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { useLocale } from "@/context/LocaleContext";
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
  IconChevronUp,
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

export default function TradeHubPage() {
  const { t, localizedHref, locale } = useLocale();
  const dict = useMemo(() => getProDictionary(locale), [locale]);

  // Active profession ("default" | "fitter_installer" | "furniture_maker" | "retailer" | "interior_designer" | "influencer")
  const [profession, setProfession] = useState("fitter_installer");
  const [activeWhoTab, setActiveWhoTab] = useState(0); // 0=joiners, 1=retailers, 2=designers
  const [showAllSectors, setShowAllSectors] = useState(false);

  const profDict = dict[profession] || {};
  const isInfluencer = profession === "influencer";

  // Verbatim section resolution matching wallbedking-pro.com exactly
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

  const visibleSectors = showAllSectors ? SECTORS : SECTORS.slice(0, 4);
  const featuredCaseStudies = CASE_STUDIES.slice(0, 4);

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
    <div className="bg-wbk-white min-h-screen pb-24 font-poppins text-wbk-black">
      {/* ── Sticky In-Page Trade Hub Sub-Nav ── */}
      <div className="sticky top-[56px] sm:top-[64px] z-30 bg-wbk-black/95 backdrop-blur-md text-white border-b border-white/10">
        <Container
          size="xl"
          className="py-2.5 flex items-center justify-between gap-4 overflow-x-auto"
        >
          <div className="flex items-center gap-4 sm:gap-6 shrink-0 text-[11px] font-medium uppercase tracking-wider">
            <a
              href="#opportunity"
              className="text-white/75 hover:text-wbk-gold transition-colors whitespace-nowrap"
            >
              {dict.nav?.why}
            </a>
            {!isInfluencer && (
              <>
                <a
                  href="#profit"
                  className="text-white/75 hover:text-wbk-gold transition-colors whitespace-nowrap"
                >
                  {dict.nav?.profit}
                </a>
                <a
                  href="#products"
                  className="text-white/75 hover:text-wbk-gold transition-colors whitespace-nowrap"
                >
                  {dict.nav?.products}
                </a>
                <a
                  href="#how-it-works"
                  className="text-white/75 hover:text-wbk-gold transition-colors whitespace-nowrap"
                >
                  {dict.nav?.how}
                </a>
              </>
            )}
            <a
              href="#case-studies"
              className="text-white/75 hover:text-wbk-gold transition-colors whitespace-nowrap hidden md:inline"
            >
              {t("nav.caseStudies", "Case Studies")}
            </a>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href={localizedHref("/wholesale")}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-white/25 hover:border-wbk-gold text-white hover:text-wbk-gold text-[10px] font-semibold uppercase tracking-wider transition-colors whitespace-nowrap"
            >
              <IconLogin size={13} />
              <span>Wholesale Portal</span>
            </Link>
            <a
              href="#apply"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-wbk-gold text-wbk-black hover:bg-white text-[10px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
            >
              <span>{dict.nav?.apply}</span>
            </a>
          </div>
        </Container>
      </div>

      {/* ── HERO SECTION WITH VERBATIM 5-PROFESSION SWITCHER ── */}
      <section className="relative bg-wbk-black text-white overflow-hidden border-b border-white/10">
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/trade/customers/cabinet-makers.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090A0A] via-[#090A0A]/92 to-[#090A0A]/75" />

        <Container size="xl" className="relative z-10 py-14 sm:py-20 lg:py-24">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-[11px] text-white/55 mb-5">
            <Link
              href={localizedHref("/")}
              className="hover:text-white transition-colors"
            >
              {t("nav.home", "Home")}
            </Link>
            <span>/</span>
            <span className="text-wbk-gold font-medium">
              {dict.nav?.sub || t("nav.trade", "Trade Partners")}
            </span>
          </nav>

          {/* Profession Selector Pills (exact labels from wallbedking-pro.com) */}
          <div className="mb-8">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-wbk-gold mb-3">
              {dict.profession_popup?.title || "What is your profession?"}
            </span>
            <div className="flex flex-wrap gap-2">
              {PARTNER_ROLES.map((role) => {
                const Icon = ROLE_ICONS[role.iconName] || IconBriefcase;
                const active = profession === role.id;
                const label = dict.profession_labels?.[role.id] || role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleSelectProfession(role.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                      active
                        ? "bg-wbk-gold text-wbk-black border-wbk-gold font-semibold shadow-sm"
                        : "bg-white/5 text-white/80 border-white/15 hover:border-wbk-gold/60 hover:text-white"
                    }`}
                  >
                    <Icon size={15} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="max-w-4xl space-y-5">
            {hero.badge && (
              <span className="inline-block px-3.5 py-1 rounded-full bg-wbk-gold/15 border border-wbk-gold/40 text-wbk-gold text-[11px] font-semibold uppercase tracking-widest">
                {hero.badge}
              </span>
            )}

            <h1
              className="font-new-york text-3xl sm:text-5xl lg:text-[54px] text-white tracking-tight leading-[1.1] [&_span]:text-wbk-gold"
              dangerouslySetInnerHTML={{ __html: hero.h1 }}
            />

            {hero.sub && (
              <p
                className="text-sm sm:text-base text-white/80 leading-relaxed font-light max-w-3xl"
                dangerouslySetInnerHTML={{ __html: hero.sub }}
              />
            )}

            {hero.proof && (
              <p
                className="text-xs sm:text-sm text-wbk-gold/95 font-normal [&_strong]:font-semibold [&_strong]:text-white"
                dangerouslySetInnerHTML={{ __html: hero.proof }}
              />
            )}

            <div className="pt-3 flex flex-wrap items-center gap-3">
              <a
                href="#apply"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-wbk-gold text-wbk-black hover:bg-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                <span>{hero.btnApply || dict.hero.btnApply}</span>
                <IconArrowRight size={15} />
              </a>
              {!isInfluencer && hero.btnProfit && (
                <a
                  href="#profit"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/25 text-white hover:border-wbk-gold hover:text-wbk-gold text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <span>{hero.btnProfit}</span>
                </a>
              )}
              <Link
                href={localizedHref("/wholesale")}
                className="inline-flex items-center gap-1.5 px-4 py-3.5 text-white/80 hover:text-wbk-gold text-xs font-medium underline underline-offset-4 transition-colors"
              >
                <IconLogin size={14} />
                <span>Wholesale Portal Login</span>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* ── STATS BAR (VERBATIM) ── */}
      {!isInfluencer && (
        <section className="border-b border-wbk-lightgrey/70 bg-white py-10">
          <Container size="xl">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {statsList.map((stat, idx) => (
                <div
                  key={idx}
                  className="border-l-2 border-wbk-gold pl-4 sm:pl-5"
                >
                  <p className="font-new-york text-2xl sm:text-4xl text-wbk-black tracking-tight">
                    {stat.num}
                  </p>
                  <p className="mt-1 text-xs text-wbk-brown leading-snug">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ── THE OPPORTUNITY SECTION (#opportunity — VERBATIM PER PROFESSION) ── */}
      <section
        id="opportunity"
        className="py-16 sm:py-24 bg-[#FBF9F8] border-b border-wbk-lightgrey/60 scroll-mt-28"
      >
        <Container size="xl">
          <div className="max-w-4xl space-y-5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-gold block">
              {dict.nav?.why}
            </span>
            <h2 className="font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black leading-tight">
              {opportunity.title}
            </h2>

            <div className="space-y-4 text-sm sm:text-base text-wbk-brown leading-relaxed">
              {opportunity.p1 && <p>{opportunity.p1}</p>}
              {opportunity.p2 && <p>{opportunity.p2}</p>}
              {opportunity.p3 && <p>{opportunity.p3}</p>}
              {opportunity.p4 && !opportunity.list && <p>{opportunity.p4}</p>}

              {Array.isArray(opportunity.list) && opportunity.list.length > 0 && (
                <div className="bg-white border border-wbk-lightgrey/80 p-6 my-4 space-y-3">
                  {opportunity.list_title && (
                    <h4 className="text-xs font-bold uppercase tracking-wider text-wbk-black">
                      {opportunity.list_title}
                    </h4>
                  )}
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-wbk-black">
                    {opportunity.list.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <IconCheck
                          size={16}
                          className="text-wbk-green shrink-0 mt-0.5"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {opportunity.p4 && opportunity.list && (
                <p className="font-medium text-wbk-black">{opportunity.p4}</p>
              )}
              {opportunity.p5 && (
                <p className="font-semibold text-wbk-black">{opportunity.p5}</p>
              )}
            </div>
          </div>

          {/* Profession-specific: business_sense (fitter_installer & furniture_maker) */}
          {profDict.business_sense && (
            <div className="mt-14 pt-12 border-t border-wbk-lightgrey/70">
              <h3 className="font-new-york text-2xl sm:text-3xl text-wbk-black mb-7">
                {profDict.business_sense.title}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {profDict.business_sense.items?.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-wbk-lightgrey/80 p-6 shadow-2xs"
                  >
                    <span className="font-mono text-xs font-bold text-wbk-gold block mb-2">
                      0{idx + 1}
                    </span>
                    <h4 className="font-semibold text-base text-wbk-black">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-wbk-brown mt-1.5">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Profession-specific: framing (furniture_maker) */}
          {profDict.framing && (
            <div className="mt-12 bg-wbk-black text-white p-7 sm:p-10">
              <h3 className="font-new-york text-2xl sm:text-3xl text-wbk-gold mb-6">
                {profDict.framing.title}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                    {profDict.framing.supply_title}
                  </h4>
                  <ul className="space-y-2 text-sm text-white/80">
                    {profDict.framing.supply_items?.map((it, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <IconCheck size={15} className="text-wbk-gold shrink-0" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                    {profDict.framing.deliver_title}
                  </h4>
                  <ul className="space-y-2 text-sm text-white/80">
                    {profDict.framing.deliver_items?.map((it, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <IconCheck size={15} className="text-wbk-gold shrink-0" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              {profDict.framing.footer && (
                <p className="mt-6 pt-5 border-t border-white/15 text-sm font-medium text-wbk-gold">
                  {profDict.framing.footer}
                </p>
              )}
            </div>
          )}

          {/* Profession-specific: business_value + retail_options + extra (retailer) */}
          {profDict.business_value && (
            <div className="mt-14 pt-12 border-t border-wbk-lightgrey/70 space-y-10">
              <div>
                <h3 className="font-new-york text-2xl sm:text-3xl text-wbk-black">
                  {profDict.business_value.title}
                </h3>
                <p className="text-sm text-wbk-brown mt-2">
                  {profDict.business_value.sub}
                </p>
                <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
                  {profDict.business_value.items?.map((b, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 bg-white border border-wbk-lightgrey/80 p-4 text-xs sm:text-sm text-wbk-black"
                    >
                      <IconCheck
                        size={16}
                        className="text-wbk-green shrink-0 mt-0.5"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                {profDict.business_value.modular && (
                  <p className="mt-5 text-sm text-wbk-brown leading-relaxed bg-white border-l-2 border-wbk-gold p-4">
                    {profDict.business_value.modular}
                  </p>
                )}
              </div>

              {profDict.retail_options && (
                <div>
                  <h3 className="font-new-york text-2xl sm:text-3xl text-wbk-black">
                    {profDict.retail_options.title}
                  </h3>
                  <p className="text-sm text-wbk-brown mt-1.5">
                    {profDict.retail_options.sub}
                  </p>
                  <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {profDict.retail_options.options?.map((opt, idx) => (
                      <div
                        key={idx}
                        className="bg-white border border-wbk-lightgrey/80 p-6 flex flex-col justify-between space-y-3"
                      >
                        <div>
                          <h4 className="font-semibold text-base text-wbk-black">
                            {opt.title}
                          </h4>
                          <p className="text-xs sm:text-sm text-wbk-brown mt-2 leading-relaxed">
                            {opt.desc}
                          </p>
                        </div>
                        {opt.support && (
                          <p className="text-xs text-wbk-black bg-[#FAF8F6] border-l-2 border-wbk-gold p-3">
                            {opt.support}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {profDict.extra && (
                <div className="bg-wbk-black text-white p-7 sm:p-9">
                  <h3 className="font-new-york text-2xl sm:text-3xl text-wbk-gold">
                    {profDict.extra.title}
                  </h3>
                  <p className="text-sm text-white/80 mt-2">{profDict.extra.p1}</p>
                  {profDict.extra.list_title && (
                    <p className="text-xs font-bold uppercase tracking-wider text-white mt-5 mb-2.5">
                      {profDict.extra.list_title}
                    </p>
                  )}
                  <ul className="flex flex-wrap gap-3">
                    {profDict.extra.list?.map((it, idx) => (
                      <li
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 text-xs text-white"
                      >
                        <IconCheck size={14} className="text-wbk-gold" />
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

      {/* ── YOUR PROFIT SECTION (#profit — VERBATIM) ── */}
      {!isInfluencer && dict.profit && (
        <section
          id="profit"
          className="py-16 sm:py-24 bg-white border-b border-wbk-lightgrey/60 scroll-mt-28"
        >
          <Container size="xl">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-gold">
                {dict.profit.tag}
              </span>
              <h2 className="mt-2 font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black">
                {dict.profit.title}
              </h2>
              <p className="mt-3 text-sm text-wbk-brown">{dict.profit.sub}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              {dict.profit.calcs?.map((calc, idx) => (
                <div
                  key={idx}
                  className="p-6 bg-[#FAF8F6] border border-wbk-lightgrey/80 text-center"
                >
                  <span className="text-[11px] uppercase tracking-widest font-semibold text-wbk-brown block">
                    {calc.label}
                  </span>
                  <p className="font-new-york text-3xl sm:text-4xl text-wbk-black mt-2">
                    {calc.value}
                  </p>
                  <p
                    className="text-xs text-wbk-brown mt-2 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: calc.desc }}
                  />
                </div>
              ))}
            </div>

            <div className="bg-wbk-black text-white p-7 sm:p-10 text-center space-y-4">
              <span className="text-xs uppercase tracking-[0.2em] text-wbk-gold font-semibold block">
                {dict.profit.gross_label}
              </span>
              <p className="font-new-york text-4xl sm:text-6xl text-white">
                {dict.profit.gross_value}
              </p>
              <p className="text-sm text-white/80 max-w-2xl mx-auto leading-relaxed">
                {dict.profit.gross_sub}
              </p>
              <div className="pt-4 border-t border-white/15 max-w-2xl mx-auto space-y-4">
                <p
                  className="text-xs sm:text-sm text-white/75 [&_strong]:text-white"
                  dangerouslySetInnerHTML={{ __html: dict.profit.note }}
                />
                <a
                  href="#apply"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-wbk-gold text-wbk-black hover:bg-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <span>{dict.profit.note_cta}</span>
                  <IconArrowRight size={15} />
                </a>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ── WHAT WE BRING TO THE PARTNERSHIP (VERBATIM) ── */}
      {benefits && (
        <section className="py-16 sm:py-24 bg-[#FBF9F8] border-b border-wbk-lightgrey/60">
          <Container size="xl">
            <div className="text-center max-w-2xl mx-auto mb-14">
              {benefits.tag && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-gold">
                  {benefits.tag}
                </span>
              )}
              <h2 className="mt-2 font-new-york text-3xl sm:text-4xl text-wbk-black">
                {benefits.title}
              </h2>
              {benefits.sub && (
                <p className="mt-3 text-sm text-wbk-brown">{benefits.sub}</p>
              )}
            </div>

            <div
              className={`grid grid-cols-1 md:grid-cols-2 ${
                benefits.items?.length === 4 ? "lg:grid-cols-2" : "lg:grid-cols-3"
              } gap-6`}
            >
              {benefits.items?.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white p-7 border border-wbk-lightgrey/80 shadow-2xs hover:border-wbk-gold transition-colors"
                >
                  <span className="font-mono text-xs font-bold text-wbk-gold block mb-3">
                    0{idx + 1}
                  </span>
                  <h3 className="font-semibold text-base text-wbk-black mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-wbk-brown leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ── INTERIOR DESIGNER STOCKIST BLOCK (VERBATIM) ── */}
      {profDict.stockist && (
        <section className="py-16 bg-wbk-black text-white border-b border-white/10">
          <Container size="xl">
            <div className="max-w-4xl space-y-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-wbk-gold">
                {profDict.stockist.tag}
              </span>
              <h2 className="font-new-york text-3xl sm:text-4xl text-white">
                {profDict.stockist.title}
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                {profDict.stockist.p1}
              </p>
              <p className="text-sm text-white/80 leading-relaxed">
                {profDict.stockist.p2}
              </p>
              <p className="text-sm text-white/80 leading-relaxed">
                {profDict.stockist.p3}
              </p>
              <p className="font-new-york text-2xl text-wbk-gold pt-2">
                {profDict.stockist.highlight}
              </p>
              <p className="text-xs text-white/70">{profDict.stockist.secondary}</p>
              <div className="pt-3">
                <a
                  href="#apply"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-wbk-gold text-wbk-black hover:bg-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <span>{profDict.stockist.btn}</span>
                  <IconArrowRight size={15} />
                </a>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ── WHY WALL BED KING (USPs) + 3 PRODUCT RANGES (#products — VERBATIM) ── */}
      {!isInfluencer && (
        <section
          id="products"
          className="py-16 sm:py-24 bg-white border-b border-wbk-lightgrey/60 scroll-mt-28"
        >
          <Container size="xl">
            {/* USPs */}
            {dict.usps && (
              <div className="mb-16">
                <div className="text-center max-w-2xl mx-auto mb-12">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-gold">
                    {dict.usps.tag}
                  </span>
                  <h2 className="mt-2 font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black">
                    {dict.usps.title}
                  </h2>
                  <p className="mt-3 text-sm text-wbk-brown">{dict.usps.desc}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {dict.usps.features?.map((f, idx) => (
                    <div
                      key={idx}
                      className="p-5 bg-[#FAF8F6] border border-wbk-lightgrey/70"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <IconAward
                          size={16}
                          className="text-wbk-gold shrink-0"
                        />
                        <h3 className="font-semibold text-sm text-wbk-black">
                          {f.title}
                        </h3>
                      </div>
                      <p className="text-xs text-wbk-brown leading-relaxed">
                        {f.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3 Product Ranges */}
            {dict.ranges && (
              <div>
                <div className="text-center max-w-2xl mx-auto mb-12">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-gold">
                    {dict.ranges.tag}
                  </span>
                  <h2 className="mt-2 font-new-york text-3xl sm:text-4xl text-wbk-black">
                    {dict.ranges.title}
                  </h2>
                  <p className="mt-3 text-sm text-wbk-brown">{dict.ranges.sub}</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {["classic", "studio", "integrated"].map((key) => {
                    const range = dict.ranges[key];
                    const media = PRODUCT_RANGE_MEDIA[key];
                    if (!range) return null;
                    return (
                      <div
                        key={key}
                        className="bg-white border border-wbk-lightgrey/80 flex flex-col overflow-hidden shadow-xs hover:border-wbk-gold transition-all"
                      >
                        <div className="relative aspect-[4/3] bg-[#FBF9F8] border-b border-wbk-lightgrey/60">
                          <Image
                            src={media.image}
                            alt={range.name}
                            fill
                            sizes="(max-width: 1024px) 100vw, 33vw"
                            className="object-cover"
                          />
                          <span className="absolute top-3 left-3 px-2.5 py-1 bg-wbk-black text-wbk-gold text-[10px] font-bold uppercase tracking-wider">
                            {range.tagline}
                          </span>
                        </div>
                        <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                          <div>
                            <h3 className="font-new-york text-2xl text-wbk-black">
                              {range.name}
                            </h3>
                            <p className="mt-2 text-xs sm:text-sm text-wbk-brown leading-relaxed">
                              {range.desc}
                            </p>
                            {range.trade && (
                              <div
                                className="mt-4 p-3.5 bg-[#FAF8F6] border-l-2 border-wbk-gold text-xs text-wbk-black leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: range.trade }}
                              />
                            )}
                          </div>
                          <div className="pt-2 flex items-center justify-between gap-3">
                            <Link
                              href={localizedHref(media.href)}
                              className="text-xs font-semibold text-wbk-black hover:text-wbk-green inline-flex items-center gap-1"
                            >
                              <span>{dict.nav?.products}</span>
                              <IconArrowRight size={14} />
                            </Link>
                            <a
                              href="#apply"
                              className="text-[11px] font-bold uppercase tracking-wider text-wbk-gold hover:text-wbk-black"
                            >
                              {dict.nav?.apply} →
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Coming Soon Modular Sofa (Verbatim) */}
            {dict.coming_soon && (
              <div className="mt-10 p-6 sm:p-8 bg-[#F4F2F0] border border-wbk-lightgrey flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-wbk-gold">
                    {dict.coming_soon.tag}
                  </span>
                  <h3 className="font-new-york text-xl sm:text-2xl text-wbk-black mt-1">
                    {dict.coming_soon.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-wbk-brown mt-1.5 max-w-2xl">
                    {dict.coming_soon.desc}
                  </p>
                </div>
                <a
                  href="#apply"
                  className="px-6 py-3 rounded-full bg-wbk-black text-white hover:bg-wbk-gold hover:text-wbk-black text-xs font-bold uppercase tracking-wider transition-colors shrink-0 text-center"
                >
                  {dict.nav?.apply}
                </a>
              </div>
            )}
          </Container>
        </section>
      )}

      {/* ── WHO WE WORK WITH (VERBATIM TABS OR INFLUENCER REQUIREMENTS) ── */}
      {who && (
        <section className="py-16 sm:py-24 bg-[#FBF9F8] border-b border-wbk-lightgrey/60">
          <Container size="xl">
            <div className="text-center max-w-2xl mx-auto mb-10">
              {who.tag && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-gold">
                  {who.tag}
                </span>
              )}
              <h2 className="mt-2 font-new-york text-3xl sm:text-4xl text-wbk-black">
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
                    className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer border ${
                      activeWhoTab === idx
                        ? "bg-wbk-black text-white border-wbk-black"
                        : "bg-white text-wbk-brown border-wbk-lightgrey hover:border-wbk-black hover:text-wbk-black"
                    }`}
                  >
                    {tabLabel}
                  </button>
                ))}
              </div>
            )}

            {currentWhoPanel && (
              <div className="max-w-4xl mx-auto bg-white border border-wbk-lightgrey/80 p-7 sm:p-10 shadow-xs space-y-5">
                {currentWhoPanel.subtitle && (
                  <h3 className="font-new-york text-2xl sm:text-3xl text-wbk-black">
                    {currentWhoPanel.subtitle}
                  </h3>
                )}
                {(!currentWhoPanel.items || currentWhoPanel.items.length === 0) && (
                  <div className="space-y-3 text-sm text-wbk-brown leading-relaxed">
                    {currentWhoPanel.p1 && <p>{currentWhoPanel.p1}</p>}
                    {currentWhoPanel.p2 && <p>{currentWhoPanel.p2}</p>}
                  </div>
                )}
                {Array.isArray(currentWhoPanel.items) &&
                  currentWhoPanel.items.length > 0 && (
                    <ul className="space-y-3">
                      {currentWhoPanel.items.map((b, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-xs sm:text-sm text-wbk-brown"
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

      {/* ── LOGISTICS + HOW IT WORKS (#how-it-works) + 60-DAY GUARANTEE (VERBATIM) ── */}
      {!isInfluencer && (
        <section
          id="how-it-works"
          className="py-16 sm:py-24 bg-white border-b border-wbk-lightgrey/60 scroll-mt-28"
        >
          <Container size="xl">
            {/* Logistics */}
            {dict.logistics && (
              <div className="mb-16">
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-gold">
                    {dict.logistics.tag}
                  </span>
                  <h2 className="mt-2 font-new-york text-3xl sm:text-4xl text-wbk-black">
                    {dict.logistics.title}
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {dict.logistics.items?.map((item, idx) => {
                    const Icon =
                      idx === 0
                        ? IconPackage
                        : idx === 1
                        ? IconTruck
                        : IconBuildingFactory2;
                    return (
                      <div
                        key={idx}
                        className="p-6 border border-wbk-lightgrey/80 bg-[#FAF8F6] flex items-start gap-3.5"
                      >
                        <div className="w-10 h-10 bg-white border border-wbk-lightgrey/70 flex items-center justify-center shrink-0 text-wbk-black">
                          <Icon size={19} />
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm text-wbk-black">
                            {item.title}
                          </h4>
                          <p className="text-xs text-wbk-brown mt-1 leading-relaxed">
                            {item.desc}
                          </p>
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
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-gold">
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
                      className="p-6 bg-[#FAF8F6] border border-wbk-lightgrey/80"
                    >
                      <span className="font-new-york text-4xl text-wbk-gold/85 block mb-3">
                        {step.num}
                      </span>
                      <h3 className="font-semibold text-base text-wbk-black mb-2">
                        {step.title}
                      </h3>
                      <p className="text-xs text-wbk-brown leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 60-Day Trial Guarantee (Verbatim) */}
            {dict.guarantee && (
              <div className="bg-wbk-black text-white p-7 sm:p-10 border-l-4 border-wbk-gold">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="max-w-3xl space-y-2.5">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-wbk-gold">
                      <IconShieldCheck size={18} />
                      <span>{dict.guarantee.title}</span>
                    </div>
                    <h3 className="font-new-york text-2xl sm:text-3xl text-white">
                      {dict.guarantee.sub}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                      {dict.guarantee.p1}
                    </p>
                    <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                      {dict.guarantee.p2}
                    </p>
                  </div>
                  <a
                    href="#apply"
                    className="px-7 py-4 rounded-full bg-wbk-gold text-wbk-black hover:bg-white text-xs font-bold uppercase tracking-wider transition-colors shrink-0 text-center"
                  >
                    {dict.nav?.apply}
                  </a>
                </div>
              </div>
            )}
          </Container>
        </section>
      )}

      {/* ── THE MARKET (VERBATIM) ── */}
      {market && (
        <section className="py-16 sm:py-20 bg-[#FBF9F8] border-b border-wbk-lightgrey/60">
          <Container size="xl">
            <div className="max-w-2xl mb-10">
              {market.tag && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-gold">
                  {market.tag}
                </span>
              )}
              <h2 className="mt-2 font-new-york text-3xl sm:text-4xl text-wbk-black">
                {market.title}
              </h2>
              {market.sub && (
                <p className="mt-2 text-sm text-wbk-brown">{market.sub}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {market.cards?.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-wbk-lightgrey/80 p-5"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <IconHome size={16} className="text-wbk-gold shrink-0" />
                    <h3 className="font-semibold text-sm text-wbk-black">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs text-wbk-brown leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ── COMMERCIAL SECTORS & PROVEN CASE STUDIES (#case-studies) ── */}
      <section
        id="case-studies"
        className="py-16 sm:py-24 bg-white border-b border-wbk-lightgrey/60 scroll-mt-28"
      >
        <Container size="xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-green">
                {t("tradePage.sectorsBadge", "Commercial Applications & Case Studies")}
              </span>
              <h2 className="mt-2 font-new-york text-3xl sm:text-4xl md:text-5xl text-wbk-black">
                {t("caseStudiesPage.heroTitle", "Trade Customer Case Studies")}
              </h2>
              <p className="mt-3 text-sm text-wbk-brown">
                {t(
                  "caseStudiesPage.heroSubtitle",
                  "Discover how architects, developers, public services, and boutique hospitality providers transform spaces and maximise ROI with Wall Bed King."
                )}
              </p>
            </div>
            <Link
              href={localizedHref("/case-studies")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-wbk-black text-white hover:bg-wbk-gold hover:text-wbk-black text-xs font-bold uppercase tracking-wider transition-colors shrink-0 self-start md:self-auto"
            >
              <IconFileText size={15} />
              <span>{t("tradePage.viewCaseStudies", "View All Case Studies")}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
            {featuredCaseStudies.map((study) => (
              <Link
                key={study.id}
                href={localizedHref("/case-studies")}
                className="group border border-wbk-lightgrey/80 bg-[#FAF8F6] hover:border-wbk-gold transition-all overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-white overflow-hidden">
                  <Image
                    src={study.image}
                    alt={study.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-wbk-gold">
                      {study.client}
                    </span>
                    <h3 className="font-new-york text-lg text-wbk-black mt-1 leading-snug group-hover:text-wbk-green transition-colors">
                      {study.title}
                    </h3>
                    <p className="text-xs text-wbk-brown mt-2 line-clamp-3 leading-relaxed">
                      {study.summary || study.challenge}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-wbk-black group-hover:text-wbk-gold">
                    <span>{t("tradePage.viewCaseStudies", "Read Case Study")}</span>
                    <IconArrowRight size={13} />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Existing Commercial Sectors Grid */}
          <div className="pt-10 border-t border-wbk-lightgrey/70">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <h3 className="font-new-york text-2xl sm:text-3xl text-wbk-black">
                {t("tradePage.sectorsTitle", "Sectors We Specialize In")}
              </h3>
              <button
                type="button"
                onClick={() => setShowAllSectors((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full border border-wbk-lightgrey hover:border-wbk-black text-xs font-semibold uppercase tracking-wider text-wbk-black cursor-pointer self-start"
              >
                <span>
                  {showAllSectors
                    ? "Show Fewer"
                    : `Show All (${SECTORS.length})`}
                </span>
                {showAllSectors ? (
                  <IconChevronUp size={15} />
                ) : (
                  <IconChevronDown size={15} />
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleSectors.map((sector) => (
                <div
                  key={sector.id}
                  id={sector.id}
                  className="border border-wbk-lightgrey/80 bg-[#FAF8F6] hover:border-wbk-gold/70 transition-all overflow-hidden flex flex-col sm:flex-row"
                >
                  <div className="relative sm:w-44 aspect-[4/3] sm:aspect-auto shrink-0 bg-white">
                    <Image
                      src={sector.image}
                      alt={sector.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 180px"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-2.5">
                    <div>
                      <h4 className="font-new-york text-xl text-wbk-black">
                        {sector.title}
                      </h4>
                      <p className="text-[11px] font-medium text-wbk-gold uppercase tracking-wider mt-0.5">
                        {sector.tagline}
                      </p>
                      <p className="text-xs text-wbk-brown mt-2 line-clamp-3 leading-relaxed">
                        {sector.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJumpToApply(null, sector.title)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-wbk-black hover:text-wbk-green cursor-pointer pt-1 self-start"
                    >
                      <span>{dict.nav?.apply}</span>
                      <IconArrowRight size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ── APPLICATION FORM (#apply — VERBATIM LABELS & PLACEHOLDERS) ── */}
      <section id="apply" className="py-16 sm:py-24 bg-[#FBF9F8] scroll-mt-28">
        <Container size="xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            {/* Left: Direct Trade Contact & Wholesale Portal */}
            <div className="lg:col-span-5 space-y-7">
              <div>
                <h2 className="font-new-york text-3xl sm:text-4xl text-wbk-black">
                  {applyDict.title}
                </h2>
                <p className="mt-3 text-sm text-wbk-brown leading-relaxed">
                  {applyDict.sub}
                </p>
              </div>

              {dict.contact && (
                <div className="p-5 bg-white border border-wbk-lightgrey/80 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-wbk-black">
                    {dict.contact.title}
                  </h3>
                  <p className="text-xs text-wbk-brown leading-relaxed">
                    {dict.contact.desc}
                  </p>
                </div>
              )}

              <div className="space-y-4 pt-2 border-t border-wbk-lightgrey/80">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 bg-white border border-wbk-lightgrey/80 flex items-center justify-center shrink-0 text-wbk-gold">
                    <IconPhoneCall size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-wbk-black">
                      Direct Commercial Line
                    </p>
                    <div className="mt-1">
                      <ProtectedContact type="phone" />
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 bg-white border border-wbk-lightgrey/80 flex items-center justify-center shrink-0 text-wbk-gold">
                    <IconMail size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-wbk-black">
                      Trade Email Desk
                    </p>
                    <div className="mt-1">
                      <ProtectedContact type="email" />
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 bg-white border border-wbk-lightgrey/80 flex items-center justify-center shrink-0 text-wbk-gold">
                    <IconClock size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-wbk-black">
                      24h Application Review
                    </p>
                    <p className="text-xs text-wbk-brown">
                      {applyDict.note || dict.apply.note}
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct Wholesale Portal Card */}
              <div className="p-6 bg-wbk-black text-white space-y-3">
                <div className="flex items-center gap-2 text-wbk-gold text-[10px] font-bold uppercase tracking-[0.2em]">
                  <IconUsers size={15} />
                  <span>Wholesale Portal</span>
                </div>
                <p className="text-xs text-white/75 leading-relaxed">
                  Already have an approved Wall Bed King Trade account? Sign in to access net pricing and container ordering.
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

            {/* Right: Verbatim Application Form */}
            <div className="lg:col-span-7">
              <div className="bg-white p-6 sm:p-10 border border-wbk-lightgrey/80 shadow-xs">
                {submitStatus === "success" ? (
                  <div className="p-6 bg-emerald-50 border border-emerald-200 text-emerald-900 text-center space-y-3">
                    <div className="w-12 h-12 bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center rounded-full">
                      <IconCheck size={24} />
                    </div>
                    <h3 className="font-new-york text-2xl text-emerald-950">
                      {applyDict.successTitle}
                    </h3>
                    <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed max-w-md mx-auto">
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
                      <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs">
                        {errorDetail || applyDict.errorGen}
                      </div>
                    )}

                    {/* Profession Mode Selector inside Form */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-wbk-black mb-2">
                        {dict.profession_popup?.title || "What is your profession?"}
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {PARTNER_ROLES.map((role) => (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => handleSelectProfession(role.id)}
                            className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                              profession === role.id
                                ? "bg-wbk-gold text-wbk-black border-wbk-gold font-bold"
                                : "bg-[#FBF9F8] text-wbk-brown border-wbk-lightgrey hover:border-wbk-black hover:text-wbk-black"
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
                              className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none"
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
                              className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none"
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
                              className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none"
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
                              className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none"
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
                            className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none resize-y"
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
                            className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none resize-y"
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
                            className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none"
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
                                  className={`px-3.5 py-1.5 rounded-full text-xs border cursor-pointer transition-colors ${
                                    formData.interest === opt
                                      ? "bg-wbk-black text-white border-wbk-black font-semibold"
                                      : "bg-[#FBF9F8] text-wbk-black border-wbk-lightgrey hover:border-wbk-black"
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
                              className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none"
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
                              className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none"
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
                              className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none"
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
                              className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none"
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
                                    className={`px-4 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                                      formData.selectedTypeLabel === typeLabel
                                        ? "bg-wbk-black text-white border-wbk-black font-semibold"
                                        : "bg-[#FBF9F8] text-wbk-black border-wbk-lightgrey hover:border-wbk-black"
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
                            className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none"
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
                            className="w-full px-3.5 py-2.5 text-xs border border-wbk-lightgrey focus:border-wbk-black focus:outline-none resize-y"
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
                      <p className="text-[11px] text-center text-wbk-brown">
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
