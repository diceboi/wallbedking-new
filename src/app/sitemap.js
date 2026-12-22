import { LOCALES } from "@/lib/i18n";
import { RAW_CATALOG } from "@/data/products";
import { getStorefrontProducts } from "@/lib/products-db";
import { isProductAvailableInLocale } from "@/lib/products";

const getOriginForLocale = (loc) =>
  String(loc || "en").toLowerCase() === "en"
    ? "https://wallbedking.co.uk"
    : "https://www.wallbedking.com";

const hreflangCode = (loc) => {
  const l = String(loc || "en").toLowerCase();
  if (l === "en") return "en-GB";
  if (l === "us") return "en-US";
  if (l === "por" || l === "pt") return "pt";
  return l;
};

export default async function sitemap() {
  const routes = [
    "",
    "/products",
    "/products/beds",
    "/products/tables",
    "/products/cabinets",
    "/products/mattresses",
    "/products/acoustic-booths",
    "/products/moonchair/moonchair-bluetooth-lounge-chair",
    "/configurator",
    "/about",
    "/contact",
    "/trade",
    "/creators",
    "/support/delivery",
    "/support/faq",
    "/support/installation-guides",
    "/support/installation-videos",
    "/reviews",
    "/terms",
    "/privacy",
  ];

  const sitemapEntries = [];
  const catalog = (await getStorefrontProducts()) || RAW_CATALOG;

  // Generate localized static routes with proper .co.uk / .com origins and hreflang alternates (DEV12)
  for (const locale of LOCALES) {
    const origin = getOriginForLocale(locale);
    for (const route of routes) {
      const languages = {};
      for (const altLoc of LOCALES) {
        languages[hreflangCode(altLoc)] = `${getOriginForLocale(altLoc)}/${altLoc}${route}`;
      }
      sitemapEntries.push({
        url: `${origin}/${locale}${route}`,
        lastModified: new Date(),
        changeFrequency: route === "" ? "daily" : "weekly",
        priority: route === "" ? 1.0 : 0.8,
        alternates: { languages },
      });
    }

    // Generate localized product pages (excluding hidden, test products, and region-locked items)
    if (Array.isArray(catalog)) {
      for (const prod of catalog) {
        const isHidden =
          prod.visibility === "Hidden" ||
          prod.visibility === "hidden" ||
          prod.visibility === false ||
          prod.is_visible === false;
        const isTestProduct =
          prod.id === 235 ||
          prod.id === 236 ||
          /\btest\s*product\b/i.test(prod.name || "");
        if (
          prod.slug &&
          !isHidden &&
          !isTestProduct &&
          isProductAvailableInLocale(prod, locale)
        ) {
          const rawCat = prod.parent_category || "beds";
          const category =
            rawCat === "morphy-beds" || rawCat === "traditional-beds"
              ? "beds"
              : rawCat;
          const prodLanguages = {};
          for (const altLoc of LOCALES) {
            if (isProductAvailableInLocale(prod, altLoc)) {
              prodLanguages[hreflangCode(altLoc)] =
                `${getOriginForLocale(altLoc)}/${altLoc}/products/${category}/${prod.slug}`;
            }
          }
          sitemapEntries.push({
            url: `${origin}/${locale}/products/${category}/${prod.slug}`,
            lastModified: new Date(),
            changeFrequency: "weekly",
            priority: 0.7,
            alternates:
              Object.keys(prodLanguages).length > 0
                ? { languages: prodLanguages }
                : undefined,
          });
        }
      }
    }
  }

  return sitemapEntries;
}
