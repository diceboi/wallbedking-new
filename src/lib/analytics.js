"use client";

export const GTM_ID_UK = process.env.NEXT_PUBLIC_GTM_ID_UK || "GTM-NF5VPKX";
export const GTM_ID_EU = process.env.NEXT_PUBLIC_GTM_ID_EU || "GTM-WBV7QDZL";
export const GTM_ID_US = process.env.NEXT_PUBLIC_GTM_ID_US || "GTM-NFQT94XD";
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || "G-G6BY900NX4";
export const GOOGLE_ADS_ID =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "AW-1027644124";
export const GOOGLE_ADS_ID_FR =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID_FR || "AW-16657832054";
export const GOOGLE_ADS_CONV_LABEL_UK = "AW-1027644124/gxpBCL3v2XMQ3LWC6gM";
export const GOOGLE_ADS_CONV_LABEL_US =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_CONV_LABEL_US || "";
export const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID || "1241080515923812";

const FBC_STORAGE_KEY = "wbk_meta_fbc_v1";
const FBP_STORAGE_KEY = "wbk_meta_fbp_v1";
const LAST_PURCHASE_ITEMS_KEY = "wbk_last_purchase_items_v1";
const FBC_TTL_MS = 90 * 24 * 60 * 60 * 1000; // 90 days per Meta specification

/**
 * Get GTM Container ID for the current locale/market
 */
export function getGtmContainerId(locale = "en") {
  if (locale === "us") return GTM_ID_US;
  if (locale === "en") return GTM_ID_UK;
  return GTM_ID_EU;
}

function readCookie(name) {
  if (typeof document === "undefined") return "";
  try {
    const match = document.cookie.match(
      new RegExp(`(?:^|;\\s*)${name}=([^;]+)`),
    );
    return match ? decodeURIComponent(match[1]) : "";
  } catch {
    return "";
  }
}

/**
 * Capture Meta `fbclid` query parameter from URL and persist formatted `_fbc` (`fb.1.<ts>.<fbclid>`)
 * so click attribution survives page navigation and Stripe/PayPal redirects.
 */
export function captureMetaClickIds() {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const fbclid = params.get("fbclid");
    if (fbclid && fbclid.trim()) {
      const fbcValue = `fb.1.${Date.now()}.${fbclid.trim()}`;
      const record = JSON.stringify({
        value: fbcValue,
        expiresAt: Date.now() + FBC_TTL_MS,
      });
      localStorage.setItem(FBC_STORAGE_KEY, record);
      sessionStorage.setItem(FBC_STORAGE_KEY, record);
      // Mirror into _fbc first-party cookie if not already set by Meta Pixel
      if (!readCookie("_fbc")) {
        const maxAge = Math.floor(FBC_TTL_MS / 1000);
        document.cookie = `_fbc=${encodeURIComponent(fbcValue)}; path=/; max-age=${maxAge}; SameSite=Lax`;
      }
    }

    const cookieFbp = readCookie("_fbp");
    if (cookieFbp) {
      localStorage.setItem(FBP_STORAGE_KEY, cookieFbp);
    }
  } catch {
    // ignore storage restrictions
  }
}

/**
 * Return current browser Meta tracking identifiers (`fbp`, `fbc`, `sourceUrl`)
 * to forward to server-side Checkout / PayPal / Stripe APIs for CAPI attribution.
 */
export function getMetaTrackingData() {
  if (typeof window === "undefined") return {};
  try {
    captureMetaClickIds();

    let fbp = readCookie("_fbp");
    if (!fbp) {
      fbp = localStorage.getItem(FBP_STORAGE_KEY) || "";
    }

    let fbc = readCookie("_fbc");
    if (!fbc) {
      const raw =
        sessionStorage.getItem(FBC_STORAGE_KEY) ||
        localStorage.getItem(FBC_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed?.value &&
          (!parsed.expiresAt || Date.now() < parsed.expiresAt)
        ) {
          fbc = parsed.value;
        }
      }
    }

    return {
      fbp: fbp || undefined,
      fbc: fbc || undefined,
      sourceUrl: window.location.href,
    };
  } catch {
    return {};
  }
}

/**
 * Cache purchased cart items briefly in sessionStorage right before redirecting to PayPal/Stripe
 * so the /thanks page always has full item details for Meta Pixel `contents` & GA4.
 */
export function saveLastPurchaseItems(items = []) {
  if (
    typeof window === "undefined" ||
    !Array.isArray(items) ||
    items.length === 0
  )
    return;
  try {
    sessionStorage.setItem(LAST_PURCHASE_ITEMS_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function readAndClearLastPurchaseItems() {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(LAST_PURCHASE_ITEMS_KEY);
    if (!raw) return [];
    sessionStorage.removeItem(LAST_PURCHASE_ITEMS_KEY);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Safely invoke window.fbq even if the async script is still initializing.
 */
function safeFbq(...args) {
  if (typeof window === "undefined") return;
  if (typeof window.fbq === "function") {
    window.fbq(...args);
    return;
  }
  // Retry briefly if layout script has not attached window.fbq yet
  let attempts = 0;
  const timer = setInterval(() => {
    attempts += 1;
    if (typeof window.fbq === "function") {
      clearInterval(timer);
      window.fbq(...args);
    } else if (attempts >= 40) {
      clearInterval(timer);
    }
  }, 100);
}

/**
 * SHA-256 hash helper for browser environment (used for Google Ads Enhanced Conversions)
 */
async function hashEmailBrowser(email) {
  if (!email || typeof window === "undefined" || !window.crypto?.subtle)
    return "";
  try {
    const msgBuffer = new TextEncoder().encode(email.trim().toLowerCase());
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return "";
  }
}

/**
 * Update Google Consent Mode v2 and Meta Pixel consent
 */
export function updateConsent({ analytics = false, marketing = false }) {
  if (typeof window === "undefined") return;

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      window.dataLayer.push(arguments);
    };

  // Google Consent Mode v2 Update
  window.gtag("consent", "update", {
    ad_storage: marketing ? "granted" : "denied",
    ad_user_data: marketing ? "granted" : "denied",
    ad_personalization: marketing ? "granted" : "denied",
    analytics_storage: analytics ? "granted" : "denied",
  });

  // Meta Pixel Consent Update
  safeFbq("consent", marketing ? "grant" : "revoke");

  // Notify GTM listeners of consent change
  window.dataLayer.push({
    event: "consent_update",
    consent_analytics: analytics,
    consent_marketing: marketing,
  });
}

/**
 * Track PageView event
 */
export function trackPageView(url = "") {
  if (typeof window === "undefined") return;

  captureMetaClickIds();

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "page_view",
    page_path: url || window.location.pathname,
  });

  safeFbq("track", "PageView");
}

/**
 * Track Product View (GA4 `view_item` + Meta `ViewContent`)
 */
export function trackViewItem({
  id = "",
  name = "",
  category = "",
  variant = "",
  price = 0,
  currency = "EUR",
}) {
  if (typeof window === "undefined") return;

  const itemPrice = Number(price) || 0;
  const sku = String(id).startsWith("SKU_") ? String(id) : `SKU_${id}`;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "view_item",
    ecommerce: {
      currency: currency.toUpperCase(),
      value: itemPrice,
      items: [
        {
          item_id: sku,
          item_name: name,
          item_category: category,
          item_variant: variant,
          price: itemPrice,
          quantity: 1,
        },
      ],
    },
  });

  safeFbq("track", "ViewContent", {
    content_name: name,
    content_category: category,
    content_ids: [sku],
    content_type: "product",
    value: itemPrice,
    currency: currency.toUpperCase(),
  });
}

/**
 * Track Add to Cart (GA4 `add_to_cart` + Meta `AddToCart`)
 */
export function trackAddToCart({
  id = "",
  name = "",
  category = "",
  variant = "",
  price = 0,
  quantity = 1,
  currency = "EUR",
}) {
  if (typeof window === "undefined") return;

  const itemPrice = Number(price) || 0;
  const itemQty = Number(quantity) || 1;
  const sku = String(id).startsWith("SKU_") ? String(id) : `SKU_${id}`;

  const lineValue = Math.round(itemPrice * itemQty * 100) / 100;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "add_to_cart",
    ecommerce: {
      currency: currency.toUpperCase(),
      value: lineValue,
      items: [
        {
          item_id: sku,
          item_name: name,
          item_category: category,
          item_variant: variant,
          price: itemPrice,
          quantity: itemQty,
        },
      ],
    },
    // Backwards-compatibility keys for US GTM (GTM-NFQT94XD) DLV macros
    "DLV - ecommerce": { value: lineValue },
    "DLV - ecommerce.value": lineValue,
  });

  safeFbq("track", "AddToCart", {
    content_name: name,
    content_category: category,
    content_ids: [sku],
    content_type: "product",
    value: lineValue,
    currency: currency.toUpperCase(),
  });
}

/**
 * Track Initiate Checkout (GA4 `begin_checkout` + Meta `InitiateCheckout`)
 */
export function trackInitiateCheckout({
  total = 0,
  currency = "EUR",
  items = [],
  locale = "en",
}) {
  if (
    typeof window === "undefined" ||
    !Array.isArray(items) ||
    items.length === 0
  )
    return;

  const numTotal = Math.round((Number(total) || 0) * 100) / 100;
  const upperCurrency = String(currency || "GBP").toUpperCase();
  const formattedItems = items.map((it) => {
    const rawId = String(it.rawId || it.productId || it.id || "WBK");
    return {
      item_id: rawId.startsWith("SKU_") ? rawId : `SKU_${rawId}`,
      item_name: it.title || it.name || "Wall Bed King Product",
      item_category: it.options?.type || it.category || "Wall Bed",
      item_variant: it.options?.size || it.variant || "",
      price: Number(it.price) || 0,
      quantity: Number(it.quantity) || 1,
      affiliation: String(locale || "en").toUpperCase(),
    };
  });

  const numItems = formattedItems.reduce((sum, i) => sum + i.quantity, 0);

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "begin_checkout",
    ecommerce: {
      currency: upperCurrency,
      value: numTotal,
      items: formattedItems,
    },
  });

  safeFbq("track", "InitiateCheckout", {
    value: numTotal,
    currency: upperCurrency,
    content_type: "product",
    content_ids: formattedItems.map((i) => i.item_id),
    contents: formattedItems.map((i) => ({
      id: i.item_id,
      quantity: i.quantity,
      item_price: i.price,
    })),
    num_items: numItems,
  });
}

/**
 * Track Remove from Cart (GA4 `remove_from_cart`)
 */
export function trackRemoveFromCart({
  id = "",
  name = "",
  price = 0,
  quantity = 1,
  currency = "EUR",
}) {
  if (typeof window === "undefined") return;

  const itemPrice = Number(price) || 0;
  const itemQty = Number(quantity) || 1;
  const sku = String(id).startsWith("SKU_") ? String(id) : `SKU_${id}`;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "remove_from_cart",
    ecommerce: {
      currency: currency.toUpperCase(),
      value: itemPrice * itemQty,
      items: [
        {
          item_id: sku,
          item_name: name,
          price: itemPrice,
          quantity: itemQty,
        },
      ],
    },
  });
}

/**
 * Track Purchase (GA4 `purchase` + Meta `Purchase` + Google Ads Conversion)
 * Deduplicated across page reloads via sessionStorage and with Meta CAPI via identical `eventID` (orderId).
 */
export async function trackPurchase({
  orderId = "",
  total = 0,
  currency = "EUR",
  items = [],
  email = "",
  locale = "en",
}) {
  if (typeof window === "undefined" || !orderId) return;

  const cleanOrderId = String(orderId).trim();
  const dedupeKey = `wbk_tracked_purchase_${cleanOrderId}`;
  try {
    if (sessionStorage.getItem(dedupeKey) === "1") {
      return;
    }
    sessionStorage.setItem(dedupeKey, "1");
  } catch {
    // ignore storage errors
  }

  const numTotal = Math.round((Number(total) || 0) * 100) / 100;
  const upperCurrency = String(currency || "GBP").toUpperCase();
  const hashedEmail = await hashEmailBrowser(email);

  // Normalize items array to GA4 & Meta standard (matches server-side CAPI `SKU_...` IDs)
  const formattedItems = (items || []).map((it) => {
    const rawId = String(it.rawId || it.productId || it.id || it.sku || "WBK");
    return {
      item_id: rawId.startsWith("SKU_") ? rawId : `SKU_${rawId}`,
      item_name: it.title || it.name || "Wall Bed King Product",
      item_category: it.options?.type || it.category || "Wall Bed",
      item_variant: it.options?.size || it.variant || "",
      price: Number(it.price) || 0,
      quantity: Number(it.quantity) || 1,
      affiliation: String(locale || "en").toUpperCase(),
    };
  });

  const numItems = formattedItems.reduce((sum, i) => sum + i.quantity, 0);

  const normLocale = String(locale || "en").toLowerCase();

  // 1. GA4 & GTM Ecommerce Purchase
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "purchase",
    market: normLocale,
    ecommerce: {
      transaction_id: cleanOrderId,
      value: numTotal,
      currency: upperCurrency,
      items: formattedItems,
    },
    sha256ConversionMail: hashedEmail || undefined,
    // Backwards-compatibility keys for US GTM (GTM-NFQT94XD) DLV macros
    "DLV - ecommerce": { value: numTotal },
    "DLV - ecommerce.value": numTotal,
    "DLV - sha256ConversionMail": hashedEmail || undefined,
  });

  // 2. Meta Pixel Purchase (queued safely even during early hydration, deduplicated with CAPI via eventID)
  const metaPurchaseParams = {
    value: numTotal,
    currency: upperCurrency,
    content_type: "product",
    order_id: cleanOrderId,
  };
  if (formattedItems.length > 0) {
    metaPurchaseParams.content_ids = formattedItems.map((i) => i.item_id);
    metaPurchaseParams.contents = formattedItems.map((i) => ({
      id: i.item_id,
      quantity: i.quantity,
      item_price: i.price,
    }));
    metaPurchaseParams.num_items = numItems;
  }

  safeFbq("track", "Purchase", metaPurchaseParams, {
    eventID: cleanOrderId,
  });

  // 3. Google Ads Direct Conversion Event — strictly scoped per market!
  // NEVER fall back to UK (AW-1027644124) for US or EU locales (US is handled by GTM-NFQT94XD, EU by GTM-WBV7QDZL).
  if (typeof window.gtag === "function") {
    let sendTo = null;
    if (normLocale === "en") {
      sendTo = GOOGLE_ADS_CONV_LABEL_UK;
    } else if (normLocale === "fr") {
      sendTo = `${GOOGLE_ADS_ID_FR}/purchase`;
    } else if (normLocale === "us" && GOOGLE_ADS_CONV_LABEL_US) {
      sendTo = GOOGLE_ADS_CONV_LABEL_US;
    }

    if (sendTo) {
      window.gtag("event", "conversion", {
        send_to: sendTo,
        value: numTotal,
        currency: upperCurrency,
        transaction_id: cleanOrderId,
      });
    }
  }
}
