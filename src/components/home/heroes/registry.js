"use client";

import { DefaultClassicHero } from "./DefaultClassicHero";
import { EditorialSplitHero } from "./EditorialSplitHero";
import { ChristmasHeroFriday } from "./ChristmasHeroFriday";
import { ChristmasHeroMonday } from "./ChristmasHeroMonday";

/**
 * HERO_COMPONENTS Registry
 * -----------------------------------------------------------------------------
 * Add any custom React Hero component here and it immediately becomes selectable:
 *   1. As the Default Homepage Hero (when no campaign is active) in /admin/pricing
 *   2. Inside any Pricing & Discounts campaign's "Hero Banner" tab
 *
 * To add a new Hero:
 *   1. Create `src/components/home/heroes/MyNewHero.jsx`
 *   2. Import it above and add an entry to `HERO_COMPONENTS` below.
 */
export const DEFAULT_HERO_COMPONENT_ID = "default-classic";

export const HERO_COMPONENTS = [
  {
    id: "default-classic",
    name: "Default Classic Hero",
    description:
      "Full-bleed centered hero with NewYork display title, dark vignette, and centered CTA buttons.",
    file: "src/components/home/heroes/DefaultClassicHero.jsx",
    previewImage: "/hero2.webp",
    tags: ["Default", "Full-bleed"],
    Component: DefaultClassicHero,
  },
  {
    id: "editorial-split",
    name: "Editorial Split Hero",
    description:
      "Architectural 50/50 split hero: warm light editorial copy & guarantees on the left, full-height image on the right.",
    file: "src/components/home/heroes/EditorialSplitHero.jsx",
    previewImage: "/hero2.webp",
    tags: ["Split 50/50", "Light"],
    Component: EditorialSplitHero,
  },
  {
    id: "christmas-friday",
    name: "Christmas Friday Hero",
    description:
      "Bottom-left editorial overlay hero leaving the right side of the photo unobstructed (great starter template).",
    file: "src/components/home/heroes/ChristmasHeroFriday.jsx",
    previewImage: "/hero2.webp",
    tags: ["Christmas", "Campaign"],
    Component: ChristmasHeroFriday,
  },
  {
    id: "christmas-monday",
    name: "Christmas Monday Hero",
    description:
      "Bottom-left editorial overlay hero leaving the right side of the photo unobstructed (great starter template).",
    file: "src/components/home/heroes/ChristmasHeroMonday.jsx",
    previewImage: "/hero2.webp",
    tags: ["Christmas", "Campaign"],
    Component: ChristmasHeroMonday,
  },
];

export function getHeroComponentEntry(id) {
  if (!id) return null;
  return HERO_COMPONENTS.find((entry) => entry.id === id) || null;
}

export function getHeroComponentById(id) {
  const entry = getHeroComponentEntry(id);
  return entry?.Component || DefaultClassicHero;
}
