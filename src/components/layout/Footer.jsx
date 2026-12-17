"use client";

import { useContext } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { useLocale } from "@/context/LocaleContext";
import { useProductCatalog } from "@/context/ProductCatalogContext";
import { isProductAvailableInLocale } from "@/lib/products";
import { MenuContext } from "@/context/MenuContext";
import { isNavItemAvailableInLocale } from "@/data/navigation";

const FOOTER_LINKS = {
  Products: [
    { label: "MORPHY™ Beds",     href: "/products/beds?collection=morphy", id: "morphyBeds" },
    { label: "Clearance",        href: "/products/beds?collection=traditional", id: "traditionalBeds" },
    { label: "Cabinets",         href: "/products/cabinets", id: "cabinets" },
    { label: "Mattresses",       href: "/products/mattresses", id: "mattresses" },
    { label: "Configurator",     href: "/configurator", id: "configurator" },
  ],
  Support: [
    { label: "Installation Guides", href: "/support/installation-guides", id: "guides" },
    { label: "Video Walkthroughs",  href: "/support/installation-videos", id: "videos" },
    { label: "FAQ",                 href: "/support/faq", id: "faq" },
    { label: "Delivery & Shipping", href: "/support/delivery", id: "delivery" },
  ],
  Company: [
    { label: "About Us",            href: "/about", id: "about" },
    { label: "Trade Customers",     href: "/trade", id: "trade" },
    { label: "For Influencers",     href: "/creators", id: "influencers" },
    { label: "Case Studies",        href: "/case-studies", id: "caseStudies" },
    { label: "Contact & Showroom",  href: "/contact", id: "contact" },
    { label: "Customer Reviews",    href: "/reviews", id: "reviews" },
    { label: "Terms of Service",    href: "/terms", id: "terms" },
    { label: "Privacy Policy",      href: "/privacy", id: "privacy" },
  ],
};

export function Footer() {
  const pathname = usePathname();
  const { localizedHref, t, locale } = useLocale();
  const { allProducts } = useProductCatalog();
  const { navItems } = useContext(MenuContext);
  if (pathname === "/configurator" || pathname?.endsWith("/configurator") || pathname?.startsWith("/admin")) return null;

  return (
    <footer className="mt-auto border-t border-wbk-lightgrey/10 bg-wbk-black relative z-30">
      <Container className="py-16">
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-4">
          {/* Brand column */}
          <div className="col-span-2 lg:col-span-1">
            <Image
              src="/logos/WBK-Logo-New-Gold-White.webp"
              alt="WallBedKing"
              width={138}
              height={56}
              className="h-11 sm:h-12 w-auto object-contain"
            />
            <p className="mt-4 text-sm leading-relaxed text-wbk-lightgrey/70 max-w-xs font-poppins">
              {t("footer.tagline", "Premium modular murphy beds and space-saving furniture for modern living.")}
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-wbk-gold font-poppins">
                {t(`footer.${title.toLowerCase()}`, title)}
              </p>
              <ul className="space-y-2.5">
                {links
                  .filter((link) => {
                    if (!link.id || !locale) return true;
                    if (title === "Products" && link.id !== "configurator" && Array.isArray(navItems)) {
                      const navMatch = navItems.find((it) => it.id === link.id);
                      if (!navMatch) return false;
                      return isNavItemAvailableInLocale(navMatch, locale);
                    }
                    if (!allProducts || !allProducts[link.id]) return true;
                    const catProds = allProducts[link.id];
                    if (Array.isArray(catProds)) {
                      if (catProds.length === 0) return false;
                      return catProds.some((p) => isProductAvailableInLocale(p, locale));
                    }
                    return true;
                  })
                  .map((link) => (
                  <li key={link.href}>
                    <Link
                      href={localizedHref(link.href)}
                      className="text-sm text-wbk-lightgrey/80 transition-colors duration-150 hover:text-wbk-white font-poppins"
                    >
                      {link.id ? t(`footer.${link.id}`, t(`nav.${link.id}`, link.label)) : link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-wbk-lightgrey/10 pt-8 sm:flex-row font-poppins">
          <p className="text-xs text-wbk-lightgrey/40">
            © {new Date().getFullYear()} WallBedKing. {t("footer.allRightsReserved", "All rights reserved.")}
          </p>
          <div className="flex gap-6">
            <Link
              href={localizedHref("/privacy")}
              className="text-xs text-wbk-lightgrey/40 hover:text-wbk-white transition-colors duration-150"
            >
              {t("footer.privacy", "Privacy Policy")}
            </Link>
            <Link
              href={localizedHref("/terms")}
              className="text-xs text-wbk-lightgrey/40 hover:text-wbk-white transition-colors duration-150"
            >
              {t("footer.terms", "Terms of Service")}
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
