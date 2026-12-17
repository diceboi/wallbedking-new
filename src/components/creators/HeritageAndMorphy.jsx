"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  AnimatePresence,
} from "framer-motion";
import { IconCertificate } from "@tabler/icons-react";
import { Container } from "@/components/ui/Container";
import { useLocale } from "@/context/LocaleContext";
import { getCreatorsContent } from "@/data/creators-i18n";
import { SIZEFLEX_STEPS, TYPEFLEX_FORMS } from "./creatorsData";

/**
 * Light-mode architectural engineering SVG for SizeFlex:
 * - BLACK (#090A0A) = Fixed Core Parts that NEVER change (4 corners, pivot brackets, legs)
 * - GOLD (#D2AA7C)  = Modular Parts that SWAP to change bed width/length
 * - Twin mode ("twin") displays TWO modular frames joined side-by-side (e.g. 2x90 / 2x100 = 180-200cm)
 */
function SizeFlexSchematic({ mode, tSizeFlex }) {
  if (mode === "exploded") {
    return (
      <div className="relative flex w-full flex-col items-center justify-center bg-white px-4 py-4 sm:px-6 sm:py-5">
        <div className="relative aspect-[16/9] w-full max-w-[600px]">
          <Image
            src="/images/creators/sizeflex-modular.webp"
            alt={tSizeFlex.explodedAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 620px"
            className="object-contain object-center"
            priority
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-5 border-t border-[#E4E0DE] pt-3 font-poppins text-[11px] text-[#090A0A]/75">
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-[#090A0A]" />
            <strong className="font-semibold text-[#090A0A]">
              {tSizeFlex.legendStaysSameLabel}
            </strong>{" "}
            {tSizeFlex.legendStaysSameExploded}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-[#4A5BBF]" />
            <strong className="font-semibold text-[#090A0A]">
              {tSizeFlex.legendSwapsLabel}
            </strong>{" "}
            {tSizeFlex.legendSwapsExploded}
          </span>
        </div>
      </div>
    );
  }

  const isTwin = mode === "twin";
  const isDouble = mode === "double";
  const frameW = isDouble ? 176 : 114;
  const singleX = (420 - frameW) / 2;

  const renderCornerBrackets = (left, top, right, bottom) => (
    <g stroke="#090A0A" strokeWidth="4.5" strokeLinecap="square" fill="none">
      <path d={`M ${left} ${top + 22} L ${left} ${top} L ${left + 22} ${top}`} />
      <rect x={left - 5} y={top + 8} width="6" height="22" rx="1.5" fill="#090A0A" stroke="none" />
      <path d={`M ${right - 22} ${top} L ${right} ${top} L ${right} ${top + 22}`} />
      <rect x={right - 1} y={top + 8} width="6" height="22" rx="1.5" fill="#090A0A" stroke="none" />
      <path d={`M ${left} ${bottom - 22} L ${left} ${bottom} L ${left + 22} ${bottom}`} />
      <circle cx={left} cy={bottom} r="4" fill="#090A0A" stroke="none" />
      <path d={`M ${right - 22} ${bottom} L ${right} ${bottom} L ${right} ${bottom - 22}`} />
      <circle cx={right} cy={bottom} r="4" fill="#090A0A" stroke="none" />
    </g>
  );

  const renderSlats = (left, width, count = 8) =>
    Array.from({ length: count }).map((_, i) => (
      <rect
        key={i}
        x={left + 8}
        y={58 + i * 18.5}
        width={width - 16}
        height="7"
        rx="1.5"
        fill="#E9D8C0"
        stroke="#D2AA7C"
        strokeWidth="0.6"
      />
    ));

  return (
    <div className="relative flex w-full flex-col items-center justify-center bg-white px-4 py-4 sm:px-6 sm:py-5">
      <svg
        viewBox="0 0 420 265"
        className="h-56 w-full max-w-[540px] sm:h-64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="wbkLightGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="rgba(165,152,142,0.14)"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect width="420" height="265" rx="14" fill="url(#wbkLightGrid)" />

        {isTwin ? (
          <motion.g
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
          >
            <line x1="68" y1="22" x2="352" y2="22" stroke="#D2AA7C" strokeWidth="1.2" strokeDasharray="3 3" />
            <text
              x="210"
              y="16"
              textAnchor="middle"
              fill="#090A0A"
              fontSize="9.5"
              fontWeight="600"
              fontFamily="Poppins, sans-serif"
              letterSpacing="1.3"
            >
              {tSizeFlex.svgTwinHeader}
            </text>

            <rect
              x="68"
              y="42"
              width="136"
              height="174"
              rx="3"
              fill="rgba(251,249,248,0.85)"
              stroke="#D2AA7C"
              strokeWidth="3"
            />
            {renderSlats(68, 136)}

            <rect
              x="216"
              y="42"
              width="136"
              height="174"
              rx="3"
              fill="rgba(251,249,248,0.85)"
              stroke="#D2AA7C"
              strokeWidth="3"
            />
            {renderSlats(216, 136)}

            {[62, 129, 196].map((cy) => (
              <g key={cy}>
                <rect x="200" y={cy - 5} width="20" height="10" rx="2" fill="#D2AA7C" />
                <circle cx="204" cy={cy} r="1.7" fill="#090A0A" />
                <circle cx="216" cy={cy} r="1.7" fill="#090A0A" />
              </g>
            ))}

            {renderCornerBrackets(68, 42, 352, 216)}

            <text
              x="136"
              y="238"
              textAnchor="middle"
              fill="#A5988E"
              fontSize="9"
              fontWeight="600"
              fontFamily="Poppins, sans-serif"
              letterSpacing="1"
            >
              {tSizeFlex.svgFrameA}
            </text>
            <text
              x="284"
              y="238"
              textAnchor="middle"
              fill="#A5988E"
              fontSize="9"
              fontWeight="600"
              fontFamily="Poppins, sans-serif"
              letterSpacing="1"
            >
              {tSizeFlex.svgFrameB}
            </text>
            <text
              x="210"
              y="254"
              textAnchor="middle"
              fill="#D2AA7C"
              fontSize="8.5"
              fontWeight="600"
              fontFamily="Poppins, sans-serif"
              letterSpacing="1.2"
            >
              {tSizeFlex.svgTwinFooter}
            </text>
          </motion.g>
        ) : (
          <motion.g
            key={mode}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            <line
              x1={singleX}
              y1="22"
              x2={singleX + frameW}
              y2="22"
              stroke="#D2AA7C"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <text
              x="210"
              y="16"
              textAnchor="middle"
              fill="#090A0A"
              fontSize="9.5"
              fontWeight="600"
              fontFamily="Poppins, sans-serif"
              letterSpacing="1.3"
            >
              {isDouble
                ? tSizeFlex.svgDoubleHeader
                : tSizeFlex.svgSingleHeader}
            </text>

            <rect
              x={singleX}
              y="42"
              width={frameW}
              height="174"
              rx="3"
              fill="rgba(251,249,248,0.85)"
              stroke="#D2AA7C"
              strokeWidth="3.2"
            />

            {renderSlats(singleX, frameW)}

            {isDouble && (
              <g>
                <line x1="210" y1="42" x2="210" y2="216" stroke="#D2AA7C" strokeWidth="3.5" />
                <rect x="200" y="38" width="20" height="8" rx="1.5" fill="#D2AA7C" />
                <rect x="200" y="212" width="20" height="8" rx="1.5" fill="#D2AA7C" />
              </g>
            )}

            {renderCornerBrackets(singleX, 42, singleX + frameW, 216)}

            <text
              x="210"
              y="244"
              textAnchor="middle"
              fill="#A5988E"
              fontSize="9"
              fontWeight="600"
              fontFamily="Poppins, sans-serif"
              letterSpacing="1.2"
            >
              {isDouble
                ? tSizeFlex.svgDoubleFooter
                : tSizeFlex.svgSingleFooter}
            </text>
          </motion.g>
        )}
      </svg>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-5 border-t border-[#E4E0DE] pt-3 font-poppins text-[11px] text-[#090A0A]/75">
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-[#090A0A]" />
          <strong className="font-semibold text-[#090A0A]">
            {tSizeFlex.legendStaysSameLabel}
          </strong>{" "}
          {tSizeFlex.legendStaysSameDiagram}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-[#D2AA7C]" />
          <strong className="font-semibold text-[#090A0A]">
            {tSizeFlex.legendSwapsLabel}
          </strong>{" "}
          {tSizeFlex.legendSwapsDiagram}
        </span>
      </div>
    </div>
  );
}

export function HeritageAndMorphy() {
  const { locale } = useLocale();
  const content = getCreatorsContent(locale);
  const sizeFlexSteps = SIZEFLEX_STEPS.map((st) => ({
    ...st,
    ...(content.sizeFlex?.steps?.[st.id] || {}),
  }));
  const typeFlexForms = TYPEFLEX_FORMS.map((form) => ({
    ...form,
    ...(content.typeFlex?.forms?.[form.id] || {}),
  }));

  // Chapter 3 parallax "2012" watermark
  const originRef = useRef(null);
  const { scrollYProgress: originProgress } = useScroll({
    target: originRef,
    offset: ["start end", "end start"],
  });
  const yearY = useTransform(originProgress, [0, 1], [-70, 90]);
  const photoY = useTransform(originProgress, [0, 1], [32, -32]);

  // Chapter 4A — SizeFlex centered scroll-driven stage (with dwell delay 0.78 -> 1.00)
  const sizeFlexRef = useRef(null);
  const { scrollYProgress: sizeFlexProgress } = useScroll({
    target: sizeFlexRef,
    offset: ["start start", "end end"],
  });
  const [activeSizeStep, setActiveSizeStep] = useState(0);

  useMotionValueEvent(sizeFlexProgress, "change", (latest) => {
    const normalized = Math.min(0.999, Math.max(0, latest / 0.78));
    const idx = Math.min(
      SIZEFLEX_STEPS.length - 1,
      Math.floor(normalized * SIZEFLEX_STEPS.length)
    );
    setActiveSizeStep(idx);
  });

  // Chapter 4B — TypeFlex centered scroll-driven stage (with dwell delay 0.80 -> 1.00)
  const typeFlexRef = useRef(null);
  const { scrollYProgress: typeFlexProgress } = useScroll({
    target: typeFlexRef,
    offset: ["start start", "end end"],
  });
  const [activeTypeStep, setActiveTypeStep] = useState(0);

  useMotionValueEvent(typeFlexProgress, "change", (latest) => {
    const normalized = Math.min(0.999, Math.max(0, latest / 0.8));
    const idx = Math.min(
      TYPEFLEX_FORMS.length - 1,
      Math.floor(normalized * TYPEFLEX_FORMS.length)
    );
    setActiveTypeStep(idx);
  });

  const currentSize = sizeFlexSteps[activeSizeStep] || sizeFlexSteps[0];
  const currentType = typeFlexForms[activeTypeStep] || typeFlexForms[0];

  return (
    <>
      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 3 (PDF Page 3) — 2012 HERITAGE / ORIGIN
      ═══════════════════════════════════════════════════════════════ */}
      <section
        id="origin"
        ref={originRef}
        className="relative overflow-hidden bg-[#FBF9F8] py-24 sm:py-32 lg:py-40"
      >
        <motion.div
          style={{ y: yearY }}
          aria-hidden="true"
          className="pointer-events-none absolute top-6 -left-6 select-none font-new-york text-[34vw] leading-none font-normal tracking-tighter text-[#D2AA7C]/[0.14] sm:top-10 sm:text-[26vw] lg:text-[22vw]"
        >
          2012
        </motion.div>

        <Container className="relative z-10">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.75 }}
              className="lg:col-span-6"
            >
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#E4E0DE] bg-white px-4 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D2AA7C]" />
                <span className="font-poppins text-[11px] font-semibold tracking-[0.22em] text-[#090A0A] uppercase">
                  {content.origin.badge}
                </span>
              </div>

              <h2 className="mt-6 font-new-york text-4xl leading-[1.06] font-normal tracking-tight text-[#090A0A] sm:text-5xl lg:text-6xl">
                {content.origin.titlePrefix}{" "}
                <span className="italic text-[#A5988E]">
                  {content.origin.titleAccent}
                </span>
              </h2>

              <p className="mt-6 max-w-xl font-poppins text-base leading-relaxed text-[#090A0A]/75 sm:text-lg">
                {content.origin.body}
              </p>
            </motion.div>

            <motion.div style={{ y: photoY }} className="relative lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#F4F2F0]">
                <Image
                  src="/images/trade-pro/piston.webp"
                  alt={content.origin.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover object-center"
                />
              </div>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 4A (PDF Page 4) — MEET MORPHY: SIZEFLEX
          Centered morphing visual in the middle + 4 compact blocks underneath
      ═══════════════════════════════════════════════════════════════ */}
      <section
        id="morphy"
        ref={sizeFlexRef}
        className="relative bg-[#FBF9F8] lg:h-[360vh]"
      >
        <div className="py-20 lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:items-center lg:py-8">
          <Container className="w-full">
            {/* Centered Heading + Patent Pill */}
            <div className="mx-auto max-w-3xl text-center">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <span className="font-poppins text-[11px] font-semibold tracking-[0.24em] text-[#A5988E] uppercase">
                  {content.sizeFlex.eyebrow}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D2AA7C]/50 bg-[#FAF5EA] px-3 py-1 font-poppins text-[10px] font-semibold tracking-[0.14em] text-[#090A0A]">
                  <IconCertificate size={13} className="text-[#D2AA7C]" />
                  {content.sizeFlex.patentBadge}
                </span>
              </div>

              <h2 className="mt-3 font-new-york text-4xl leading-[1.05] font-normal tracking-tight text-[#090A0A] sm:text-5xl">
                {content.sizeFlex.titlePrefix}{" "}
                <span className="italic text-[#A5988E]">
                  {content.sizeFlex.titleAccent}
                </span>
              </h2>
              <p className="mx-auto mt-2.5 max-w-2xl font-poppins text-xs leading-relaxed text-[#090A0A]/70 sm:text-sm">
                {content.sizeFlex.subtitle}
              </p>
            </div>

            {/* Centered Visual Stage */}
            <div className="mx-auto mt-6 max-w-3xl overflow-hidden rounded-3xl border border-[#E4E0DE] bg-white shadow-[0_18px_50px_rgba(9,10,10,0.05)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSize.mode}
                  initial={{ opacity: 0.15, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.15, scale: 1.015 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                >
                  <SizeFlexSchematic
                    mode={currentSize.mode}
                    tSizeFlex={content.sizeFlex}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* 4 Compact Horizontal Blocks Underneath */}
            <div className="mx-auto mt-5 grid max-w-5xl grid-cols-2 gap-3 lg:grid-cols-4">
              {sizeFlexSteps.map((st, idx) => {
                const isActive = idx === activeSizeStep;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveSizeStep(idx)}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition-all duration-300 ${
                      isActive
                        ? "border-[#D2AA7C] bg-white shadow-[0_12px_32px_rgba(210,170,124,0.14)]"
                        : "border-[#E4E0DE]/80 bg-white/60 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-new-york text-lg font-normal text-[#D2AA7C]">
                        {st.step}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full transition-colors ${
                          isActive ? "bg-[#D2AA7C]" : "bg-[#E4E0DE]"
                        }`}
                      />
                    </div>
                    <p className="mt-1 font-poppins text-[10px] font-semibold tracking-[0.16em] text-[#A5988E] uppercase">
                      {st.code}
                    </p>
                    <p className="mt-1 font-new-york text-base leading-snug font-normal text-[#090A0A]">
                      {st.title}
                    </p>
                    <p className="mt-1.5 hidden font-poppins text-[11px] leading-relaxed text-[#090A0A]/65 sm:block">
                      {st.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </Container>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 4B — TYPEFLEX: EVERY BED & SOFA FROM ONE FRAME
          Centered morphing studio image in the middle + 6 compact blocks underneath
      ═══════════════════════════════════════════════════════════════ */}
      <section
        ref={typeFlexRef}
        className="relative bg-[#FBF9F8] lg:h-[420vh]"
      >
        <div className="py-20 lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:items-center lg:py-8">
          <Container className="w-full">
            {/* Centered Heading */}
            <div className="mx-auto max-w-3xl text-center">
              <span className="font-poppins text-[11px] font-semibold tracking-[0.24em] text-[#A5988E] uppercase">
                {content.typeFlex.eyebrowPrefix} ({currentType.step} / 06)
              </span>
              <h3 className="mt-2.5 font-new-york text-4xl leading-[1.06] font-normal tracking-tight text-[#090A0A] sm:text-5xl">
                {content.typeFlex.titlePrefix}{" "}
                <span className="italic text-[#A5988E]">
                  {content.typeFlex.titleAccent}
                </span>
              </h3>
            </div>

            {/* Centered Pure-White Studio Morph Stage */}
            <div className="mx-auto mt-6 max-w-3xl overflow-hidden rounded-3xl border border-[#E4E0DE] bg-white px-5 pt-5 pb-5 shadow-[0_18px_50px_rgba(9,10,10,0.05)] sm:px-8 sm:pt-6">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-white">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentType.image}
                    initial={{ opacity: 0, scale: 0.96, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 1.03, y: -10 }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={currentType.image}
                      alt={currentType.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 680px"
                      className="object-contain object-center"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-3 border-t border-[#E4E0DE]/80 pt-3 text-center">
                <p className="font-new-york text-xl font-normal text-[#090A0A]">
                  {currentType.title}
                </p>
                <p className="mx-auto mt-1 max-w-xl font-poppins text-xs leading-relaxed text-[#090A0A]/65">
                  {currentType.description}
                </p>
              </div>
            </div>

            {/* 6 Compact Horizontal Blocks Underneath */}
            <div className="mx-auto mt-5 grid max-w-6xl grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {typeFlexForms.map((form, idx) => {
                const isActive = idx === activeTypeStep;
                return (
                  <button
                    key={form.id}
                    type="button"
                    onClick={() => setActiveTypeStep(idx)}
                    className={`cursor-pointer rounded-2xl border p-3.5 text-left transition-all duration-300 ${
                      isActive
                        ? "border-[#D2AA7C] bg-white shadow-[0_12px_30px_rgba(210,170,124,0.15)]"
                        : "border-[#E4E0DE]/80 bg-white/60 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-new-york text-base font-normal text-[#D2AA7C]">
                        {form.step}
                      </span>
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-colors ${
                          isActive ? "bg-[#D2AA7C]" : "bg-[#E4E0DE]"
                        }`}
                      />
                    </div>
                    <p className="mt-1 font-poppins text-[9px] font-semibold tracking-[0.16em] text-[#A5988E] uppercase">
                      {form.tag}
                    </p>
                    <p className="mt-1 font-new-york text-sm leading-snug font-normal text-[#090A0A]">
                      {form.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </Container>
        </div>
      </section>
    </>
  );
}
