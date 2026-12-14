import { NextResponse } from "next/server";
import {
  getAllCoupons,
  saveAllCoupons,
  sanitizeCouponPayload,
  normalizeCouponCode,
  computeCouponsAnalytics,
  addAffiliatePayoutRecord,
} from "@/lib/coupons-server";

export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

function mergeCurrencyMaps(target, source) {
  for (const [curr, val] of Object.entries(source || {})) {
    const n = Number(val) || 0;
    if (n > 0) {
      target[curr] = Math.round(((target[curr] || 0) + n) * 100) / 100;
    }
  }
}

function buildInfluencersPayload(allCoupons, analytics) {
  const nowMs = Date.now();
  const influencerCoupons = allCoupons.filter((c) => Boolean(c.is_influencer));

  const totals = {
    totalPartners: 0,
    activeCampaigns: 0,
    expiredCampaigns: 0,
    pausedCampaigns: 0,
    totalClicks: 0,
    totalOrders: 0,
    paidOrders: 0,
    conversionRate: 0,
    revenueByCurrency: {},
    commissionByCurrency: {},
    payableCommissionByCurrency: {},
    pendingCommissionByCurrency: {},
    paidOutByCurrency: {},
    clicksByLocale: {},
  };

  const partnerKeys = new Set();

  const campaigns = influencerCoupons.map((c) => {
    const st = analytics[c.code] || {
      clicks: 0,
      clicksByLocale: {},
      clicksByDate: {},
      recentClicks: [],
      lastClickAt: null,
      lastLandingPath: null,
      ordersCount: 0,
      paidOrdersCount: 0,
      conversionRate: 0,
      revenueByCurrency: {},
      commissionByCurrency: {},
      payableCommissionByCurrency: {},
      pendingCommissionByCurrency: {},
      paidOutByCurrency: {},
      payouts: [],
      recentOrders: [],
    };

    const isExpired = Boolean(c.end_date && nowMs > new Date(c.end_date).getTime());
    const isScheduled = Boolean(c.start_date && nowMs < new Date(c.start_date).getTime());
    const effectiveStatus = !c.active
      ? "paused"
      : isExpired
        ? "expired"
        : isScheduled
          ? "scheduled"
          : "active";

    if (effectiveStatus === "active") totals.activeCampaigns++;
    else if (effectiveStatus === "expired") totals.expiredCampaigns++;
    else if (effectiveStatus === "paused") totals.pausedCampaigns++;

    const pKey = (c.influencer_email || c.influencer_handle || c.influencer_name || c.code)
      .trim()
      .toLowerCase();
    partnerKeys.add(pKey);

    totals.totalClicks += Number(st.clicks || 0);
    totals.totalOrders += Number(st.ordersCount || 0);
    totals.paidOrders += Number(st.paidOrdersCount || 0);

    mergeCurrencyMaps(totals.revenueByCurrency, st.revenueByCurrency);
    mergeCurrencyMaps(totals.commissionByCurrency, st.commissionByCurrency);
    mergeCurrencyMaps(totals.payableCommissionByCurrency, st.payableCommissionByCurrency);
    mergeCurrencyMaps(totals.pendingCommissionByCurrency, st.pendingCommissionByCurrency);
    mergeCurrencyMaps(totals.paidOutByCurrency, st.paidOutByCurrency);

    for (const [loc, cnt] of Object.entries(st.clicksByLocale || {})) {
      totals.clicksByLocale[loc] = (totals.clicksByLocale[loc] || 0) + (Number(cnt) || 0);
    }

    // Compute remaining unpaid balance per currency: max(0, payable - paidOut)
    const unpaidPayableByCurrency = {};
    for (const [curr, payableVal] of Object.entries(st.payableCommissionByCurrency || {})) {
      const paidVal = Number(st.paidOutByCurrency?.[curr] || 0);
      const rem = Math.max(0, Math.round((Number(payableVal) - paidVal) * 100) / 100);
      if (rem > 0) unpaidPayableByCurrency[curr] = rem;
    }

    return {
      ...c,
      effectiveStatus,
      isExpired,
      isScheduled,
      stats: {
        ...st,
        unpaidPayableByCurrency,
      },
    };
  });

  totals.totalPartners = partnerKeys.size;
  totals.conversionRate =
    totals.totalClicks > 0
      ? Math.round((totals.totalOrders / totals.totalClicks) * 1000) / 10
      : 0;

  // Overall remaining unpaid payable commission across all partners
  const unpaidPayableByCurrency = {};
  for (const camp of campaigns) {
    mergeCurrencyMaps(unpaidPayableByCurrency, camp.stats?.unpaidPayableByCurrency);
  }
  totals.unpaidPayableByCurrency = unpaidPayableByCurrency;

  return { campaigns, totals };
}

export async function GET() {
  try {
    const allCoupons = await getAllCoupons();
    const influencerCoupons = allCoupons.filter((c) => Boolean(c.is_influencer));
    const analytics = await computeCouponsAnalytics(influencerCoupons);
    const { campaigns, totals } = buildInfluencersPayload(allCoupons, analytics);

    return NextResponse.json(
      {
        success: true,
        campaigns,
        totals,
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (err) {
    console.error("[api/admin/influencers GET] Error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load influencers" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (body?.action === "record_payout") {
      if (!body.code || !body.amount || Number(body.amount) <= 0) {
        return NextResponse.json(
          { success: false, error: "Valid code and positive payout amount required." },
          { status: 400, headers: NO_CACHE_HEADERS }
        );
      }
      await addAffiliatePayoutRecord(body.code, {
        amount: body.amount,
        currency: body.currency || "GBP",
        note: body.note || "",
      });
    } else if (body?.action === "toggle_active") {
      const id = body.id;
      if (!id) {
        return NextResponse.json(
          { success: false, error: "Missing campaign id." },
          { status: 400, headers: NO_CACHE_HEADERS }
        );
      }
      const allCoupons = await getAllCoupons();
      const updated = allCoupons.map((c) =>
        c.id === id
          ? { ...c, active: Boolean(body.active), updated_at: new Date().toISOString() }
          : c
      );
      await saveAllCoupons(updated);
    } else if (body?.action === "save_influencer") {
      const couponInput = { ...(body.coupon || {}), is_influencer: true };
      const allCoupons = await getAllCoupons();
      const existingIdx = couponInput.id
        ? allCoupons.findIndex((c) => c.id === couponInput.id)
        : -1;
      const existing = existingIdx >= 0 ? allCoupons[existingIdx] : null;
      const sanitized = sanitizeCouponPayload(couponInput, existing);

      const duplicate = allCoupons.find(
        (c) =>
          normalizeCouponCode(c.code) === sanitized.code &&
          c.id !== sanitized.id
      );
      if (duplicate) {
        return NextResponse.json(
          { success: false, error: `Code "${sanitized.code}" already exists.` },
          { status: 400, headers: NO_CACHE_HEADERS }
        );
      }

      const updated = [...allCoupons];
      if (existingIdx >= 0) {
        updated[existingIdx] = sanitized;
      } else {
        updated.unshift(sanitized);
      }
      await saveAllCoupons(updated);
    } else {
      return NextResponse.json(
        { success: false, error: "Unsupported action." },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const allCoupons = await getAllCoupons();
    const influencerCoupons = allCoupons.filter((c) => Boolean(c.is_influencer));
    const analytics = await computeCouponsAnalytics(influencerCoupons);
    const { campaigns, totals } = buildInfluencersPayload(allCoupons, analytics);

    return NextResponse.json(
      {
        success: true,
        campaigns,
        totals,
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (err) {
    console.error("[api/admin/influencers POST] Error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update influencer data" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Missing campaign id." },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }
    const allCoupons = await getAllCoupons();
    const filtered = allCoupons.filter((c) => c.id !== id);
    await saveAllCoupons(filtered);

    const influencerCoupons = filtered.filter((c) => Boolean(c.is_influencer));
    const analytics = await computeCouponsAnalytics(influencerCoupons);
    const { campaigns, totals } = buildInfluencersPayload(filtered, analytics);

    return NextResponse.json(
      {
        success: true,
        campaigns,
        totals,
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (err) {
    console.error("[api/admin/influencers DELETE] Error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to delete influencer campaign" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
