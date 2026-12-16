"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { IconMusic } from "@tabler/icons-react";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/context/LocaleContext";

/** Delicate pulsing 3-arc sound wave SVG in WBK champagne gold */
function SoundWaveArcs({ flip = false, delayOffset = 0 }) {
  return (
    <svg
      viewBox="0 0 56 56"
      fill="none"
      className={`w-12 h-12 sm:w-14 sm:h-14 md:w-18 md:h-18 ${flip ? "rotate-250" : ""}`}
      aria-hidden="true"
    >
      {[
        { d: "M34 42 C24 38, 18 28, 22 18", delay: 0 + delayOffset },
        { d: "M31 48 C17 42, 10 27, 15 13", delay: 0.32 + delayOffset },
        { d: "M28 53 C10 46, 2 26, 9 8", delay: 0.64 + delayOffset },
      ].map((arc, idx) => (
        <motion.path
          key={idx}
          d={arc.d}
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          initial={{ opacity: 0.15, scale: 0.94 }}
          animate={{
            opacity: [0.12, 0.95, 0.12],
            scale: [0.95, 1.04, 0.95],
          }}
          transition={{
            duration: 2.2,
            delay: arc.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ transformOrigin: "36px 36px" }}
        />
      ))}
    </svg>
  );
}

/** Crisp single eighth-note icon */
function EighthNoteIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="9" cy="18" r="3" />
      <path d="M12 18V5l7 2v3l-7-2" />
    </svg>
  );
}

const NEW_PRODUCT_COPY = {
  en: {
    marqueePrefix: "NEW PRODUCTS",
    inJanuary: "in January",
    subtitle: "Smart Tables · Moonchair · Acoustic Pods",
    cta: "Explore New Products",
  },
  us: {
    marqueePrefix: "NEW PRODUCTS",
    inJanuary: "in January",
    subtitle: "Smart Tables · Moonchair · Acoustic Pods",
    cta: "Explore New Products",
  },
  de: {
    marqueePrefix: "NEUE PRODUKTE",
    inJanuary: "im Januar",
    subtitle: "Smarte Tische · Moonchair · Akustikkabinen",
    cta: "Neue Produkte entdecken",
  },
  fr: {
    marqueePrefix: "NOUVEAUX PRODUITS",
    inJanuary: "en janvier",
    subtitle: "Tables Intelligentes · Moonchair · Cabines Acoustiques",
    cta: "Découvrir les nouveautés",
  },
  es: {
    marqueePrefix: "NUEVOS PRODUCTOS",
    inJanuary: "en enero",
    subtitle: "Mesas Inteligentes · Moonchair · Cabinas Acústicas",
    cta: "Explorar nuevos productos",
  },
  it: {
    marqueePrefix: "NUOVI PRODOTTI",
    inJanuary: "a gennaio",
    subtitle: "Tavoli Intelligenti · Moonchair · Cabine Acustiche",
    cta: "Scopri le novità",
  },
  por: {
    marqueePrefix: "NOVOS PRODUTOS",
    inJanuary: "em janeiro",
    subtitle: "Mesas Inteligentes · Moonchair · Cabines Acústicas",
    cta: "Explorar novidades",
  },
};

export function NewProductSection() {
  const { t, localizedHref, locale } = useLocale();
  const copy = NEW_PRODUCT_COPY[locale] || NEW_PRODUCT_COPY.en;

  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Pronounced opposing scroll parallax (contained within section overflow-hidden)
  const moonchairScrollY = useTransform(scrollYProgress, [0, 1], [85, -105]);
  const leftTableScrollY = useTransform(scrollYProgress, [0, 1], [-110, 130]);
  const rightPodScrollY = useTransform(scrollYProgress, [0, 1], [-95, 115]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-14 sm:py-20 md:py-32 bg-white overflow-hidden flex flex-col items-center justify-between"
    >
      {/* Warm radial spotlight background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(210,170,124,0.18)_20%,transparent_80%)] pointer-events-none z-0" />

      {/* ── Background Infinite Loop Marquee (Text Layer) ── */}
      <div className="absolute inset-x-0 top-3 sm:top-6 md:top-20 z-0 pointer-events-none overflow-hidden h-[100px] sm:h-[130px] md:h-[200px] flex items-center opacity-40 md:opacity-100">
        <div className="absolute w-[200%] flex whitespace-nowrap">
          <motion.div
            animate={{ x: ["-50%", "0%"] }}
            transition={{ ease: "linear", duration: 25, repeat: Infinity }}
            className="flex whitespace-nowrap text-3xl sm:text-5xl md:text-[5vw] uppercase tracking-[0em] text-wbk-black select-none"
          >
            <span className="mx-8 md:mx-16 font-poppins font-black">
              {copy.marqueePrefix}
            </span>
            <span className="mx-8 md:mx-16 font-new-york">
              {copy.inJanuary}
            </span>
            <span className="mx-8 md:mx-16 font-poppins font-black">
              {copy.marqueePrefix}
            </span>
            <span className="mx-8 md:mx-16 font-new-york">
              {copy.inJanuary}
            </span>
          </motion.div>
          <motion.div
            animate={{ x: ["-50%", "0%"] }}
            transition={{ ease: "linear", duration: 25, repeat: Infinity }}
            className="flex whitespace-nowrap text-3xl sm:text-5xl md:text-[5vw] uppercase tracking-[0em] text-[#E4E0DE]/45 select-none"
          >
            <span className="mx-8 md:mx-16 font-poppins font-black">
              {copy.marqueePrefix}
            </span>
            <span className="mx-8 md:mx-16 font-new-york">
              {copy.inJanuary}
            </span>
            <span className="mx-8 md:mx-16 font-poppins font-black">
              {copy.marqueePrefix}
            </span>
            <span className="mx-8 md:mx-16 font-new-york">
              {copy.inJanuary}
            </span>
          </motion.div>
        </div>
      </div>

      {/* ── Main Composition Container ── */}
      <div className="relative w-full max-w-7xl flex flex-col items-center justify-center px-4">
        {/* 1. Left Background: Smart Table (Moves gently DOWN on scroll + Floating) */}
        <motion.div
          style={{ y: leftTableScrollY }}
          className="absolute left-[-12%] sm:left-[-14%] md:left-[-16%] w-[150px] sm:w-[240px] md:w-[460px] aspect-[4/3] pointer-events-none z-10"
        >
          <motion.div
            animate={{ y: [12, -12, 12] }}
            transition={{ duration: 7.5, ease: "easeInOut", repeat: Infinity }}
            className="w-full h-full blur-[2px] md:blur-[3px] opacity-50 md:opacity-65 -rotate-6"
          >
            <img
              src="/images/homepage-new-products/smart-table.webp"
              alt="WallBedKing Smart Transforming Table"
              className="w-full h-full object-contain"
            />
          </motion.div>
        </motion.div>

        {/* 2. Right Background: Sileopod Acoustic Pod (Moves gently DOWN on scroll + Floating) */}
        <motion.div
          style={{ y: rightPodScrollY }}
          className="absolute right-[-10%] sm:right-[-12%] md:right-[-14%] w-[140px] sm:w-[220px] md:w-[420px] aspect-[3/4] pointer-events-none z-10"
        >
          <motion.div
            animate={{ y: [-12, 12, -12] }}
            transition={{ duration: 6.5, ease: "easeInOut", repeat: Infinity }}
            className="w-full h-full blur-[2px] md:blur-[3px] opacity-50 md:opacity-65 rotate-6"
          >
            <img
              src="/images/homepage-new-products/silepod.webp"
              alt="WallBedKing Sileopod Acoustic Pod"
              className="w-full h-full object-contain"
            />
          </motion.div>
        </motion.div>

        {/* 3. Center Foreground: Moonchair (Moves gently UP on scroll + Floating) + Musical Audio Animations */}
        <motion.div
          style={{ y: moonchairScrollY }}
          className="relative w-full max-w-[230px] sm:max-w-[310px] md:max-w-[520px] aspect-[4/4.3] z-20 flex items-center justify-center"
        >
          <motion.div
            animate={{ y: [6, -6, 6] }}
            transition={{ duration: 5.5, ease: "easeInOut", repeat: Infinity }}
            className="relative w-full h-full"
          >
            <img
              src="/images/homepage-new-products/moonchair.webp"
              alt="WallBedKing Moonchair"
              className="w-full h-full object-contain drop-shadow-2xl"
            />

            {/* Top-Left Sound Wave Arcs (bal felül, Moonchair-en belül) */}
            <div className="pointer-events-none absolute top-[18%] left-[18%] z-30 rotate-45">
              <SoundWaveArcs delayOffset={0} />
            </div>

            {/* Bottom-Right Sound Wave Arcs (jobb alul, Moonchair-en belül) */}
            <div className="pointer-events-none absolute bottom-[30%] right-[15%] z-30">
              <SoundWaveArcs flip delayOffset={0.45} />
            </div>

            {/* Rocking Musical Note 1 — Top Left */}
            <motion.div
              aria-hidden="true"
              animate={{
                rotate: [-16, 14, -16],
                y: [4, -7, 4],
                opacity: [0.55, 1, 0.55],
              }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute top-[12%] -left-5 sm:top-[15%] sm:-left-7 md:top-[16%] md:-left-6 z-30 text-[#D2AA7C]"
            >
              <IconMusic
                className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8"
                stroke={1.9}
              />
            </motion.div>

            {/* Rocking Musical Note 2 — Upper Left Accent */}
            <motion.div
              aria-hidden="true"
              animate={{
                rotate: [14, -14, 14],
                y: [-4, 6, -4],
                opacity: [0.45, 0.9, 0.45],
              }}
              transition={{
                duration: 4.1,
                delay: 0.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute -top-3 left-[16%] sm:-top-2 sm:left-[18%] z-30 text-[#A5988E]"
            >
              <EighthNoteIcon className="w-6 h-6 sm:w-8 sm:h-8" />
            </motion.div>

            {/* Rocking Musical Note 3 — Lower Right */}
            <motion.div
              aria-hidden="true"
              animate={{
                rotate: [15, -16, 15],
                y: [5, -6, 5],
                opacity: [0.55, 1, 0.55],
              }}
              transition={{
                duration: 3.7,
                delay: 0.3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute bottom-[30%] -right-5 sm:bottom-[31%] sm:-right-7 md:bottom-[32%] md:-right-6 z-30 text-[#D2AA7C]"
            >
              <IconMusic
                className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8"
                stroke={1.9}
              />
            </motion.div>

            {/* Rocking Musical Note 4 — Bottom Right Accent */}
            <motion.div
              aria-hidden="true"
              animate={{
                rotate: [-14, 16, -14],
                y: [-5, 5, -5],
                opacity: [0.45, 0.9, 0.45],
              }}
              transition={{
                duration: 4.3,
                delay: 0.9,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute bottom-[9%] right-[10%] sm:bottom-[10%] sm:right-[12%] z-30 text-[#A5988E]"
            >
              <EighthNoteIcon className="w-3.5 h-3.5 sm:w-6 sm:h-6 md:w-7 md:h-7" />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* ── Colors Swatches & Action CTA Container ── */}
      <div className="relative z-30 flex flex-col items-center justify-center text-center gap-4 w-full max-w-lg px-4 mt-8 md:mt-12">
        {/* Retained Color Swatches (without floating white cards or size selector) */}
        <div className="flex items-center justify-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-wbk-brown">
            {t("product.colors", "Colors:")}
          </span>
          <div className="flex items-center gap-1.5">
            {["#A5988E", "#D2AA7C", "#E4E0DE", "#090A0A"].map((color, idx) => (
              <span
                key={idx}
                className="inline-block h-3.5 w-3.5 rounded-full border border-wbk-lightgrey shadow-2xs"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-wbk-brown">
          {copy.subtitle}
        </p>

        <Button
          as="link"
          href={localizedHref("/products?tag=new")}
          variant="primary"
          size="md"
          className="w-full sm:w-auto text-center justify-center bg-wbk-green hover:bg-wbk-black border-wbk-green hover:border-wbk-black text-xs font-semibold uppercase tracking-wider py-3.5 px-8 shadow-sm"
        >
          {copy.cta}
        </Button>
      </div>
    </section>
  );
}
