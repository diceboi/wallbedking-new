import { NextResponse } from "next/server";
import {
  getAllGiftCards,
  getGiftCardsConfig,
  saveGiftCardsConfig,
  createManualGiftCard,
  updateGiftCardAdmin,
  resendGiftCardEmailAdmin,
  deleteGiftCardAdmin,
  computeGiftCardsStats,
} from "@/lib/gift-cards-server";

export const dynamic = "force-dynamic";

const noCacheHeaders = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET() {
  try {
    const [cards, config] = await Promise.all([
      getAllGiftCards(),
      getGiftCardsConfig(),
    ]);
    const stats = computeGiftCardsStats(cards);

    return NextResponse.json(
      {
        success: true,
        cards,
        config,
        stats,
      },
      { headers: noCacheHeaders }
    );
  } catch (err) {
    console.error("[api/admin/gift-cards GET] Error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to load gift cards." },
      { status: 500, headers: noCacheHeaders }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { card, cards, emailResult } = await createManualGiftCard(body || {});
    const stats = computeGiftCardsStats(cards);
    const config = await getGiftCardsConfig();

    return NextResponse.json(
      {
        success: true,
        card,
        cards,
        config,
        stats,
        emailResult,
      },
      { headers: noCacheHeaders }
    );
  } catch (err) {
    console.error("[api/admin/gift-cards POST] Error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to create gift card." },
      { status: 400, headers: noCacheHeaders }
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();

    // Action 1: Update storefront visibility mode (admin_only <-> live)
    if (body?.action === "update_config") {
      const config = await saveGiftCardsConfig({
        storefront_mode: body.storefront_mode,
        denominations: body.denominations,
      });
      return NextResponse.json(
        { success: true, config },
        { headers: noCacheHeaders }
      );
    }

    // Action 2: Resend gift card email
    if (body?.action === "resend_email") {
      const { card, cards, emailResult } = await resendGiftCardEmailAdmin(
        body.id,
        body.email || null
      );
      const stats = computeGiftCardsStats(cards);
      return NextResponse.json(
        { success: true, card, cards, stats, emailResult },
        { headers: noCacheHeaders }
      );
    }

    // Action 3: Update card status / balance / note
    if (!body?.id) {
      return NextResponse.json(
        { success: false, error: "Gift card id is required." },
        { status: 400, headers: noCacheHeaders }
      );
    }

    const { card, cards } = await updateGiftCardAdmin(body.id, body);
    const stats = computeGiftCardsStats(cards);
    return NextResponse.json(
      { success: true, card, cards, stats },
      { headers: noCacheHeaders }
    );
  } catch (err) {
    console.error("[api/admin/gift-cards PATCH] Error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to update gift card." },
      { status: 400, headers: noCacheHeaders }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Gift card id is required." },
        { status: 400, headers: noCacheHeaders }
      );
    }

    const cards = await deleteGiftCardAdmin(id);
    const stats = computeGiftCardsStats(cards);
    return NextResponse.json(
      { success: true, cards, stats },
      { headers: noCacheHeaders }
    );
  } catch (err) {
    console.error("[api/admin/gift-cards DELETE] Error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to delete gift card." },
      { status: 400, headers: noCacheHeaders }
    );
  }
}
