"use client";

import { useMemo } from "react";
import { useLocale } from "@/context/LocaleContext";
import { useCategories } from "@/context/CategoriesContext";
import { useProductCatalog } from "@/context/ProductCatalogContext";
import { isProductAvailableInLocale } from "@/lib/products";
import { Container } from "@/components/ui/Container";
import { CategoryTileGrid } from "@/components/ui/CategoryTileGrid";

export function CategoryGrid() {
  const { locale } = useLocale();
  const { categories, featuredCategories } = useCategories();
  const { allProducts } = useProductCatalog();

  const displayCategories = useMemo(() => {
    const list =
      categories && categories.length > 0 ? categories : featuredCategories;
    const available = list.filter((cat) => {
      if (cat.is_visible === false) return false;
      if (cat.id === "beds" && cat.slug === "beds") return false;
      const catKey = cat.id || cat.slug;
      if (allProducts && allProducts[catKey] && locale) {
        const catProds = allProducts[catKey];
        if (Array.isArray(catProds)) {
          if (catProds.length === 0) return false;
          const hasAvailable = catProds.some((p) =>
            isProductAvailableInLocale(p, locale),
          );
          if (!hasAvailable) return false;
        }
      }
      return true;
    });

    const sorted = [...available].sort(
      (a, b) => (a.display_order ?? 999) - (b.display_order ?? 999),
    );
    const featured = sorted.filter((c) => c.is_featured !== false);
    return featured.length >= 4 ? featured : sorted;
  }, [categories, featuredCategories, allProducts, locale]);

  if (!displayCategories || displayCategories.length === 0) return null;

  return (
    <section className="w-full bg-wbk-white pt-14 sm:pt-20 pb-4">
      <Container>
        <CategoryTileGrid categories={displayCategories} columns={4} />
      </Container>
    </section>
  );
}
