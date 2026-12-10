"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { getLocalizedCampaignField, normalizeHexColor } from "@/lib/promotions";

/**
 * DefaultClassicHero
 * The classic full-bleed WallBedKing homepage hero.
 * Works both as the Default Hero (no campaign) and when assigned to a campaign.
 */
export function DefaultClassicHero({
  campaign = null,
  heroBanner = null,
  locale = "en",
  t,
  localizedHref,
}) {
  const hasPromo = Boolean(campaign && heroBanner?.enabled);

  const primaryLink = hasPromo
    ? localizedHref(heroBanner?.cta_link || "/products")
    : localizedHref("/products");
  const secondaryLink =
    hasPromo && heroBanner?.secondary_cta_link
      ? localizedHref(heroBanner.secondary_cta_link)
      : null;

  const badge = hasPromo
    ? getLocalizedCampaignField(heroBanner, "badge", locale)
    : "";
  const badgeBgColor = normalizeHexColor(heroBanner?.badge_bg_color, "#2D5A27");
  const badgeTextColor = normalizeHexColor(heroBanner?.badge_text_color, "#FFFFFF");

  const headline =
    (hasPromo && getLocalizedCampaignField(heroBanner, "headline", locale)) ||
    t("home.heroTitle", "Modular Murphy Beds");
  const subtitle =
    (hasPromo && getLocalizedCampaignField(heroBanner, "subtitle", locale)) ||
    t(
      "home.heroSubtitle",
      "Space-saving, handcrafted wall beds engineered for seamless everyday living.",
    );
  const ctaText =
    (hasPromo && getLocalizedCampaignField(heroBanner, "cta_text", locale)) ||
    t("home.shopCollection", "Shop Collection");
  const secondaryCtaText = hasPromo
    ? getLocalizedCampaignField(heroBanner, "secondary_cta_text", locale)
    : "";

  const bgImage =
    hasPromo && heroBanner?.image && !/\.(mp4|webm|ogg|mov)($|\?)/i.test(heroBanner.image)
      ? heroBanner.image
      : "/hero2.webp";

  return (
    <div className="relative w-full min-h-[75vh] sm:min-h-[85vh] md:min-h-[90vh] flex items-center justify-center overflow-hidden bg-[#181614]">
      <div className="absolute inset-0 overflow-hidden">
        <Image
          src={bgImage}
          alt={headline || "WallBedKing"}
          fill
          priority
          quality={90}
          sizes="100vw"
          className="object-cover object-center select-none"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/45 to-black/35 pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center justify-center text-center w-full max-w-4xl px-4 sm:px-6 py-20">
        {badge && (
          <div
            style={{ backgroundColor: badgeBgColor, color: badgeTextColor }}
            className="mb-4 inline-block px-3.5 py-1 rounded-full text-xs sm:text-sm font-semibold tracking-wide backdrop-blur-sm shadow-sm"
          >
            {badge}
          </div>
        )}

        {headline && (
          <h1 className="font-new-york text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.08] text-white drop-shadow-md">
            {headline}
          </h1>
        )}

        {subtitle && (
          <p className="mt-4 text-sm sm:text-base md:text-lg text-white/95 max-w-2xl leading-relaxed drop-shadow-sm font-poppins font-normal">
            {subtitle}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
          {ctaText && (
            <Button
              as="link"
              href={primaryLink}
              variant="primary"
              size="lg"
              className="text-xs font-semibold uppercase tracking-wider py-3.5 px-7 shadow-lg"
            >
              {ctaText}
            </Button>
          )}

          {secondaryLink && secondaryCtaText && (
            <Button
              as="link"
              href={secondaryLink}
              variant="outline"
              size="lg"
              className="text-xs font-semibold uppercase tracking-wider py-3.5 px-7 shadow-lg text-white border-white/60 hover:bg-white/15"
            >
              {secondaryCtaText}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
