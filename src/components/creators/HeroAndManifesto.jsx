"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from "framer-motion";
import { IconArrowDown } from "@tabler/icons-react";
import { Container } from "@/components/ui/Container";
import { useLocale } from "@/context/LocaleContext";
import { getCreatorsContent } from "@/data/creators-i18n";
import { HERO_PILLARS } from "./creatorsData";

const HERO_CARD_LAYOUT = [
  {
    posClass:
      "top-[6%] left-[3%] w-[38vw] max-w-[235px] sm:top-[8%] sm:left-[5%] md:w-[22vw] md:max-w-[265px] lg:left-[6%]",
    aspectClass: "aspect-[4/5]",
    enterFrom: { x: -45, y: -30, rotate: -3 },
    floatY: [-8, 10, -8],
    floatX: [-4, 6, -4],
    duration: 9.5,
    parallax: -90,
  },
  {
    posClass:
      "top-[7%] right-[3%] w-[38vw] max-w-[245px] sm:top-[6%] sm:right-[5%] md:w-[23vw] md:max-w-[280px] lg:right-[6%]",
    aspectClass: "aspect-[4/5]",
    enterFrom: { x: 45, y: -30, rotate: 3 },
    floatY: [10, -10, 10],
    floatX: [5, -5, 5],
    duration: 11,
    parallax: -55,
  },
  {
    posClass:
      "bottom-[6%] left-[5%] w-[36vw] max-w-[220px] sm:bottom-[7%] sm:left-[9%] md:w-[20vw] md:max-w-[245px] lg:left-[11%]",
    aspectClass: "aspect-[4/4.6]",
    enterFrom: { x: -40, y: 40, rotate: 2 },
    floatY: [9, -9, 9],
    floatX: [-5, 4, -5],
    duration: 10.5,
    parallax: 75,
  },
  {
    posClass:
      "bottom-[5%] right-[5%] w-[36vw] max-w-[225px] sm:bottom-[6%] sm:right-[9%] md:w-[21vw] md:max-w-[255px] lg:right-[10%]",
    aspectClass: "aspect-[4/4.6]",
    enterFrom: { x: 40, y: 40, rotate: -2 },
    floatY: [-9, 9, -9],
    floatX: [4, -6, 4],
    duration: 12,
    parallax: 95,
  },
];

function FloatingHeroBackdropCard({ item, index, scrollYProgress, localizedHref }) {
  const layout = HERO_CARD_LAYOUT[index] || HERO_CARD_LAYOUT[0];
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, layout.parallax]);

  return (
    <motion.div
      style={{ y: parallaxY }}
      initial={{
        opacity: 0,
        x: layout.enterFrom.x,
        y: layout.enterFrom.y,
        scale: 0.9,
        rotate: layout.enterFrom.rotate,
      }}
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        rotate: 0,
      }}
      transition={{
        duration: 1.05,
        delay: 0.14 * index + 0.15,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`pointer-events-auto absolute ${layout.posClass}`}
    >
      <motion.div
        animate={{
          y: layout.floatY,
          x: layout.floatX,
        }}
        transition={{
          duration: layout.duration,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <Link
          href={localizedHref(item.href)}
          className="group relative block overflow-hidden rounded-2xl border border-[#E4E0DE]/85 bg-white shadow-[0_18px_48px_rgba(9,10,10,0.08)] transition-all duration-500 hover:border-[#D2AA7C] hover:shadow-[0_24px_60px_rgba(9,10,10,0.13)]"
        >
          <div
            className={`relative ${layout.aspectClass} w-full overflow-hidden bg-[#F4F2F0]`}
          >
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes="(max-width: 768px) 40vw, 24vw"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090A0A]/45 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-75" />
            <div className="absolute top-3 left-3">
              <span className="rounded-full bg-white/90 px-2.5 py-0.5 font-poppins text-[9px] font-semibold tracking-[0.22em] text-[#090A0A] backdrop-blur-md sm:text-[10px]">
                {item.tag}
              </span>
            </div>
            <div className="absolute right-3 bottom-3 left-3 text-white">
              <p className="font-new-york text-sm leading-tight sm:text-base lg:text-lg">
                {item.title}
              </p>
            </div>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}

export function HeroAndManifesto() {
  const { localizedHref, locale } = useLocale();
  const content = getCreatorsContent(locale);
  const heroPillars = HERO_PILLARS.map((item) => ({
    ...item,
    ...(content.hero?.pillars?.[item.id] || {}),
  }));
  const manifestoLines = content.manifesto?.lines || [];

  // Chapter 1 full-screen hero
  const heroRef = useRef(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroTextY = useTransform(heroProgress, [0, 1], [0, 44]);

  // Chapter 2 centered sticky manifesto — ONE-WAY LATCHED REVEAL (never fades out!)
  const manifestoRef = useRef(null);
  const { scrollYProgress: manifestoProgress } = useScroll({
    target: manifestoRef,
    offset: ["start 0.75", "end end"],
  });
  const [revealedCount, setRevealedCount] = useState(0);

  useMotionValueEvent(manifestoProgress, "change", (latest) => {
    // 0.04 -> 0.58 reveals lines 1..4 sequentially; 0.58 -> 1.00 holds steady (dwell delay)
    let count = 0;
    if (latest >= 0.04) count = 1;
    if (latest >= 0.2) count = 2;
    if (latest >= 0.36) count = 3;
    if (latest >= 0.52) count = 4;
    setRevealedCount((prev) => Math.max(prev, count));
  });

  return (
    <>
      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 1 (PDF Page 1) — FULL-SCREEN CENTERED HERO
      ═══════════════════════════════════════════════════════════════ */}
      <section
        id="intro"
        ref={heroRef}
        className="relative flex min-h-[88vh] items-center justify-center overflow-hidden bg-[#FBF9F8] py-20 sm:min-h-[calc(100vh-76px)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(210,170,124,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(210,170,124,0.12) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage:
              "radial-gradient(ellipse 85% 75% at 50% 50%, black 35%, transparent 100%)",
          }}
        />

        <div className="pointer-events-none absolute inset-0 z-10 mx-auto max-w-[1480px]">
          {heroPillars.map((item, idx) => (
            <FloatingHeroBackdropCard
              key={item.id}
              item={item}
              index={idx}
              scrollYProgress={heroProgress}
              localizedHref={localizedHref}
            />
          ))}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-15"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(251,249,248,0.92) 0%, rgba(251,249,248,0.72) 28%, rgba(251,249,248,0) 62%)",
          }}
        />

        <Container className="relative z-20">
          <motion.div
            style={{ y: heroTextY }}
            className="mx-auto max-w-3xl text-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-3 rounded-full border border-[#D2AA7C]/45 bg-white/90 px-4 py-1.5 shadow-sm backdrop-blur-md"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#D2AA7C]" />
              <span className="font-poppins text-[10px] font-semibold tracking-[0.26em] text-[#090A0A] uppercase sm:text-[11px]">
                {content.hero.badge}
              </span>
            </motion.div>

            <h1 className="mt-7 font-new-york text-5xl leading-[1.03] font-normal tracking-tight text-[#090A0A] sm:text-6xl md:text-7xl lg:text-[5.5rem]">
              <motion.span
                initial={{ opacity: 0, y: 34 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.9,
                  delay: 0.15,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="block"
              >
                {content.hero.titleLine1}
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 34 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.9,
                  delay: 0.32,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="mt-1 block italic text-[#A5988E]"
              >
                {content.hero.titleLine2}
              </motion.span>
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.58 }}
              className="mt-10 flex items-center justify-center"
            >
              <a
                href="#manifesto"
                className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 font-poppins text-[11px] font-medium tracking-[0.24em] text-[#A5988E] uppercase backdrop-blur-sm transition-colors hover:text-[#090A0A]"
              >
                <span>{content.hero.scrollCta}</span>
                <IconArrowDown size={14} stroke={1.8} className="animate-bounce" />
              </a>
            </motion.div>
          </motion.div>
        </Container>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 2 (PDF Page 2) — CENTERED SCROLL-REVEAL MANIFESTO
          Seamless #FBF9F8 · latched reveal (NEVER fades out) · dwell pause
      ═══════════════════════════════════════════════════════════════ */}
      <section
        id="manifesto"
        ref={manifestoRef}
        className="relative h-[300vh] bg-[#FBF9F8]"
      >
        <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden px-4">
          <Container className="flex flex-col items-center justify-center">
            <span className="mb-10 font-poppins text-[11px] font-semibold tracking-[0.28em] text-[#A5988E] uppercase">
              {content.manifesto.eyebrow}
            </span>

            <div className="w-full max-w-5xl space-y-6 sm:space-y-9">
              {manifestoLines.map((line, idx) => {
                const visible = idx < revealedCount;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 36 }}
                    animate={
                      visible
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 36 }
                    }
                    transition={{
                      duration: 0.72,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-col items-center justify-center text-center sm:flex-row sm:items-baseline sm:gap-5"
                  >
                    <span className="font-poppins text-base font-light tracking-[0.06em] text-[#090A0A]/55 sm:text-xl md:text-2xl">
                      {line.prefix}
                    </span>
                    <span
                      className={`font-new-york text-4xl leading-[0.98] font-normal tracking-tight sm:text-6xl md:text-7xl lg:text-[5rem] ${
                        line.accent ? "text-[#D2AA7C]" : "text-[#090A0A]"
                      }`}
                    >
                      {line.emphasis}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </Container>
        </div>
      </section>
    </>
  );
}
