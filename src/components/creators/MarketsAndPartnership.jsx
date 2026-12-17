"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  IconCheck,
  IconTool,
  IconUsers,
  IconFileDescription,
} from "@tabler/icons-react";
import { Container } from "@/components/ui/Container";
import { useLocale } from "@/context/LocaleContext";
import { getCreatorsContent } from "@/data/creators-i18n";
import { MARKETPLACES, PARTNERSHIP_MODELS } from "./creatorsData";
import {
  WORLD_MAP_VIEWBOX,
  MAP_PINS,
  MAP_DOTS_UK_EU,
  MAP_DOTS_USA,
  MAP_DOTS_REST,
} from "./worldMapDots";

/** Animated scroll-triggered counter for "1,100+" */
function AnimatedCreatorCount() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let rafId;
    const target = 1100;
    const duration = 1500;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView]);

  return (
    <span ref={ref} className="tabular-nums">
      {count.toLocaleString("en-GB")}+
    </span>
  );
}

/**
 * Interactive pin hotspots right on the dotted world map:
 * UK (England), Germany (EU), USA, and Rest of the World.
 * Hovering displays a crisp small white floating box right beside the dot.
 */
const PIN_TOOLTIPS = {
  uk: {
    id: "uk",
    regionGroup: "uk_eu",
    coords: MAP_PINS.london,
    status: "AVAILABLE NOW",
    title: "UK & Ireland",
    note: "Full transforming furniture range shipping directly across the UK & Ireland.",
    dotColor: "#D2AA7C",
    align: "left", // opens left/top-left so it doesn't collide with Germany pin
  },
  de: {
    id: "de",
    regionGroup: "uk_eu",
    coords: MAP_PINS.eu,
    status: "AVAILABLE NOW",
    title: "Germany & European Union",
    note: "Full Wall Bed King range available across Germany and the European Union.",
    dotColor: "#D2AA7C",
    align: "right",
  },
  usa: {
    id: "usa",
    regionGroup: "usa",
    coords: MAP_PINS.usa,
    status: "LIMITED RANGE AVAILABLE",
    title: "USA",
    note: "Selected flagship range available via our dedicated US storefront.",
    dotColor: "#A3A48C",
    align: "right",
  },
  rest: {
    id: "rest",
    regionGroup: "rest",
    coords: MAP_PINS.rest,
    status: "COMING SOON",
    title: "Rest of the world",
    note: "Production scaling to open new international markets.",
    dotColor: "#A5988E",
    align: "left",
  },
};

/**
 * Build a single ultra-fast SVG path string from an array of [x, y] dot coordinates.
 * Renders thousands of crisp round dots as 1 DOM element instead of 2,900+ <circle> nodes!
 */
const buildDotsPath = (pts) => pts.map(([x, y]) => `M${x} ${y}h0.01`).join("");

const PATH_DOTS_REST = buildDotsPath(MAP_DOTS_REST);
const PATH_DOTS_USA = buildDotsPath(MAP_DOTS_USA);
const PATH_DOTS_UK_EU = buildDotsPath(MAP_DOTS_UK_EU);

/**
 * Full-bleed edge-to-edge geographically accurate dotted world map SVG
 * - Smooth fade-in on scroll (viewport once — never fades out!)
 * - Pulsing pins at UK (England), Germany (EU), USA, and Rest of the World
 * - Hovering any pin or region pops a crisp small white card right next to the dot
 * - Zero extra info boxes above or below the map
 */
function FullBleedDottedWorldMap({ tMarkets }) {
  const [hoveredPinId, setHoveredPinId] = useState(null);
  const localizedPins = Object.fromEntries(
    Object.entries(PIN_TOOLTIPS).map(([k, pin]) => [
      k,
      { ...pin, ...(tMarkets?.pins?.[k] || {}) },
    ])
  );
  const activeTooltip = hoveredPinId ? localizedPins[hoveredPinId] : null;
  const activeGroup = activeTooltip ? activeTooltip.regionGroup : null;

  const getOpacity = (groupId) => {
    if (!activeGroup) return 1;
    return activeGroup === groupId ? 1 : 0.3;
  };

  // Convert SVG coordinate to % inside the map wrapper for exact tooltip placement beside the pin
  const getPinPercent = ([x, y]) => ({
    leftPct: ((x + 1) / (WORLD_MAP_VIEWBOX.width + 2)) * 100,
    topPct: ((y + 1) / (WORLD_MAP_VIEWBOX.height + 2)) * 100,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
      onMouseLeave={() => setHoveredPinId(null)}
      className="relative mt-10 w-full px-1 sm:px-4"
    >
      <div className="relative w-full">
        <svg
          viewBox={`-1 -1 ${WORLD_MAP_VIEWBOX.width + 2} ${WORLD_MAP_VIEWBOX.height + 2}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={tMarkets.mapAriaLabel}
        >
          {/* REST OF THE WORLD DOTS (Coming Soon — Warm Stone) */}
          <g
            className="cursor-pointer transition-opacity duration-300"
            style={{ opacity: getOpacity("rest") }}
            onMouseEnter={() => setHoveredPinId("rest")}
          >
            <path
              d={PATH_DOTS_REST}
              fill="none"
              stroke={activeGroup === "rest" ? "#A5988E" : "#D6D0CA"}
              strokeWidth={activeGroup === "rest" ? 0.72 : 0.56}
              strokeLinecap="round"
            />
          </g>

          {/* USA DOTS (Limited Range — Sage #A3A48C) */}
          <g
            className="cursor-pointer transition-opacity duration-300"
            style={{ opacity: getOpacity("usa") }}
            onMouseEnter={() => setHoveredPinId("usa")}
          >
            <rect x="4" y="6" width="35" height="22" fill="transparent" />
            <path
              d={PATH_DOTS_USA}
              fill="none"
              stroke="#8C9074"
              strokeWidth={activeGroup === "usa" ? 0.84 : 0.68}
              strokeLinecap="round"
            />
          </g>

          {/* UK & IRELAND + EU DOTS (Available Now — WBK Gold #D2AA7C) */}
          <g
            className="cursor-pointer transition-opacity duration-300"
            style={{ opacity: getOpacity("uk_eu") }}
            onMouseEnter={() => setHoveredPinId("de")}
          >
            <rect x="56" y="7" width="18" height="16" fill="transparent" />
            <path
              d={PATH_DOTS_UK_EU}
              fill="none"
              stroke="#C4955F"
              strokeWidth={activeGroup === "uk_eu" ? 0.88 : 0.72}
              strokeLinecap="round"
            />
          </g>

          {/* PULSING INTERACTIVE PINS: UK (England), Germany (EU), USA, Rest of World */}
          {Object.values(localizedPins).map((pin) => {
            const [px, py] = pin.coords;
            const isHovered = hoveredPinId === pin.id;
            return (
              <g
                key={pin.id}
                className="cursor-pointer"
                onMouseEnter={(e) => {
                  e.stopPropagation();
                  setHoveredPinId(pin.id);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setHoveredPinId(pin.id);
                }}
              >
                {/* Generous invisible hit circle for effortless hovering */}
                <circle cx={px} cy={py} r="2.4" fill="transparent" />

                {/* Pulsing ring */}
                <circle
                  cx={px}
                  cy={py}
                  r="1.9"
                  fill={pin.dotColor}
                  fillOpacity="0.34"
                >
                  <animate
                    attributeName="r"
                    values="1.0;2.5;1.0"
                    dur="2.6s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="fill-opacity"
                    values="0.45;0.05;0.45"
                    dur="2.6s"
                    repeatCount="indefinite"
                  />
                </circle>

                {/* Crisp center dot */}
                <circle
                  cx={px}
                  cy={py}
                  r={isHovered ? 0.95 : 0.72}
                  fill="#090A0A"
                  stroke="#FFFFFF"
                  strokeWidth="0.3"
                />
              </g>
            );
          })}
        </svg>

        {/* Floating Small White Box Right Beside the Hovered Dot */}
        <AnimatePresence>
          {activeTooltip && (() => {
            const { leftPct, topPct } = getPinPercent(activeTooltip.coords);
            const openLeft = activeTooltip.align === "left";
            return (
              <motion.div
                key={activeTooltip.id}
                initial={{ opacity: 0, scale: 0.94, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 4 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                }}
                className={`pointer-events-none absolute z-30 w-56 -translate-y-1/2 rounded-2xl border border-[#E4E0DE] bg-white px-4 py-3.5 shadow-[0_18px_45px_rgba(9,10,10,0.12)] sm:w-64 ${
                  openLeft
                    ? "-translate-x-[calc(100%+14px)]"
                    : "translate-x-[14px]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: activeTooltip.dotColor }}
                  />
                  <span className="font-poppins text-[9px] font-semibold tracking-[0.2em] text-[#A5988E] uppercase">
                    {activeTooltip.status}
                  </span>
                </div>
                <p className="mt-1 font-new-york text-lg leading-snug font-normal text-[#090A0A]">
                  {activeTooltip.title}
                </p>
                <p className="mt-1 font-poppins text-[11px] leading-relaxed text-[#090A0A]/70">
                  {activeTooltip.note}
                </p>
              </motion.div>
            );
          })()}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

const EXTRA_ICONS = [IconTool, IconUsers, IconFileDescription];

export function MarketsAndPartnership() {
  const { locale } = useLocale();
  const content = getCreatorsContent(locale);
  const [selectedModel, setSelectedModel] = useState(PARTNERSHIP_MODELS[3].id);

  const marketplaces = MARKETPLACES.map((mp) =>
    mp === "Own webstores" ? content.markets.ownWebstores : mp
  );
  const partnershipModels = PARTNERSHIP_MODELS.map((m) => ({
    ...m,
    ...(content.partnership?.models?.[m.id] || {}),
  }));
  const partnershipExtras = content.partnership?.extras || [];

  return (
    <>
      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 7 (PDF Page 7) — WHERE YOUR AUDIENCE CAN BUY
          Seamless #FBF9F8 · full-bleed fade-in map · hover box next to dots
      ═══════════════════════════════════════════════════════════════ */}
      <section
        id="markets"
        className="relative overflow-hidden bg-[#FBF9F8] py-24 sm:py-32"
      >
        <Container>
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7 }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="font-poppins text-[11px] font-semibold tracking-[0.26em] text-[#A5988E] uppercase">
              {content.markets.eyebrow}
            </span>
            <h2 className="mt-4 font-new-york text-4xl leading-[1.06] font-normal tracking-tight text-[#090A0A] sm:text-5xl lg:text-6xl">
              {content.markets.titlePrefix}{" "}
              <span className="italic text-[#A5988E]">
                {content.markets.titleAccent}
              </span>
            </h2>
          </motion.div>
        </Container>

        {/* Full-Width Borderless Vector Dotted Map with Pin Hover Boxes */}
        <FullBleedDottedWorldMap tMarkets={content.markets} />

        {/* Centered Sold Through Marketplaces Strip */}
        <Container>
          <div className="mx-auto mt-10 max-w-5xl text-center">
            <p className="font-poppins text-[11px] font-semibold tracking-[0.24em] text-[#A5988E] uppercase">
              {content.markets.soldThrough}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {marketplaces.map((mp) => (
                <span
                  key={mp}
                  className="rounded-full border border-[#E4E0DE] bg-white px-4 py-1.5 font-poppins text-xs font-medium text-[#090A0A]"
                >
                  {mp}
                </span>
              ))}
              <span className="px-2 font-poppins text-xs italic text-[#A5988E]">
                {content.markets.andOtherMarketplaces}
              </span>
            </div>
          </div>
        </Container>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 8A (PDF Page 8) — THE NEXT CHAPTER NEEDS CREATORS
          Seamless #FBF9F8 · no dividers · large white 1,100+ card on the RIGHT
      ═══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-[#FBF9F8] py-24 sm:py-32">
        <Container className="relative z-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left: Heading & Copy */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <span className="font-poppins text-[11px] font-semibold tracking-[0.26em] text-[#A5988E] uppercase">
                {content.nextChapter.eyebrow}
              </span>
              <h2 className="mt-4 font-new-york text-4xl leading-[1.06] font-normal tracking-tight text-[#090A0A] sm:text-5xl lg:text-6xl">
                {content.nextChapter.titlePrefix}{" "}
                <span className="italic text-[#A5988E]">
                  {content.nextChapter.titleAccent}
                </span>
              </h2>
              <p className="mt-6 max-w-xl font-poppins text-base leading-relaxed text-[#090A0A]/75 sm:text-lg">
                {content.nextChapter.body}
              </p>
            </motion.div>

            {/* Right: Full-Size White 1,100+ Card with Exciting Entrance Animation */}
            <div className="relative lg:col-span-5">
              {/* Subtle expanding architectural gold rings behind right card */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.75 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute -inset-6 rounded-[2.5rem] border border-[#D2AA7C]/25"
              />

              <motion.div
                initial={{ opacity: 0, x: 36, scale: 0.95 }}
                whileInView={{ opacity: 1, x: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full rounded-3xl border border-[#D2AA7C]/50 bg-white p-8 text-center shadow-[0_24px_65px_rgba(9,10,10,0.06)] sm:p-12"
              >
                <p className="font-new-york text-6xl leading-none font-normal text-[#D2AA7C] sm:text-7xl lg:text-[5rem]">
                  <AnimatedCreatorCount />
                </p>
                <p className="mt-4 font-poppins text-sm font-medium tracking-wide text-[#090A0A] sm:text-base">
                  {content.nextChapter.counterCaption}
                </p>
                <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#E4E0DE] bg-[#FBF9F8] px-4 py-1.5 font-poppins text-[11px] text-[#090A0A]/75">
                  <span className="h-2 w-2 rounded-full bg-[#A3A48C]" />
                  {content.nextChapter.counterBadge}
                </div>
              </motion.div>
            </div>
          </div>
        </Container>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 8B (PDF Page 9) — WHAT YOU GET. YOUR WAY. (SEAMLESS #FBF9F8)
      ═══════════════════════════════════════════════════════════════ */}
      <section
        id="partnership"
        className="relative bg-[#FBF9F8] py-24 sm:py-32"
      >
        <Container>
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <span className="font-poppins text-[11px] font-semibold tracking-[0.24em] text-[#A5988E] uppercase">
                {content.partnership.eyebrow}
              </span>
              <h2 className="mt-4 font-new-york text-4xl leading-[1.06] font-normal tracking-tight text-[#090A0A] sm:text-5xl lg:text-6xl">
                {content.partnership.titlePrefix}{" "}
                <span className="italic text-[#A5988E]">
                  {content.partnership.titleAccent}
                </span>
              </h2>

              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {partnershipModels.map((model, idx) => {
                  const active = selectedModel === model.id;
                  return (
                    <motion.button
                      key={model.id}
                      type="button"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: idx * 0.06 }}
                      onClick={() => setSelectedModel(model.id)}
                      className={`group flex flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-300 ${
                        active
                          ? "border-[#D2AA7C] bg-[#FAF5EA] text-[#090A0A] shadow-[0_14px_38px_rgba(210,170,124,0.16)]"
                          : "border-[#E4E0DE] bg-white text-[#090A0A] hover:border-[#D2AA7C]/70"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-new-york text-2xl font-normal">
                            {model.title}
                          </h3>
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                              active
                                ? "bg-[#D2AA7C] text-white"
                                : "border border-[#E4E0DE] text-transparent"
                            }`}
                          >
                            <IconCheck size={14} stroke={2.5} />
                          </span>
                        </div>
                        <p className="mt-2.5 font-poppins text-sm leading-relaxed text-[#090A0A]/75">
                          {model.description}
                        </p>
                      </div>

                      <p
                        className={`mt-4 border-t pt-3.5 font-poppins text-xs leading-relaxed ${
                          active
                            ? "border-[#D2AA7C]/35 text-[#090A0A]/80"
                            : "border-[#E4E0DE] text-[#A5988E]"
                        }`}
                      >
                        {model.highlight}
                      </p>
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-8 space-y-3 rounded-3xl border border-[#E4E0DE] bg-white p-6 sm:p-7">
                {partnershipExtras.map((extra, idx) => {
                  const Icon = EXTRA_ICONS[idx] || IconCheck;
                  return (
                    <div
                      key={extra.title}
                      className="flex items-start gap-3.5 border-b border-[#E4E0DE]/70 pb-3.5 last:border-b-0 last:pb-0"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FAF5EA] text-[#D2AA7C]">
                        <Icon size={16} stroke={1.8} />
                      </span>
                      <p className="font-poppins text-sm leading-relaxed text-[#090A0A]/80">
                        <strong className="font-semibold text-[#090A0A]">
                          {extra.title}:
                        </strong>{" "}
                        {extra.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="overflow-hidden rounded-3xl border border-[#E4E0DE] bg-white p-3 shadow-[0_22px_60px_rgba(9,10,10,0.06)]">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#F4F2F0]">
                  <Image
                    src="/images/trade-pro/14.webp"
                    alt={content.partnership.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-center"
                  />
                  <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/60 bg-white/92 p-4 text-[#090A0A] backdrop-blur-md">
                    <p className="font-poppins text-[10px] font-semibold tracking-[0.2em] text-[#D2AA7C] uppercase">
                      {content.partnership.cardBadge}
                    </p>
                    <p className="mt-1 font-new-york text-lg leading-snug font-normal text-[#090A0A]">
                      {content.partnership.cardCaption}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
