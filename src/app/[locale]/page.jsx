import { HeroSection } from "@/components/home/HeroSection";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { ProductSlider } from "@/components/home/ProductSlider";
import { NewProductSection } from "@/components/home/NewProductSection";
import { ReviewsSlider } from "@/components/home/ReviewsSlider";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { mapUrlToLocale } from "@/data/slugs";

import enDict from "@/data/dictionaries/en.json";
import usDict from "@/data/dictionaries/us.json";
import deDict from "@/data/dictionaries/de.json";
import frDict from "@/data/dictionaries/fr.json";
import esDict from "@/data/dictionaries/es.json";
import porDict from "@/data/dictionaries/por.json";
import itDict from "@/data/dictionaries/it.json";

const DICTS = {
  en: enDict,
  us: usDict,
  de: deDict,
  fr: frDict,
  es: esDict,
  por: porDict,
  it: itDict,
};

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const titles = {
    en: "WallBedKing – Modular Murphy Beds & Space-Saving Furniture",
    us: "WallBedKing – Modular Murphy Beds & Space-Saving Furniture",
    de: "WallBedKing – Modulare Schrankbetten & Raumsparmöbel",
    fr: "WallBedKing – Lits Escamotables Modulaires & Mobilier Gain de Place",
    es: "WallBedKing – Camas Abatibles Modulares & Muebles para el Hogar",
    por: "WallBedKing – Camas Rebatíveis Modulares & Mobiliário Inteligente",
    it: "WallBedKing – Letti a Scomparsa Modulari & Arredo Salvaspazio",
  };
  return {
    title: titles[locale] || titles.en,
  };
}

export default async function HomePage({ params }) {
  const { locale } = await params;
  const dict = DICTS[locale] || DICTS.en;
  const home = dict.home || DICTS.en.home;

  return (
    <>
      {/* Static Hero Section */}
      <HeroSection />

      {/* Main Content Flow */}
      <div className="relative z-30 bg-wbk-white rounded-none">
        {/* Category Selection Grid */}
        <CategoryGrid />

        {/* Popular Products Slider */}
        <ProductSlider />

        {/* New Product Interactive Showcase */}
        <NewProductSection />

        {/* Customer Reviews Section */}
        <ReviewsSlider />
      </div>
    </>
  );
}
