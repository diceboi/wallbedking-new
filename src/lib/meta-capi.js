import crypto from "crypto";

const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID || "1241080515923812";
const META_CAPI_ACCESS_TOKEN =
  process.env.META_CAPI_ACCESS_TOKEN ||
  "EAAVFYJQxIqwBRy11kfxemrKPhD8xCmxR5r7noxXZCupFGLGMJ99X0UvWkFIQ1vp3syFiXpoeIHtDaCUGLEbVOonHHB8jFlo5FyfUCwlLP81HBE7XDTyJxTZA2AZBNJJGfqUrTO4FISTL1FURadtH0ZAFHWRTkHXO4WBSBpL4S4AgNAB3AV5d72eGMZC5V074yWQZDZD";

const META_GRAPH_VERSION = "v21.0";

const COUNTRY_NAME_TO_ISO = {
  "united kingdom": "gb",
  uk: "gb",
  "great britain": "gb",
  england: "gb",
  scotland: "gb",
  wales: "gb",
  "united states": "us",
  usa: "us",
  "united states of america": "us",
  germany: "de",
  deutschland: "de",
  france: "fr",
  spain: "es",
  españa: "es",
  espana: "es",
  italy: "it",
  italia: "it",
  portugal: "pt",
  netherlands: "nl",
  belgium: "be",
  austria: "at",
  österreich: "at",
  ireland: "ie",
  luxembourg: "lu",
  denmark: "dk",
  sweden: "se",
  sverige: "se",
  schweden: "se",
  suède: "se",
  suede: "se",
  suecia: "se",
  suécia: "se",
  svezia: "se",
  poland: "pl",
  czechia: "cz",
  "czech republic": "cz",
  hungary: "hu",
  croatia: "hr",
  hrvatska: "hr",
  slovenia: "si",
  slovakia: "sk",
  romania: "ro",
  bulgaria: "bg",
  greece: "gr",
  finland: "fi",
  estonia: "ee",
  latvia: "lv",
  lithuania: "lt",
  switzerland: "ch",
  norway: "no",
  canada: "ca",
};

/**
 * Hash string using SHA-256 according to Meta CAPI specification
 */
function sha256(val) {
  if (!val) return "";
  return crypto
    .createHash("sha256")
    .update(String(val).trim().toLowerCase())
    .digest("hex");
}

function normalizeCountryIso(rawCountry, fallbackLocale = "en") {
  const clean = String(rawCountry || "")
    .trim()
    .toLowerCase();
  if (clean.length === 2 && /^[a-z]{2}$/.test(clean)) {
    return clean === "uk" ? "gb" : clean;
  }
  if (clean && COUNTRY_NAME_TO_ISO[clean]) {
    return COUNTRY_NAME_TO_ISO[clean];
  }
  const loc = String(fallbackLocale || "en").toLowerCase();
  if (loc === "en") return "gb";
  if (loc === "us") return "us";
  if (loc === "por" || loc === "pt") return "pt";
  if (["de", "fr", "es", "it"].includes(loc)) return loc;
  return "";
}

function normalizeCity(rawCity) {
  return String(rawCity || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function normalizeZip(rawZip) {
  return String(rawZip || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function isPlaceholder(val) {
  const s = String(val || "")
    .trim()
    .toLowerCase();
  return (
    !s || s === "missing" || s === "n/a" || s === "digital" || s === "city"
  );
}

/**
 * Extract Meta tracking fields (fbp, fbc, clientIp, userAgent, sourceUrl) from a Next.js Request + optional body payload.
 */
export function extractMetaTrackingFromRequest(request, bodyMeta = null) {
  const clientIp =
    request?.headers?.get?.("cf-connecting-ip") ||
    request?.headers?.get?.("x-forwarded-for")?.split(",")?.[0]?.trim() ||
    request?.headers?.get?.("x-real-ip") ||
    bodyMeta?.client_ip ||
    "";

  const userAgent =
    request?.headers?.get?.("user-agent") || bodyMeta?.user_agent || "";

  const cookieFbp = request?.cookies?.get?.("_fbp")?.value || "";
  const cookieFbc = request?.cookies?.get?.("_fbc")?.value || "";

  const fbp = String(bodyMeta?.fbp || cookieFbp || "").trim();
  const fbc = String(bodyMeta?.fbc || cookieFbc || "").trim();
  const sourceUrl = String(
    bodyMeta?.sourceUrl ||
      bodyMeta?.source_url ||
      request?.headers?.get?.("referer") ||
      "",
  ).trim();

  return {
    fbp: fbp || undefined,
    fbc: fbc || undefined,
    client_ip: clientIp || undefined,
    user_agent: userAgent || undefined,
    source_url: sourceUrl || undefined,
  };
}

/**
 * Format order items into Meta CAPI `content_ids`, `contents`, and `num_items`
 * matching the browser Pixel format (`SKU_...`) for seamless deduplication.
 */
function buildMetaItemsCustomData(items = []) {
  if (!Array.isArray(items) || items.length === 0) {
    return {};
  }
  const contents = [];
  const contentIds = [];
  let numItems = 0;

  for (const it of items) {
    const rawId = String(
      it?.rawId || it?.productId || it?.id || it?.sku || "WBK",
    );
    const formattedId = rawId.startsWith("SKU_") ? rawId : `SKU_${rawId}`;
    const qty = Math.max(1, parseInt(it?.quantity || 1, 10));
    const itemPrice = Math.max(0, Number(it?.price) || 0);

    contentIds.push(formattedId);
    contents.push({
      id: formattedId,
      quantity: qty,
      item_price: itemPrice,
    });
    numItems += qty;
  }

  return {
    content_type: "product",
    content_ids: contentIds,
    contents,
    num_items: numItems,
  };
}

/**
 * Sends a server-side Purchase event to Meta Conversions API (CAPI)
 * Deduplicated with browser-side pixel via identical `event_id` (orderId).
 */
export async function sendMetaCapiPurchase({
  orderId,
  amount,
  currency = "EUR",
  email = "",
  phone = "",
  firstName = "",
  lastName = "",
  city = "",
  postcode = "",
  country = "",
  locale = "en",
  externalId = "",
  fbp = "",
  fbc = "",
  clientIp = "",
  userAgent = "",
  sourceUrl = "https://www.wallbedking.com",
  items = [],
  testEventCode = null,
}) {
  const numAmount = Number(amount);
  if (!orderId || !Number.isFinite(numAmount) || numAmount < 0) {
    console.warn(
      "[Meta CAPI] Missing orderId or invalid amount, skipping event.",
    );
    return { success: false, skipped: true };
  }

  try {
    const userData = {};

    if (!isPlaceholder(email)) {
      userData.em = [sha256(email)];
    }

    if (!isPlaceholder(phone)) {
      const cleanPhone = String(phone).replace(/[^0-9]/g, "");
      if (cleanPhone.length >= 6) {
        userData.ph = [sha256(cleanPhone)];
      }
    }

    if (!isPlaceholder(firstName)) {
      userData.fn = [sha256(firstName)];
    }

    if (!isPlaceholder(lastName)) {
      userData.ln = [sha256(lastName)];
    }

    const normCity = normalizeCity(city);
    if (!isPlaceholder(city) && normCity) {
      userData.ct = [sha256(normCity)];
    }

    const normZip = normalizeZip(postcode);
    if (!isPlaceholder(postcode) && normZip) {
      userData.zp = [sha256(normZip)];
    }

    const isoCountry = normalizeCountryIso(country, locale);
    if (isoCountry) {
      userData.country = [sha256(isoCountry)];
    }

    const resolvedExternalId = externalId || email || orderId;
    if (!isPlaceholder(resolvedExternalId)) {
      userData.external_id = [sha256(resolvedExternalId)];
    }

    if (fbp && String(fbp).trim()) {
      userData.fbp = String(fbp).trim();
    }

    if (fbc && String(fbc).trim()) {
      userData.fbc = String(fbc).trim();
    }

    if (clientIp && String(clientIp).trim()) {
      userData.client_ip_address = String(clientIp).trim();
    }

    if (userAgent && String(userAgent).trim()) {
      userData.client_user_agent = String(userAgent).trim();
    }

    const itemCustomData = buildMetaItemsCustomData(items);

    const eventData = {
      event_name: "Purchase",
      event_time: Math.floor(Date.now() / 1000),
      event_id: String(orderId), // Matches browser fbq Purchase eventID for deduplication
      event_source_url: sourceUrl || "https://www.wallbedking.com",
      action_source: "website",
      user_data: userData,
      custom_data: {
        currency: String(currency || "GBP").toUpperCase(),
        value: Math.round(numAmount * 100) / 100,
        order_id: String(orderId),
        ...itemCustomData,
      },
    };

    const payload = { data: [eventData] };
    const effectiveTestCode =
      testEventCode || process.env.META_CAPI_TEST_EVENT_CODE || null;
    if (effectiveTestCode) {
      payload.test_event_code = effectiveTestCode;
    }

    const apiUrl = `https://graph.facebook.com/${META_GRAPH_VERSION}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(META_CAPI_ACCESS_TOKEN)}`;

    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await res.json();
    if (res.ok && result?.events_received) {
      console.log(
        `[Meta CAPI] Purchase sent successfully for order ${orderId} (${eventData.custom_data.currency} ${eventData.custom_data.value}, fbp=${Boolean(userData.fbp)}, fbc=${Boolean(userData.fbc)}, ip=${Boolean(userData.client_ip_address)})`,
      );
      return { success: true, result };
    } else {
      console.warn(
        `[Meta CAPI] Non-OK response for order ${orderId}:`,
        res.status,
        result,
      );
      return { success: false, status: res.status, result };
    }
  } catch (err) {
    console.warn(
      `[Meta CAPI] Request error for order ${orderId}:`,
      err?.message || err,
    );
    return { success: false, error: err?.message || String(err) };
  }
}

/**
 * Convenience wrapper to send a rich Meta CAPI Purchase event directly from an order record
 * (merges saved `_meta_tracking` from checkout with any live request metadata).
 */
export async function sendMetaCapiPurchaseForOrder(order, ctx = {}) {
  if (!order || !order.id) return { success: false, skipped: true };

  let addr = {};
  if (typeof order.shipping_address === "string") {
    try {
      addr = JSON.parse(order.shipping_address);
    } catch {
      addr = {};
    }
  } else if (
    order.shipping_address &&
    typeof order.shipping_address === "object"
  ) {
    addr = order.shipping_address;
  }

  const savedMeta =
    addr._meta_tracking && typeof addr._meta_tracking === "object"
      ? addr._meta_tracking
      : {};

  const effectiveLocale = String(
    ctx.locale || order.locale || addr.locale || "en",
  ).toLowerCase();

  const entity = String(
    ctx.entity ||
      addr.company_entity ||
      (effectiveLocale === "en" ? "UK" : "INTERNATIONAL"),
  ).toUpperCase();

  const defaultDomain =
    effectiveLocale === "en" || (entity === "UK" && effectiveLocale !== "us")
      ? "https://www.wallbedking.co.uk"
      : "https://www.wallbedking.com";

  const nameParts = String(order.customer_name || "")
    .trim()
    .split(/\s+/);
  const firstName = addr.firstName || nameParts[0] || "";
  const lastName = addr.lastName || nameParts.slice(1).join(" ") || "";

  const resolvedCurrency = String(
    order.currency ||
      (effectiveLocale === "en"
        ? "GBP"
        : effectiveLocale === "us"
          ? "USD"
          : "EUR"),
  ).toUpperCase();

  return sendMetaCapiPurchase({
    orderId: order.id,
    amount: Number(order.total_amount ?? order.subtotal ?? 0),
    currency: resolvedCurrency,
    email: order.customer_email || "",
    phone: order.customer_phone || addr.phone || "",
    firstName,
    lastName,
    city: addr.city || "",
    postcode: addr.postal_code || addr.postcode || addr.zip || "",
    country: addr.country || "",
    locale: effectiveLocale,
    externalId: order.user_id || order.customer_email || order.id,
    fbp: ctx.fbp || savedMeta.fbp || "",
    fbc: ctx.fbc || savedMeta.fbc || "",
    clientIp: ctx.clientIp || savedMeta.client_ip || "",
    userAgent: ctx.userAgent || savedMeta.user_agent || "",
    sourceUrl:
      ctx.sourceUrl ||
      savedMeta.source_url ||
      `${defaultDomain}/${effectiveLocale}/thanks`,
    items: Array.isArray(order.items) ? order.items : [],
    testEventCode: ctx.testEventCode || null,
  });
}
