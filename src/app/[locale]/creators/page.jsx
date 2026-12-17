import { CreatorsLandingClient } from "@/components/creators/CreatorsLandingClient";
import { getCreatorsContent } from "@/data/creators-i18n";

export async function generateMetadata({ params }) {
  const resolved = await params;
  const locale = resolved?.locale || "en";
  const content = getCreatorsContent(locale);
  const meta = content.metadata || {};

  return {
    title:
      meta.title ||
      "For Influencers & Creators | Wall Bed King — Rethink Furniture. Reinvent Space.",
    description:
      meta.description ||
      "Partner with Wall Bed King. Explore Morphy Wall Beds, Smart Tables, Sileopod and Moonchair.",
    openGraph: {
      title: meta.ogTitle || "Wall Bed King — Creator Partnership",
      description:
        meta.ogDescription ||
        "Rethink Furniture. Reinvent Space. Interactive creator partnership showcase.",
    },
  };
}

export default async function CreatorsLandingPage() {
  return <CreatorsLandingClient />;
}
