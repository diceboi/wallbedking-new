import PRO_DICTIONARIES from "./trade-pro-dictionaries.json";

export const PARTNER_ROLES = [
  { id: "fitter_installer", iconName: "tool" },
  { id: "furniture_maker", iconName: "hammer" },
  { id: "retailer", iconName: "store" },
  { id: "interior_designer", iconName: "compass" },
  { id: "influencer", iconName: "sparkles" },
];

export const PRODUCT_RANGE_MEDIA = {
  classic: {
    image:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/wallbeds/1K/160x200-CV-MORPHY_5.webp",
    href: "/products/beds?collection=morphy",
  },
  studio: {
    image:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/wallbeds/1K/160x200-SV-MORPHY_5.webp",
    href: "/products/beds?collection=morphy",
  },
  integrated: {
    image:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/wallbeds/1K/160x200-IV-MORPHY_5.webp",
    href: "/products/beds?collection=morphy",
  },
};

/**
 * Returns the exact verbatim dictionary from wallbedking-pro.com for the active locale.
 * Maps storefront locale `por` -> `pt`, and `us` -> `en`.
 */
export function getProDictionary(locale) {
  const clean = String(locale || "en").toLowerCase().trim();
  const key = clean === "por" ? "pt" : clean === "us" ? "en" : clean;
  return PRO_DICTIONARIES[key] || PRO_DICTIONARIES.en;
}
