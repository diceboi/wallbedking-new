import { NextResponse } from "next/server";
import { getGiftCardsConfig } from "@/lib/gift-cards-server";

export const dynamic = "force-dynamic";

const noCacheHeaders = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET(request) {
  try {
    const config = await getGiftCardsConfig();
    const isAdmin = request.cookies.get("wbk_admin")?.value === "1";
    const visibleForCurrentUser = config.storefront_mode === "live" || isAdmin;

    return NextResponse.json(
      {
        success: true,
        config,
        isAdmin,
        visibleForCurrentUser,
      },
      { headers: noCacheHeaders }
    );
  } catch (err) {
    console.error("[api/gift-cards/config GET] Error:", err);
    return NextResponse.json(
      {
        success: false,
        config: { storefront_mode: "admin_only", denominations: [100, 200, 500] },
        isAdmin: false,
        visibleForCurrentUser: false,
      },
      { status: 500, headers: noCacheHeaders }
    );
  }
}
