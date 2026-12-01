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

// Profession-specific hero/opportunity editorial feature photos from wallbedking-pro.com
export const PROFESSION_FEATURE_IMAGES = {
  fitter_installer: {
    src: "/images/trade-pro/fitter.webp",
    alt: "Wall Bed King installation partner",
  },
  furniture_maker: {
    src: "/images/trade-pro/cabinets.webp",
    alt: "Custom cabinetry integrated with Wall Bed King mechanism",
  },
  retailer: {
    src: "/images/trade-pro/retailer.webp",
    alt: "Furniture showroom displaying Wall Bed King",
  },
  interior_designer: {
    src: "/images/trade-pro/14.webp",
    alt: "Interior design wall bed living space",
  },
  influencer: {
    src: "/images/trade-pro/influencer.webp",
    alt: "Content creator showcasing Wall Bed King room transformation",
  },
};

// Benefits section card images (exact wallbedking-pro.com mapping)
export const BENEFIT_CARD_IMAGES = [
  "/images/trade-pro/factory.webp",
  "/images/trade-pro/cabinets.webp",
  "/images/trade-pro/customers.webp",
  "/images/trade-pro/map.webp",
  "/images/trade-pro/marketing.webp",
  "/images/trade-pro/technical-support.webp",
];

export const INFLUENCER_BENEFIT_IMAGES = [
  "/images/trade-pro/influencer.webp",
  "/images/trade-pro/influencer2.webp",
  "/images/trade-pro/marketing.webp",
  "/images/trade-pro/13.webp",
];

// Asymmetric 6-photo editorial showcase gallery (exact wallbedking-pro.com mosaic)
export const SHOWCASE_GALLERY_IMAGES = {
  row1Big: {
    src: "/images/trade-pro/1.webp",
    alt: "Wall bed with bespoke storage cabinets",
  },
  row1Small1: {
    src: "/images/trade-pro/2.webp",
    alt: "Modern foldaway wall bed closed",
  },
  row1Small2: {
    src: "/images/trade-pro/6.webp",
    alt: "Wall bed with integrated sofa module",
  },
  row2Small1: {
    src: "/images/trade-pro/7.webp",
    alt: "Oak finish Murphy wall bed",
  },
  row2Small2: {
    src: "/images/trade-pro/12.webp",
    alt: "Wall bed in contemporary living space",
  },
  row2Big: {
    src: "/images/trade-pro/13.webp",
    alt: "Sage green wall bed in living room",
  },
};

// USP 4-card images ("Why Wall Bed King")
export const USP_CARD_IMAGES = [
  "/images/trade-pro/shield.webp",
  "/images/trade-pro/piston.webp",
  "/images/trade-pro/typeflex.webp",
  "/images/trade-pro/sizeflex.webp",
];

// Logistics 3-card images
export const LOGISTICS_CARD_IMAGES = [
  "/images/trade-pro/order.webp",
  "/images/trade-pro/shipping.webp",
  "/images/trade-pro/package.webp",
];

// Market 6-card images ("Who's Buying Wall Beds?")
export const MARKET_CARD_IMAGES = [
  "/images/trade-pro/home-owners.jpg",
  "/images/trade-pro/airbnb.webp",
  "/images/trade-pro/design-architect.jpg",
  "/images/trade-pro/conversions.jpg",
  "/images/trade-pro/camper.webp",
  "/images/trade-pro/tiny-home-builders.jpg",
];

/**
 * Returns the exact verbatim dictionary from wallbedking-pro.com for the active locale.
 * Maps storefront locale `por` -> `pt`, and `us` -> `en`.
 */
export function getProDictionary(locale) {
  const clean = String(locale || "en").toLowerCase().trim();
  const key = clean === "por" ? "pt" : clean === "us" ? "en" : clean;
  return PRO_DICTIONARIES[key] || PRO_DICTIONARIES.en;
}
