import { NextResponse } from "next/server";
import {
  evaluateGiftCardServer,
  getGiftCardsConfig,
} from "@/lib/gift-cards-server";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const config = await getGiftCardsConfig();
    const isAdmin = request.cookies.get("wbk_admin")?.value === "1";

    if (config.storefront_mode !== "live" && !isAdmin) {
      return NextResponse.json(
        {
          valid: false,
          error: "Gift cards are currently unavailable.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      code,
      redeemableAmount = null,
      currency = null,
      locale = "en",
    } = body || {};

    const result = await evaluateGiftCardServer({
      rawCode: code,
      redeemableAmount,
      currency,
      locale,
    });

    return NextResponse.json({
      valid: result.valid,
      error: result.error,
      appliedAmount: result.appliedAmount,
      remainingAfterOrder: result.remainingAfterOrder,
      giftCard: result.publicInfo,
    });
  } catch (err) {
    console.error("[api/gift-cards/validate POST] Error:", err);
    return NextResponse.json(
      { valid: false, error: err?.message || "Failed to validate gift card." },
      { status: 500 }
    );
  }
}
