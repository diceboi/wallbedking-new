import { notFound } from "next/navigation";
import { getStorefrontProducts, getStorefrontBundles } from "@/lib/products-db";
import { buildCatalog, findProductBySlug, isProductVisible } from "@/data/products";
import { resolveCategory } from "@/data/slugs";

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
