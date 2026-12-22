import { notFound } from "next/navigation";
import { getStorefrontProducts, getStorefrontBundles } from "@/lib/products-db";
import { buildCatalog, findProductBySlug, isProductVisible } from "@/data/products";
import { resolveCategory } from "@/data/slugs";
import {
  getLocalizedProductName,
  getLocalizedProductDescription,
  isProductAvailableInLocale,
} from "@/lib/products";
import { LOCALES } from "@/lib/i18n";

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

export async function generateMetadata({ params }) {
  const { locale, category, product } = await params;

  try {
    const [initialProducts, initialBundles] = await Promise.all([
      getStorefrontProducts(),
      getStorefrontBundles(),
    ]);

    const resolvedCategory = resolveCategory(category || "beds", locale);
    let productSlug = product || "";
    try {
      productSlug = decodeURIComponent(productSlug);
    } catch {
      // keep raw slug
    }

    const catalog = buildCatalog(initialProducts || [], initialBundles);
    const found = findProductBySlug(
      resolvedCategory,
      productSlug,
      catalog.rawCatalog,
      catalog.allFlagships
    );

    if (!found) return {};

    // Also check if URL directly names a specific variant with its own meta_title / meta_description
    const directVariant = (catalog.rawCatalog || []).find(
      (p) => String(p.slug || "").toLowerCase() === productSlug.toLowerCase()
    );
    const metaSource = directVariant || found;

    const localizedName = getLocalizedProductName(metaSource, locale);
    const rawMetaTitle =
      (locale === "en" || locale === "us") && metaSource.meta_title
        ? String(metaSource.meta_title).trim()
        : "";
    const pageTitle = rawMetaTitle
      ? rawMetaTitle.replace(/\s*\|\s*WallBedKing\s*$/i, "")
      : localizedName || found.title || found.name || "WallBedKing Product";

    const rawDesc =
      ((locale === "en" || locale === "us") && metaSource.meta_description
        ? String(metaSource.meta_description).trim()
        : "") ||
      getLocalizedProductDescription(metaSource, locale) ||
      metaSource.description ||
      "";
    const cleanDesc = rawDesc.replace(/\s+/g, " ").trim().slice(0, 160);

    const canonicalCategory =
      resolvedCategory === "morphy-beds" || resolvedCategory === "traditional-beds"
        ? "beds"
        : resolvedCategory;
    const canonicalUrl = `${getOriginForLocale(locale)}/${locale}/products/${canonicalCategory}/${productSlug}`;

    const languages = {};
    for (const loc of LOCALES) {
      if (isProductAvailableInLocale(metaSource, loc)) {
        languages[hreflangCode(loc)] = `${getOriginForLocale(loc)}/${loc}/products/${canonicalCategory}/${productSlug}`;
      }
    }

    return {
      title: pageTitle,
      description: cleanDesc || undefined,
      alternates: {
        canonical: canonicalUrl,
        languages: Object.keys(languages).length > 0 ? languages : undefined,
      },
      openGraph: {
        title: `${pageTitle} | WallBedKing`,
        description: cleanDesc || undefined,
        url: canonicalUrl,
        images: metaSource.image ? [{ url: metaSource.image }] : undefined,
      },
    };
  } catch {
    return {};
  }
}

export default async function ProductDetailLayout({ children, params }) {
  const { locale, category, product } = await params;

  const [initialProducts, initialBundles] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontBundles(),
  ]);

  // Strictly enforce live Supabase catalog visibility so Hidden / deleted / stale URLs return a real HTTP 404
  if (Array.isArray(initialProducts) && initialProducts.length > 0) {
    const resolvedCategory = resolveCategory(category || "beds", locale);
    let productSlug = product || "";
    try {
      productSlug = decodeURIComponent(productSlug);
    } catch {
      // keep raw slug
    }

    const catalog = buildCatalog(initialProducts, initialBundles);
    const found = findProductBySlug(
      resolvedCategory,
      productSlug,
      catalog.rawCatalog,
      catalog.allFlagships
    );

    if (!found || !isProductVisible(found)) {
      notFound();
    }
  }

  return children;
}
