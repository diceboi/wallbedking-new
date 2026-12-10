"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { IconArrowRight } from "@tabler/icons-react";
import { getLocalizedCampaignField } from "@/lib/promotions";

// Deterministic subtle snowflakes (no Math.random during render -> zero SSR hydration mismatch)
const SNOWFLAKES = [
  {
    id: 1,
    left: "4%",
    size: 3,
    opacity: 0.45,
    duration: 13,
    delay: -2,
    drift: 16,
  },
  {
    id: 2,
    left: "9%",
    size: 5,
    opacity: 0.35,
    duration: 16,
    delay: -9,
    drift: -22,
    blur: true,
  },
  {
    id: 3,
    left: "14%",
    size: 2.5,
    opacity: 0.55,
    duration: 11,
    delay: -5,
    drift: 14,
  },
  {
    id: 4,
    left: "19%",
    size: 4,
    opacity: 0.4,
    duration: 15,
    delay: -12,
    drift: -18,
  },
  {
    id: 5,
    left: "23%",
    size: 3,
    opacity: 0.5,
    duration: 12,
    delay: -1,
    drift: 20,
  },
  {
    id: 6,
    left: "28%",
    size: 5.5,
    opacity: 0.3,
    duration: 18,
    delay: -7,
    drift: -24,
    blur: true,
  },
  {
    id: 7,
    left: "33%",
    size: 2.5,
    opacity: 0.6,
    duration: 10.5,
    delay: -4,
    drift: 12,
  },
  {
    id: 8,
    left: "37%",
    size: 4,
    opacity: 0.42,
    duration: 14.5,
    delay: -11,
    drift: -15,
  },
  {
    id: 9,
    left: "42%",
    size: 3,
    opacity: 0.5,
    duration: 12.5,
    delay: -6,
    drift: 18,
  },
  {
    id: 10,
    left: "46%",
    size: 4.5,
    opacity: 0.38,
    duration: 16.5,
    delay: -14,
    drift: -20,
    blur: true,
  },
  {
    id: 11,
    left: "51%",
    size: 2.5,
    opacity: 0.55,
    duration: 11.5,
    delay: -3,
    drift: 15,
  },
  {
    id: 12,
    left: "55%",
    size: 3.5,
    opacity: 0.45,
    duration: 13.5,
    delay: -8,
    drift: -17,
  },
  {
    id: 13,
    left: "60%",
    size: 5,
    opacity: 0.32,
    duration: 17,
    delay: -13,
    drift: 22,
    blur: true,
  },
  {
    id: 14,
    left: "64%",
    size: 3,
    opacity: 0.52,
    duration: 12,
    delay: -1.5,
    drift: -14,
  },
  {
    id: 15,
    left: "69%",
    size: 4,
    opacity: 0.4,
    duration: 15.5,
    delay: -10,
    drift: 19,
  },
  {
    id: 16,
    left: "73%",
    size: 2.5,
    opacity: 0.58,
    duration: 10.8,
    delay: -5.5,
    drift: -13,
  },
  {
    id: 17,
    left: "78%",
    size: 4.5,
    opacity: 0.36,
    duration: 16,
    delay: -12.5,
    drift: 21,
    blur: true,
  },
  {
    id: 18,
    left: "82%",
    size: 3,
    opacity: 0.48,
    duration: 13,
    delay: -3.5,
    drift: -16,
  },
  {
    id: 19,
    left: "87%",
    size: 5.5,
    opacity: 0.28,
    duration: 18.5,
    delay: -9.5,
    drift: 24,
    blur: true,
  },
  {
    id: 20,
    left: "91%",
    size: 3,
    opacity: 0.52,
    duration: 11.8,
    delay: -6.5,
    drift: -15,
  },
  {
    id: 21,
    left: "95%",
    size: 4,
    opacity: 0.42,
    duration: 14.2,
    delay: -2.5,
    drift: 17,
  },
  {
    id: 22,
    left: "11%",
    size: 3.5,
    opacity: 0.4,
    duration: 14,
    delay: -11.5,
    drift: 14,
  },
  {
    id: 23,
    left: "31%",
    size: 3,
    opacity: 0.48,
    duration: 12.8,
    delay: -8.5,
    drift: -19,
  },
  {
    id: 24,
    left: "49%",
    size: 3.5,
    opacity: 0.44,
    duration: 15,
    delay: -4.5,
    drift: 16,
  },
  {
    id: 25,
    left: "67%",
    size: 3,
    opacity: 0.5,
    duration: 12.2,
    delay: -13.5,
    drift: -18,
  },
  {
    id: 26,
    left: "85%",
    size: 2.5,
    opacity: 0.55,
    duration: 11.2,
    delay: -7.5,
    drift: 13,
  },
];

/**
 * CustomStarterHero
 * Clean boilerplate Hero component — duplicate this file, customize freely in JSX/Tailwind,
 * and register it in `src/components/home/heroes/registry.js` to make it selectable
 * as Default Hero or inside any Pricing & Discounts campaign!
 *
 * Available props:
 * - campaign: active campaign object (or null when rendered as Default Hero)
 * - heroBanner: campaign.hero_banner object (optional — read dynamic fields or ignore for 100% custom JSX)
 * - isPreview: boolean (true when campaign is in Admin Preview mode)
 * - locale: current market locale ("en" | "us" | "de" | "fr" | "es" | "it" | "por")
 * - t: translation helper t(key, fallback)
 * - localizedHref: helper to prefix internal links with current locale
 */
export function CustomStarterHero({
  campaign = null,
  heroBanner = null,
  locale = "en",
  t,
  localizedHref,
}) {
  const shouldReduceMotion = useReducedMotion();
  const hasPromo = Boolean(campaign && heroBanner?.enabled);
  const headline =
    (hasPromo && getLocalizedCampaignField(heroBanner, "headline", locale)) ||
    t(
      "home.christmasHeroTitleFriday",
      "Pre-Christmas SALE - 10% off everything until Friday!",
    );
  const subtitle =
    (hasPromo && getLocalizedCampaignField(heroBanner, "subtitle", locale)) ||
    t(
      "home.christmasHeroSubtitle",
      "Discover precision-engineered wall beds and multifunctional furniture tailored to your home.",
    );
  const ctaText =
    (hasPromo && getLocalizedCampaignField(heroBanner, "cta_text", locale)) ||
    t("home.christmasShopCollection", "Explore");
  const primaryLink = localizedHref(
    (hasPromo && heroBanner?.cta_link) || "/products",
  );

  return (
    <div className="relative w-full min-h-[70vh] sm:min-h-[93vh] flex overflow-hidden bg-wbk-gold">
      <div className="">
        <Image
          src={"/christmas-hero4-bg.webp"}
          alt={headline || "WallBedKing"}
          fill
          priority
          quality={90}
          sizes="100vw"
          className="object-cover object-center select-none opacity-60"
        />
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ transformOrigin: "52% 64%" }}
          animate={shouldReduceMotion ? { scale: 1 } : { scale: [1, 1.03, 1] }}
          transition={{
            duration: 5.4,
            delay: 0,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Image
            src={"/christmas-hero4-bed.webp"}
            alt={headline || "WallBedKing"}
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover object-center select-none"
          />
        </motion.div>
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ transformOrigin: "82% 70%" }}
          animate={shouldReduceMotion ? { scale: 1 } : { scale: [1, 1.035, 1] }}
          transition={{
            duration: 6.7,
            delay: 1.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Image
            src={"/christmas-hero4-table.webp"}
            alt={headline || "WallBedKing"}
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover object-center select-none"
          />
        </motion.div>
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ transformOrigin: "12% 68%" }}
          animate={shouldReduceMotion ? { scale: 1 } : { scale: [1, 1.04, 1] }}
          transition={{
            duration: 4.9,
            delay: 0.8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Image
            src={"/christmas-hero4-moonchair.webp"}
            alt={headline || "WallBedKing"}
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover object-center select-none"
          />
        </motion.div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black to-transparent opacity-0"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-black to-transparent opacity-50"></div>
      </div>

      {/* Light gentle snowfall overlay */}
      {!shouldReduceMotion && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[5] pointer-events-none overflow-hidden"
        >
          {SNOWFLAKES.map((flake) => (
            <motion.span
              key={flake.id}
              className={`absolute top-0 rounded-full bg-white ${
                flake.blur ? "blur-[1px]" : ""
              }`}
              style={{
                left: flake.left,
                width: flake.size,
                height: flake.size,
              }}
              initial={{ y: "-5vh", x: 0, opacity: 0 }}
              animate={{
                y: ["-5vh", "98vh"],
                x: [0, flake.drift, -flake.drift * 0.6, 0],
                opacity: [0, flake.opacity, flake.opacity, 0],
              }}
              transition={{
                duration: flake.duration,
                delay: flake.delay,
                repeat: Infinity,
                ease: "linear",
                times: [0, 0.08, 0.85, 1],
              }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 w-full max-w-full mx-auto px-4 sm:px-16 lg:px-16 py-8 sm:py-16">
        <div className="max-w-full h-full flex flex-col items-start justify-between gap-2">
          <div className="max-w-md space-y-4">
            <h1 className="font-new-york text-3xl sm:text-4xl lg:text-5xl text-left text-white leading-[1.06] drop-shadow-xl">
              {headline}
            </h1>
            <p className="text-sm text-left sm:text-base text-white/70 font-poppins leading-relaxed">
              {subtitle}
            </p>
          </div>
          <div className="pt-3 space-y-4 max-w-xl">
            <Link
              href={primaryLink}
              className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-black text-white hover:bg-wbk-green hover:text-black  text-xs font-semibold uppercase tracking-[0.16em] rounded-full transition-colors shadow-lg"
            >
              <span>{ctaText}</span>
              <IconArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
