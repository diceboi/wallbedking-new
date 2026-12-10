"use client";

import Image from "next/image";
import Link from "next/link";
import { IconArrowRight, IconShieldCheck, IconTruck } from "@tabler/icons-react";
import { Container } from "@/components/ui/Container";
import { getLocalizedCampaignField } from "@/lib/promotions";

/**
 * EditorialSplitHero
 * Architectural 50/50 split hero template (warm light editorial left column, full-bleed imagery right).
 * Freely customize layout, copy, imagery, animations or interactive blocks directly in JSX.
 */
export function EditorialSplitHero({
  campaign = null,
  heroBanner = null,
  locale = "en",
  t,
  localizedHref,
}) {
  const hasPromo = Boolean(campaign && heroBanner?.enabled);

  const badge =
    (hasPromo && getLocalizedCampaignField(heroBanner, "badge", locale)) ||
    "WALL BED KING • SIGNATURE COLLECTION";
  const headline =
    (hasPromo && getLocalizedCampaignField(heroBanner, "headline", locale)) ||
    t("home.heroTitle", "Design More Room for Living");
  const subtitle =
    (hasPromo && getLocalizedCampaignField(heroBanner, "subtitle", locale)) ||
    t(
      "home.heroSubtitle",
      "Precision German-engineered foldaway wall beds and transforming furniture crafted for modern living spaces.",
    );
  const ctaText =
    (hasPromo && getLocalizedCampaignField(heroBanner, "cta_text", locale)) ||
    t("home.shopCollection", "Explore Collection");
  const primaryLink = localizedHref(
    (hasPromo && heroBanner?.cta_link) || "/products",
  );
  const secondaryCtaText =
    (hasPromo && getLocalizedCampaignField(heroBanner, "secondary_cta_text", locale)) ||
    t("nav.configurator", "3D Configurator");
  const secondaryLink = localizedHref(
    (hasPromo && heroBanner?.secondary_cta_link) || "/configurator",
  );

  const imageSrc =
    hasPromo && heroBanner?.image && !/\.(mp4|webm|ogg|mov)($|\?)/i.test(heroBanner.image)
      ? heroBanner.image
      : "/hero2.webp";

  return (
    <div className="relative w-full bg-[#FAF8F5] border-b border-wbk-lightgrey/60 overflow-hidden">
      <Container className="py-12 sm:py-16 lg:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center lg:min-h-[82vh]">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 py-4 lg:py-16 space-y-6">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.22em] text-wbk-gold font-poppins">
              {badge}
            </span>

            <h1 className="font-new-york text-4xl sm:text-5xl xl:text-6xl leading-[1.08] text-wbk-black">
              {headline}
            </h1>

            <p className="text-sm sm:text-base text-wbk-brown leading-relaxed font-poppins max-w-lg">
              {subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href={primaryLink}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-wbk-black text-white hover:bg-wbk-green hover:text-wbk-black text-xs font-semibold uppercase tracking-[0.16em] transition-colors rounded-full shadow-sm"
              >
                <span>{ctaText}</span>
                <IconArrowRight size={15} />
              </Link>

              {secondaryCtaText && (
                <Link
                  href={secondaryLink}
                  className="inline-flex items-center gap-2 px-7 py-3.5 border border-wbk-black/25 bg-white text-wbk-black hover:border-wbk-black text-xs font-semibold uppercase tracking-[0.16em] transition-colors rounded-full"
                >
                  <span>{secondaryCtaText}</span>
                </Link>
              )}
            </div>

            <div className="pt-6 border-t border-wbk-lightgrey/70 flex flex-wrap items-center gap-6 text-xs text-wbk-brown font-poppins">
              <span className="inline-flex items-center gap-1.5">
                <IconShieldCheck size={16} className="text-wbk-gold" />
                <span>{t("product.warrantyInfo", "Lifetime Mechanism Guarantee")}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconTruck size={16} className="text-wbk-green" />
                <span>{t("common.freeDelivery", "Free Mainland Delivery")}</span>
              </span>
            </div>
          </div>

          {/* Right Photography Column */}
          <div className="lg:col-span-7 relative w-full aspect-[4/3] lg:aspect-auto lg:h-[74vh] bg-[#EAE6DF] overflow-hidden">
            <Image
              src={imageSrc}
              alt={headline || "WallBedKing"}
              fill
              priority
              quality={90}
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-center select-none"
            />
          </div>
        </div>
      </Container>
    </div>
  );
}
