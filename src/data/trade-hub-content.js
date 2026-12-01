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
    slug: "classic-morphy-bed",
    image:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/wallbeds/1K/160x200-CV-MORPHY_5.webp",
    hoverImage:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/wallbeds/1K/160x200-CV-MORPHY_1-m.webp",
    href: "/products/beds/classic-morphy-bed",
    isIntegrated: false,
    colors: ["#A5988E", "#D2AA7C", "#E4E0DE", "#090A0A"],
  },
  studio: {
    slug: "studio-morphy-bed",
    image:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/wallbeds/1K/160x200-SV-MORPHY_5.webp",
    hoverImage:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/wallbeds/1K/160x200-SV-MORPHY_1-m.webp",
    href: "/products/beds/studio-morphy-bed",
    isIntegrated: false,
    colors: ["#A5988E", "#D2AA7C", "#E4E0DE", "#090A0A"],
  },
  integrated: {
    slug: "integrated-morphy-bed",
    image:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/wallbeds/1K/160x200-IV-MORPHY_5.webp",
    hoverImage:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/wallbeds/1K/160x200-IV-MORPHY_1-m.webp",
    href: "/products/beds/integrated-morphy-bed",
    isIntegrated: true,
    colors: ["#A5988E", "#D2AA7C", "#E4E0DE", "#090A0A"],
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
