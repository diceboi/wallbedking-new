"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { useLocale } from "@/context/LocaleContext";
import { getCreatorsContent } from "@/data/creators-i18n";
import { CHAPTERS } from "./creatorsData";
import { HeroAndManifesto } from "./HeroAndManifesto";
import { HeritageAndMorphy } from "./HeritageAndMorphy";
import { ContentAndRange } from "./ContentAndRange";
import { MarketsAndPartnership } from "./MarketsAndPartnership";
import { InteractiveDemos } from "./InteractiveDemos";
import { AudienceAndClosing } from "./AudienceAndClosing";

export function CreatorsLandingClient() {
  const { locale } = useLocale();
  const content = getCreatorsContent(locale);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const [activeChapter, setActiveChapter] = useState("intro");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const sections = CHAPTERS.map((ch) => document.getElementById(ch.id)).filter(
      Boolean
    );
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-40% 0px -45% 0px",
        threshold: 0.05,
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative bg-[#FBF9F8] text-[#090A0A] selection:bg-[#D2AA7C]/30 selection:text-[#090A0A]">
      {/* Fixed Gold Hairline Reading Progress Bar */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        aria-hidden="true"
        className="fixed top-0 right-0 left-0 z-40 h-[3px] origin-left bg-[#D2AA7C]"
      />

      {/* Minimal Floating Chapter Rail (Desktop 2xl / xl screens) */}
      <nav
        aria-label={content.chapterAriaLabel}
        className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 2xl:flex"
      >
        {CHAPTERS.map((chapter) => {
          const isActive = activeChapter === chapter.id;
          return (
            <a
              key={chapter.id}
              href={`#${chapter.id}`}
              className="group flex items-center gap-2.5 py-0.5"
            >
              <span
                className={`rounded-full px-2.5 py-0.5 font-poppins text-[10px] font-medium tracking-[0.14em] uppercase transition-all duration-200 ${
                  isActive
                    ? "bg-[#090A0A] text-[#D2AA7C] opacity-100"
                    : "bg-white/90 text-[#090A0A]/70 opacity-0 shadow-sm group-hover:opacity-100"
                }`}
              >
                {content.chapters?.[chapter.id] || chapter.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? "h-2.5 w-2.5 bg-[#D2AA7C] ring-4 ring-[#D2AA7C]/25"
                    : "h-1.5 w-1.5 bg-[#A5988E]/60 group-hover:bg-[#D2AA7C]"
                }`}
              />
            </a>
          );
        })}
      </nav>

      <HeroAndManifesto />
      <HeritageAndMorphy />
      <ContentAndRange />
      <MarketsAndPartnership />
      <InteractiveDemos />
      <AudienceAndClosing />
    </div>
  );
}
