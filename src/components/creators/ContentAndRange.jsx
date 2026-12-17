"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useScroll,
  useMotionValueEvent,
  AnimatePresence,
} from "framer-motion";
import { IconArrowUpRight, IconSparkles } from "@tabler/icons-react";
import { Container } from "@/components/ui/Container";
import { useLocale } from "@/context/LocaleContext";
import { getCreatorsContent } from "@/data/creators-i18n";
import { RANGE_STORIES } from "./creatorsData";

export function ContentAndRange() {
  const { localizedHref, locale } = useLocale();
  const content = getCreatorsContent(locale);
  const filmIdeas = content.contentSection?.filmIdeas || [];
  const rangeStories = RANGE_STORIES.map((story) => ({
    ...story,
    ...(content.rangeSection?.stories?.[story.number] || {}),
  }));

  // Chapter 5: One-way latched scroll reveals (NEVER fade out!) + dwell pause
  const contentRef = useRef(null);
  const { scrollYProgress: contentProgress } = useScroll({
    target: contentRef,
    offset: ["start 0.78", "end end"],
  });
  const [contentStep, setContentStep] = useState(0);

  useMotionValueEvent(contentProgress, "change", (latest) => {
    // 0 = hidden, 1 = heading, 2..5 = cards 1..4 (finish by 0.56; 0.56..1.00 = dwell delay)
    let step = 0;
    if (latest >= 0.02) step = 1;
    if (latest >= 0.14) step = 2;
    if (latest >= 0.28) step = 3;
    if (latest >= 0.42) step = 4;
    if (latest >= 0.55) step = 5;
    setContentStep((prev) => Math.max(prev, step));
  });

  // Chapter 6: Scroll-activated sticky product showcase
  const [activeProduct, setActiveProduct] = useState(0);
  const cardRefs = useRef([]);

  useEffect(() => {
    const elements = cardRefs.current.filter(Boolean);
    if (!elements.length || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-story-index"));
            if (!Number.isNaN(idx)) {
              setActiveProduct(idx);
            }
          }
        });
      },
      {
        rootMargin: "-35% 0px -45% 0px",
        threshold: 0.1,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const currentStory = rangeStories[activeProduct] || rangeStories[0];

  return (
    <>
      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 5 (PDF Page 5) — TRANSFORMATION IS CONTENT
          Seamless #FBF9F8 · Philosophy-sized display title · latched scroll reveals
      ═══════════════════════════════════════════════════════════════ */}
      <section
        id="content"
        ref={contentRef}
        className="relative bg-[#FBF9F8] lg:h-[300vh]"
      >
        <div className="py-24 lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:items-center lg:py-12">
          <Container className="w-full">
            <motion.div
              initial={{ opacity: 0, y: 34 }}
              animate={
                contentStep >= 1
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 34 }
              }
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-4xl text-center"
            >
              <span className="font-poppins text-[11px] font-semibold tracking-[0.26em] text-[#A5988E] uppercase">
                {content.contentSection.eyebrow}
              </span>
              <h2 className="mt-4 font-new-york text-4xl leading-[1.02] font-normal tracking-tight text-[#090A0A] sm:text-6xl md:text-7xl lg:text-[5rem]">
                {content.contentSection.titlePrefix}{" "}
                <span className="italic text-[#A5988E]">
                  {content.contentSection.titleAccent}
                </span>
              </h2>
              <p className="mx-auto mt-5 max-w-xl font-poppins text-base leading-relaxed text-[#090A0A]/70">
                {content.contentSection.subtitle}
              </p>
            </motion.div>

            {/* 4 Scroll-Animated Blocks (latched: stay 100% solid once revealed!) */}
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filmIdeas.map((idea, idx) => {
                const visible = contentStep >= idx + 2;
                return (
                  <motion.div
                    key={idea.number}
                    initial={{ opacity: 0, y: 40 }}
                    animate={
                      visible
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 40 }
                    }
                    transition={{
                      duration: 0.7,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="rounded-3xl border border-[#E4E0DE] bg-white p-6 shadow-[0_14px_38px_rgba(9,10,10,0.04)] sm:p-8"
                  >
                    <div className="flex items-baseline justify-between border-b border-[#E4E0DE]/70 pb-4">
                      <span className="font-new-york text-3xl leading-none font-normal text-[#D2AA7C] sm:text-4xl">
                        {idea.number}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#D2AA7C]" />
                    </div>
                    <h4 className="mt-5 font-new-york text-2xl font-normal text-[#090A0A] sm:text-[1.7rem]">
                      {idea.title}
                    </h4>
                    <p className="mt-2.5 font-poppins text-sm leading-relaxed text-[#090A0A]/70">
                      {idea.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </Container>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 6 (PDF Page 6) — ONE RANGE. ENDLESS STORIES.
          Seamless #FBF9F8 (no divider borders)
      ═══════════════════════════════════════════════════════════════ */}
      <section id="range" className="relative bg-[#FBF9F8] py-24 sm:py-32">
        <Container>
          <div className="flex flex-col justify-between gap-6 pb-10 lg:flex-row lg:items-end">
            <div>
              <p className="font-poppins text-[11px] font-semibold tracking-[0.24em] text-[#A5988E] uppercase">
                {content.rangeSection.eyebrow}
              </p>
              <h2 className="mt-3 font-new-york text-4xl leading-[1.06] font-normal tracking-tight text-[#090A0A] sm:text-5xl lg:text-6xl">
                {content.rangeSection.titlePrefix}{" "}
                <span className="italic text-[#A5988E]">
                  {content.rangeSection.titleAccent}
                </span>
              </h2>
              <p className="mt-4 max-w-xl font-poppins text-base text-[#090A0A]/70">
                {content.rangeSection.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-[#D2AA7C]/50 bg-[#FAF5EA] px-4 py-1.5 font-poppins text-[10px] font-semibold tracking-[0.2em] text-[#090A0A] uppercase">
                {content.rangeSection.badgeInspiration}
              </span>
              <span className="rounded-full border border-[#E4E0DE] bg-white px-4 py-1.5 font-poppins text-[10px] font-semibold tracking-[0.2em] text-[#090A0A]/70 uppercase">
                {content.rangeSection.badgeFlexible}
              </span>
            </div>
          </div>

          <div className="mt-8 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Sticky Visual Stage (Desktop) */}
            <div className="hidden lg:col-span-6 lg:sticky lg:top-28 lg:block">
              <div className="overflow-hidden rounded-3xl border border-[#E4E0DE] bg-white p-4 shadow-[0_22px_60px_rgba(9,10,10,0.05)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#F4F2F0]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentStory.image}
                      initial={{ opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="relative h-full w-full"
                    >
                      <Image
                        src={currentStory.image}
                        alt={currentStory.name}
                        fill
                        sizes="48vw"
                        className="object-cover object-center"
                      />
                    </motion.div>
                  </AnimatePresence>

                  <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full border border-[#E4E0DE]/80 bg-white/90 px-3.5 py-1.5 text-[#090A0A] backdrop-blur-md">
                    <span className="font-new-york text-sm text-[#D2AA7C]">
                      {currentStory.number}
                    </span>
                    <span className="font-poppins text-[10px] font-semibold tracking-[0.2em] uppercase">
                      {currentStory.category}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between px-2 py-1">
                  <div>
                    <p className="font-new-york text-2xl font-normal text-[#090A0A]">
                      {currentStory.name}
                    </p>
                    <p className="font-poppins text-xs text-[#A5988E]">
                      {currentStory.ideas.length}{" "}
                      {content.rangeSection.storyAnglesSuffix}
                    </p>
                  </div>
                  <Link
                    href={localizedHref(currentStory.href)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D2AA7C]/60 bg-[#FBF9F8] px-4 py-2 font-poppins text-[11px] font-semibold tracking-[0.14em] text-[#090A0A] uppercase transition-all hover:bg-[#FAF5EA]"
                  >
                    {content.rangeSection.exploreRange}
                    <IconArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right: 4 Scroll-Activated Story Cards */}
            <div className="space-y-5 lg:col-span-6">
              {rangeStories.map((story, idx) => {
                const isActive = activeProduct === idx;
                return (
                  <div
                    key={story.number}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    data-story-index={idx}
                    onClick={() => setActiveProduct(idx)}
                    onMouseEnter={() => setActiveProduct(idx)}
                    className={`cursor-pointer rounded-3xl border p-6 transition-all duration-400 sm:p-8 ${
                      isActive
                        ? "border-[#D2AA7C] bg-white shadow-[0_18px_45px_rgba(9,10,10,0.05)]"
                        : "border-[#E4E0DE] bg-white/70 hover:border-[#D2AA7C]/60 hover:bg-white"
                    }`}
                  >
                    <div className="relative mb-5 aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#F4F2F0] lg:hidden">
                      <Image
                        src={story.image}
                        alt={story.name}
                        fill
                        sizes="100vw"
                        className="object-cover"
                      />
                    </div>

                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-new-york text-2xl font-normal text-[#D2AA7C]">
                            {story.number}
                          </span>
                          <span className="rounded-full bg-[#F4F2F0] px-3 py-0.5 font-poppins text-[10px] font-semibold tracking-[0.2em] text-[#A5988E] uppercase">
                            {story.category}
                          </span>
                        </div>
                        <h3 className="mt-2 font-new-york text-3xl font-normal text-[#090A0A]">
                          {story.name}
                        </h3>
                      </div>

                      <Link
                        href={localizedHref(story.href)}
                        aria-label={`${content.rangeSection.viewPrefix} ${story.name}`}
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all ${
                          isActive
                            ? "border-[#D2AA7C] bg-[#FAF5EA] text-[#090A0A]"
                            : "border-[#E4E0DE] text-[#090A0A]/60 hover:border-[#D2AA7C] hover:text-[#090A0A]"
                        }`}
                      >
                        <IconArrowUpRight size={17} />
                      </Link>
                    </div>

                    <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                      {story.ideas.map((idea) => (
                        <li
                          key={idea}
                          className="flex items-start gap-2.5 rounded-xl bg-[#FBF9F8] px-3.5 py-2.5 font-poppins text-xs leading-snug text-[#090A0A]/80 ring-1 ring-[#E4E0DE]/70"
                        >
                          <IconSparkles
                            size={14}
                            className="mt-0.5 shrink-0 text-[#D2AA7C]"
                          />
                          <span>{idea}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}

              <p className="pt-2 font-poppins text-xs italic text-[#A5988E]">
                {content.rangeSection.disclaimer}
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
