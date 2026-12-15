import { CreatorsLandingClient } from "@/components/creators/CreatorsLandingClient";

export const metadata = {
  title: "Creator Partnership | Wall Bed King — Rethink Furniture. Reinvent Space.",
  description:
    "Partner with Wall Bed King. Explore Morphy Wall Beds, Smart Tables, Sileopod and Moonchair — flexible creator collaborations with free products, affiliate commissions, fixed fees, or a mix.",
  openGraph: {
    title: "Wall Bed King — Creator Partnership",
    description:
      "Rethink Furniture. Reinvent Space. Interactive creator partnership showcase for Morphy Wall Beds, Smart Tables, Sileopod & Moonchair.",
  },
};

export default async function CreatorsLandingPage() {
  return <CreatorsLandingClient />;
}
