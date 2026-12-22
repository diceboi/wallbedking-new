import crypto from "crypto";
import { supabaseAdmin } from "@/lib/supabase";
import { ALL_PRODUCTS, RAW_CATALOG } from "@/data/products";
import {
  calculateSofaPrice,
  calculateCabinetPrice,
  isCabinetEligibleSize,
} from "@/lib/products";

export const DELIVERY_OPTIONS = {
  delivery_option_discount: {
    id: "delivery_option_discount",
    label: "Discount Delivery (-5%)",
    cost: 0,
    discountPercent: 5,
    message: "Delivery within 5 - 8 weeks (Extra 5% off your order)",
  },
  delivery_option_economy: {
    id: "delivery_option_economy",
    label: "Free delivery",
    cost: 0,
    discountPercent: 0,
    message: "Delivery within 3 - 5 weeks",
  },
  delivery_option_standard: {
    id: "delivery_option_standard",
    label: "Standard delivery",
    cost: 59,
    discountPercent: 0,
    message: "Delivery within 1 - 3 weeks",
  },
  delivery_option_express: {
    id: "delivery_option_express",
    label: "Express delivery",
    cost: 79,
    discountPercent: 0,
    message: "Delivery within 7 working days",
  },
  delivery_option_pickup: {
    id: "delivery_option_pickup",
    label: "Warehouse Collection",
    cost: 0,
    discountPercent: 0,
    address: "Wall Bed King, Harlow, CM20 2HU. Mon - Fri, 10am - 4pm.",
    message: "To be collected from our warehouse in Harlow, CM20 2HU.",
  },
};

export const PROMO_CODES = {};

// Safe Base32 alphabet (excludes 0/O and 1/I/L to prevent phone/print confusion)
const ORDER_TOKEN_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

const MARKET_PREFIX_MAP = {
  en: "UK",
  uk: "UK",
  gb: "UK",
  us: "US",
  de: "DE",
  fr: "FR",
  es: "ES",
  it: "IT",
  por: "PT",
  pt: "PT",
};

function resolveOrderMarketCode({ locale = "en", wholesale = false } = {}) {
  if (wholesale) return "WS";
  const key = String(locale || "en").trim().toLowerCase();
  return MARKET_PREFIX_MAP[key] || "UK";
}

function randomOrderToken(length = 4) {
  const bytes = crypto.randomBytes(length * 2);
  let out = "";
  const alphaLen = ORDER_TOKEN_ALPHABET.length;
  for (let i = 0; i < bytes.length && out.length < length; i++) {
    out += ORDER_TOKEN_ALPHABET[bytes[i] % alphaLen];
  }
  return out;
}

/**
 * Generate non-sequential, market- and date-aware order reference:
 * Format: WBK-<MARKET><YYMM>-<TOKEN>  (e.g. WBK-UK2612-7K9P, WBK-DE2612-4M8R, WBK-WS2612-9C3X)
 * - Hides total order volume from competitors/customers
 * - Safe Base32 random token (excludes 0/O/1/I/L) with DB uniqueness check
 */
export async function generateOrderNumber(options = {}) {
  const opts = typeof options === "string" ? { locale: options } : options || {};
  const marketCode = resolveOrderMarketCode(opts);
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const prefix = `WBK-${marketCode}${yy}${mm}`;

  for (let attempt = 0; attempt < 8; attempt++) {
    const tokenLen = attempt < 6 ? 4 : 5;
    const candidate = `${prefix}-${randomOrderToken(tokenLen)}`;

    if (!supabaseAdmin) return candidate;

    try {
      const { data, error } = await supabaseAdmin
        .from("orders")
        .select("id")
        .eq("id", candidate)
        .maybeSingle();

      if (error) {
        console.warn("[generateOrderNumber] Uniqueness check notice:", error.message);
        return candidate;
      }
      if (!data) {
        return candidate;
      }
    } catch (err) {
      console.error("[generateOrderNumber] Error checking order uniqueness:", err);
      return candidate;
    }
  }

  return `${prefix}-${randomOrderToken(6)}`;
}

/**
 * Helper to resolve product identifier (id and slug) from cart item
 */
export function resolveProductIdentifiers(item) {
  let numericId = null;
  let slug = item.slug || null;

  for (const field of [item.rawId, item.productId, item.id]) {
    if (typeof field === "number" && field > 0) {
      numericId = field;
      break;
    }
    if (typeof field === "string") {
      const clean = field.replace(/^wbk-/i, "");
      if (/^\d+$/.test(clean)) {
        numericId = parseInt(clean, 10);
        break;
      }
    }
  }

  if (
    !slug &&
    typeof item.productId === "string" &&
    !/^\d+$/.test(item.productId)
  ) {
    slug = item.productId.replace(/^wbk-/i, "");
  }

  if (!numericId || !slug) {
    const found = RAW_CATALOG?.find((p) => {
      if (numericId && p.id === numericId) return true;
      if (slug && p.slug === slug) return true;
      if (
        typeof item.id === "string" &&
        p.slug &&
        (item.id === p.slug || item.id.startsWith(p.slug + "-"))
      )
        return true;
      if (typeof item.rawId === "string" && p.slug && item.rawId === p.slug)
        return true;
      return false;
    });
    if (found) {
      if (!numericId) numericId = found.id;
      if (!slug) slug = found.slug;
    }
  }

  return { numericId, slug };
}

import {
  GIFT_CARD_DENOMINATIONS,
  GIFT_CARD_SLUG,
  getCurrencySymbol,
  isGiftCardItem,
} from "@/lib/gift-cards";

/**
 * Recalculate and validate prices against database or catalog strictly matching the requested currency
 */
export async function validateOrderTotals(
  items = [],
  deliveryOptionId = "delivery_option_economy",
  promoCode = "",
  targetCurrency = "GBP",
  targetLocale = "en",
  customerEmail = "",
  giftCardCode = "",
) {
  let subtotal = 0;
  const validatedItems = [];
  const curr = String(
    targetCurrency ||
      (targetLocale === "us" ? "USD" : targetLocale === "en" ? "GBP" : "EUR"),
  ).toUpperCase();

  // Load active campaigns for server-side promotional pricing validation
  let activeCampaigns = [];
  try {
    const { getCampaigns, isCampaignActive } = await import("@/lib/promotions");
    const allCampaigns = (await getCampaigns({ fresh: true })) || [];
    const now = new Date();
    activeCampaigns = allCampaigns.filter((c) => {
      if (!c || c.status === "inactive") return false;
      if (c.end_date && new Date(c.end_date).getTime() < now.getTime())
        return false;
      return isCampaignActive(c, now);
    });
  } catch (campErr) {
    console.warn(
      "[validateOrderTotals] Could not load promotional campaigns:",
      campErr?.message,
    );
  }

  for (const item of items) {
    const qty = Math.max(1, parseInt(item.quantity || 1, 10));

    // 0. Digital Gift Card item — strictly locked to allowed denominations & currency, never discounted
    if (isGiftCardItem(item)) {
      const opts =
        item.options && typeof item.options === "object"
          ? { ...item.options }
          : {};
      const requestedDenom = Number(opts.denomination ?? item.price ?? 0);
      const validDenom = GIFT_CARD_DENOMINATIONS.includes(requestedDenom)
        ? requestedDenom
        : GIFT_CARD_DENOMINATIONS[0];
      const symbol = getCurrencySymbol(curr);
      const itemTotal = validDenom * qty;
      subtotal += itemTotal;

      validatedItems.push({
        id: item.id || `wbk-gc-${curr.toLowerCase()}-${validDenom}`,
        rawId: `gift-card-${curr}-${validDenom}`,
        sku: `WBK-GC-${curr}-${validDenom}`,
        slug: GIFT_CARD_SLUG,
        parent_category: "gift-cards",
        category: "gift-cards",
        hasActiveSale: false,
        is_gift_card: true,
        title: `Wall Bed King Digital Gift Card — ${symbol}${validDenom}`,
        image: item.image || "/logos/WBK-Logo-New-Gold-Black.webp",
        price: validDenom,
        quantity: qty,
        options: {
          ...opts,
          is_gift_card: true,
          denomination: validDenom,
          currency: curr,
          locale: String(opts.locale || targetLocale || "en").toLowerCase(),
          delivery_mode: opts.delivery_mode === "self" ? "self" : "recipient",
          recipient_name: String(opts.recipient_name || "").trim(),
          recipient_email: String(opts.recipient_email || "")
            .trim()
            .toLowerCase(),
          sender_name: String(opts.sender_name || "").trim(),
          message: String(opts.message || "")
            .trim()
            .slice(0, 400),
        },
        itemTotal,
        isOutOfStock: false,
        stock: 999,
      });
      continue;
    }

    const { numericId, slug } = resolveProductIdentifiers(item);
    let dbProd = null;

    // 1. Try finding product in Supabase directly
    try {
      if (supabaseAdmin && (numericId || slug)) {
        const orClauses = [];
        if (numericId) orClauses.push(`id.eq.${numericId}`);
        if (slug) orClauses.push(`slug.eq.${slug}`);

        const { data } = await supabaseAdmin
          .from("products")
          .select(
            "id, sku, slug, name, category, parent_category, width, length, orientation, price_gbp, price_euro, price_usd, sale_price_gbp, sale_price_euro, sale_price_usd, sale_percent, sale_fix_gbp, sale_fix_euro, sale_fix_usd, stock, visibility, available_locales",
          )
          .or(orClauses.join(","))
          .maybeSingle();

        if (data) {
          dbProd = data;
        }
      }
    } catch (err) {
      console.warn(
        "[validateOrderTotals] Supabase query notice:",
        err?.message,
      );
    }

    // 2. Fallback to local catalog if not found in DB
    const prodSource =
      dbProd ||
      RAW_CATALOG?.find(
        (p) => (numericId && p.id === numericId) || (slug && p.slug === slug),
      );

    let unitPrice = 0;
    let itemHasActiveSale = false;
    const normalizedOptions =
      item.options && typeof item.options === "object"
        ? { ...item.options }
        : {};

    if (prodSource) {
      let regularPrice = null;
      let explicitSalePrice = null;
      let fixedDiscount = null;

      if (curr === "USD") {
        regularPrice =
          prodSource.price_usd != null ? Number(prodSource.price_usd) : null;
        explicitSalePrice =
          prodSource.sale_price_usd != null
            ? Number(prodSource.sale_price_usd)
            : null;
        fixedDiscount =
          prodSource.sale_fix_usd != null
            ? Number(prodSource.sale_fix_usd)
            : null;
      } else if (curr === "EUR") {
        regularPrice =
          prodSource.price_euro != null ? Number(prodSource.price_euro) : null;
        explicitSalePrice =
          prodSource.sale_price_euro != null
            ? Number(prodSource.sale_price_euro)
            : null;
        fixedDiscount =
          prodSource.sale_fix_euro != null
            ? Number(prodSource.sale_fix_euro)
            : null;
      } else {
        regularPrice =
          prodSource.price_gbp != null ? Number(prodSource.price_gbp) : null;
        explicitSalePrice =
          prodSource.sale_price_gbp != null
            ? Number(prodSource.sale_price_gbp)
            : null;
        fixedDiscount =
          prodSource.sale_fix_gbp != null
            ? Number(prodSource.sale_fix_gbp)
            : null;
      }

      // Fallback if price is not populated yet in that currency in DB
      if (regularPrice == null || isNaN(regularPrice) || regularPrice <= 0) {
        regularPrice =
          Number(prodSource.price_gbp) ||
          Number(prodSource.numericPrice) ||
          Number(item.price) ||
          0;
      }

      let finalPrice = regularPrice;
      const percentDiscount =
        prodSource.sale_percent != null
          ? Number(prodSource.sale_percent)
          : null;

      if (
        percentDiscount != null &&
        !isNaN(percentDiscount) &&
        percentDiscount > 0 &&
        percentDiscount < 100
      ) {
        finalPrice = Math.round(regularPrice * (1 - percentDiscount / 100));
      } else if (
        fixedDiscount != null &&
        !isNaN(fixedDiscount) &&
        fixedDiscount > 0
      ) {
        finalPrice = Math.max(0, regularPrice - fixedDiscount);
      } else if (
        explicitSalePrice != null &&
        !isNaN(explicitSalePrice) &&
        explicitSalePrice > 0 &&
        explicitSalePrice < regularPrice
      ) {
        finalPrice = explicitSalePrice;
      }

      // Dynamic promotional campaign discount evaluation
      if (activeCampaigns.length > 0) {
        try {
          const { calculateCampaignDiscount } =
            await import("@/lib/promotions");
          const promo = calculateCampaignDiscount(
            prodSource,
            regularPrice,
            curr,
            activeCampaigns,
            targetLocale,
          );
          if (promo && promo.isPromotional) {
            if (finalPrice == null || promo.finalPrice < finalPrice) {
              finalPrice = promo.finalPrice;
            }
          }
        } catch (e) {
          console.warn(
            "[validateOrderTotals] Promo discount calculation error:",
            e?.message,
          );
        }
      }

      // Morphy sofa surcharge if included
      const isSofaIncluded = Boolean(item.options?.sofaIncluded);
      let sofaSurcharge = 0;
      if (isSofaIncluded) {
        sofaSurcharge = calculateSofaPrice(
          prodSource || item,
          item.options?.orientation,
          item.options?.size,
        );
      }

      // Integrated Morphy cabinet surcharge if included (only UK `en` & >= 90cm, doubles active bed price)
      const isCabinetIncluded =
        Boolean(item.options?.cabinetIncluded) &&
        isCabinetEligibleSize(
          prodSource || item,
          item.options?.size,
          targetLocale,
        );
      let cabinetSurcharge = 0;
      if (isCabinetIncluded) {
        cabinetSurcharge = calculateCabinetPrice(
          prodSource || item,
          item.options?.orientation,
          item.options?.size,
          finalPrice,
          targetLocale,
        );
        normalizedOptions.cabinetIncluded = true;
        normalizedOptions.cabinetPrice = cabinetSurcharge;
      } else if (normalizedOptions.cabinetIncluded) {
        normalizedOptions.cabinetIncluded = false;
        normalizedOptions.cabinetPrice = 0;
      }
      if (isSofaIncluded) {
        normalizedOptions.sofaIncluded = true;
        normalizedOptions.sofaPrice = sofaSurcharge;
      }

      unitPrice = finalPrice + sofaSurcharge + cabinetSurcharge;
      itemHasActiveSale = Boolean(
        regularPrice > 0 && finalPrice > 0 && finalPrice < regularPrice,
      );
    } else {
      // Check if item is a product bundle
      let bundleSource = null;
      try {
        const {
          readLocalBundlesFile,
          enrichBundleWithProducts,
          fetchProductsForComponents,
        } = await import("@/lib/bundles");
        const allBundles = readLocalBundlesFile();
        const found = allBundles.find(
          (b) =>
            (slug && b.slug === slug) ||
            (numericId && b.id === numericId) ||
            (typeof item.id === "string" && b.slug === item.id),
        );
        if (found) {
          const compIds = (found.items || []).map((ci) => ci.product_id);
          const pMap = await fetchProductsForComponents(compIds);
          bundleSource = enrichBundleWithProducts(found, pMap);
        }
      } catch (bundleErr) {
        console.warn(
          "[validateOrderTotals] Bundle check notice:",
          bundleErr.message,
        );
      }

      if (bundleSource) {
        if (curr === "USD") {
          unitPrice = bundleSource.calculated_price_usd;
        } else if (curr === "EUR") {
          unitPrice = bundleSource.calculated_price_euro;
        } else {
          unitPrice = bundleSource.calculated_price_gbp;
        }

        if (activeCampaigns.length > 0) {
          try {
            const { calculateCampaignDiscount } =
              await import("@/lib/promotions");
            const promo = calculateCampaignDiscount(
              { ...bundleSource, is_bundle: true },
              unitPrice,
              curr,
              activeCampaigns,
              targetLocale,
            );
            if (promo && promo.isPromotional && promo.finalPrice < unitPrice) {
              unitPrice = promo.finalPrice;
            }
          } catch (e) {
            console.warn(
              "[validateOrderTotals] Bundle promo error:",
              e?.message,
            );
          }
        }

        const isHidden =
          bundleSource.visibility === "Hidden" ||
          bundleSource.has_hidden_component;
        const isStockZero =
          bundleSource.calculated_stock <= 0 ||
          bundleSource.has_zero_stock_component;
        const isOutOfStock = Boolean(isHidden || isStockZero);

        const itemTotal = unitPrice * qty;
        subtotal += itemTotal;

        validatedItems.push({
          id: item.id || `bundle-${bundleSource.slug}`,
          rawId: bundleSource.id,
          sku:
            item.sku ||
            bundleSource.sku ||
            `BDL-${String(bundleSource.slug || "")
              .toUpperCase()
              .slice(0, 20)}`,
          slug: bundleSource.slug,
          title: item.title || bundleSource.name,
          image: item.image || bundleSource.image,
          price: unitPrice,
          quantity: qty,
          options: item.options || {},
          itemTotal,
          isOutOfStock,
          stock: bundleSource.calculated_stock,
          is_bundle: true,
          bundle_components: (bundleSource.items || []).map((bi) => ({
            product_id: bi.product_id,
            name: bi.product?.name,
            sku: bi.product?.sku,
            quantity: bi.quantity,
          })),
        });
        continue;
      }

      // Custom or modular items not in products catalog (e.g. modular sofa components)
      unitPrice = Math.max(0, Number(item.price) || 0);
    }

    const itemTotal = unitPrice * qty;
    subtotal += itemTotal;

    const isTestProduct = Boolean(
      /test/i.test(prodSource?.name || "") ||
      /test/i.test(prodSource?.slug || "") ||
      /test/i.test(prodSource?.sku || "") ||
      /test/i.test(item?.title || "") ||
      /test/i.test(item?.slug || ""),
    );

    const isHidden =
      prodSource &&
      (String(prodSource.visibility || "").toLowerCase() === "hidden" ||
        prodSource.visibility === false);

    const isStockZero =
      prodSource &&
      prodSource.stock !== undefined &&
      prodSource.stock !== null &&
      Number(prodSource.stock) <= 0;

    const isUnavailableInLocale = Boolean(
      prodSource &&
      Array.isArray(prodSource.available_locales) &&
      prodSource.available_locales.length > 0 &&
      targetLocale &&
      !prodSource.available_locales.some(
        (l) => String(l).toLowerCase() === String(targetLocale).toLowerCase(),
      ),
    );

    // A product is out of stock if its stock is 0 (or if hidden with 0 stock, or unavailable in target storefront locale).
    // Test products (and unlisted items with stock > 0) are always buyable.
    const isOutOfStock = isUnavailableInLocale
      ? true
      : isTestProduct
        ? Boolean(isStockZero)
        : Boolean(isStockZero || (isHidden && isStockZero));

    const resolvedSku = item.sku || prodSource?.sku || item.options?.sku || "";

    validatedItems.push({
      id: item.id || (numericId ? `wbk-${numericId}` : slug),
      rawId: numericId || item.rawId || item.id,
      sku: resolvedSku,
      slug: slug || item.slug || "",
      parent_category:
        prodSource?.parent_category || item.parent_category || "",
      category: prodSource?.category || item.category || "",
      hasActiveSale: itemHasActiveSale,
      title: item.title || prodSource?.name || "Wall Bed King Item",
      image: item.image || prodSource?.image || "",
      price: unitPrice,
      quantity: qty,
      options: normalizedOptions,
      itemTotal,
      isOutOfStock,
      isUnavailableInLocale,
      stock: prodSource?.stock ?? null,
    });
  }

  const nonGiftItems = validatedItems.filter((it) => !isGiftCardItem(it));
  const giftCardPurchaseItems = validatedItems.filter((it) =>
    isGiftCardItem(it),
  );
  const hasGiftCardItems = giftCardPurchaseItems.length > 0;
  const isDigitalOnlyCart =
    validatedItems.length > 0 && nonGiftItems.length === 0;
  const physicalSubtotal =
    Math.round(
      nonGiftItems.reduce((sum, it) => sum + (Number(it.itemTotal) || 0), 0) *
        100,
    ) / 100;
  const giftCardPurchaseSubtotal =
    Math.round(
      giftCardPurchaseItems.reduce(
        (sum, it) => sum + (Number(it.itemTotal) || 0),
        0,
      ) * 100,
    ) / 100;

  // Calculate delivery (digital-only gift card carts always have free instant email delivery)
  let selectedDelivery;
  if (isDigitalOnlyCart) {
    selectedDelivery = {
      id: "digital_email",
      label: "Instant Digital Delivery (Email)",
      cost: 0,
      discountPercent: 0,
      message: "Delivered via email immediately after payment confirmation",
    };
  } else {
    const baseDelivery =
      DELIVERY_OPTIONS[deliveryOptionId] ||
      DELIVERY_OPTIONS.delivery_option_economy;
    selectedDelivery = { ...baseDelivery };
    try {
      const { getCheckoutSettingsForLocale } =
        await import("@/lib/checkout-settings");
      const { config: localeCheckoutConfig } =
        await getCheckoutSettingsForLocale(targetLocale);
      const configuredOpt =
        localeCheckoutConfig?.shipping?.[selectedDelivery.id];
      if (configuredOpt) {
        selectedDelivery = {
          ...selectedDelivery,
          label: configuredOpt.label || selectedDelivery.label,
          message: configuredOpt.message || selectedDelivery.message,
          cost:
            configuredOpt.cost !== undefined
              ? Number(configuredOpt.cost) || 0
              : selectedDelivery.cost,
          discountPercent:
            configuredOpt.discountPercent !== undefined
              ? Number(configuredOpt.discountPercent) || 0
              : selectedDelivery.discountPercent,
        };
      }
    } catch (e) {
      // Fallback to baseDelivery
    }
  }

  const shippingAmount = isDigitalOnlyCart
    ? 0
    : Number(selectedDelivery.cost) || 0;

  // Calculate discount (coupons & slow-delivery discount apply ONLY to physical products, never to gift card purchases)
  let couponDiscountAmount = 0;
  let deliveryDiscountAmount = 0;
  let couponResult = {
    valid: false,
    coupon: null,
    discountAmount: 0,
    error: null,
    publicInfo: null,
  };
  const normalizedPromo = (promoCode || "").toUpperCase().trim();

  if (normalizedPromo && nonGiftItems.length > 0 && physicalSubtotal > 0) {
    try {
      const { evaluateCouponServer } = await import("@/lib/coupons-server");
      couponResult = await evaluateCouponServer({
        rawCode: normalizedPromo,
        items: nonGiftItems,
        subtotal: physicalSubtotal,
        currency: curr,
        locale: targetLocale,
        customerEmail,
      });
      if (couponResult.valid) {
        couponDiscountAmount = Math.min(
          physicalSubtotal,
          Number(couponResult.discountAmount) || 0,
        );
      }
    } catch (cpnErr) {
      console.warn(
        "[validateOrderTotals] Coupon evaluation notice:",
        cpnErr?.message,
      );
    }
  }

  const deliveryDiscountPct = isDigitalOnlyCart
    ? 0
    : Number(
        selectedDelivery.discountPercent ??
          (selectedDelivery.id === "delivery_option_discount" ? 5 : 0),
      ) || 0;

  const canStackDeliveryDiscount =
    !couponResult.valid ||
    Boolean(couponResult.coupon?.allow_stack_with_delivery_discount);

  if (
    deliveryDiscountPct > 0 &&
    physicalSubtotal > 0 &&
    canStackDeliveryDiscount
  ) {
    deliveryDiscountAmount =
      Math.round(physicalSubtotal * (deliveryDiscountPct / 100) * 100) / 100;
  }

  const discountAmount = Math.min(
    physicalSubtotal,
    Math.round((couponDiscountAmount + deliveryDiscountAmount) * 100) / 100,
  );

  const effectivePromoLabel = couponResult.valid
    ? couponResult.coupon.code
    : deliveryDiscountAmount > 0
      ? `DELIVERY-${deliveryDiscountPct}%`
      : null;

  // Gift card stored-value redemption (stackable with coupons, sales, and promos; cannot buy another gift card)
  let giftCardDiscountAmount = 0;
  let appliedGiftCardCode = null;
  let giftCardResult = {
    valid: false,
    error: null,
    appliedAmount: 0,
    remainingAfterOrder: 0,
    publicInfo: null,
  };
  const trimmedGiftCode = String(giftCardCode || "").trim();
  if (trimmedGiftCode) {
    try {
      const { evaluateGiftCardServer } =
        await import("@/lib/gift-cards-server");
      const redeemableBase = Math.max(
        0,
        Math.round((physicalSubtotal - discountAmount + shippingAmount) * 100) /
          100,
      );
      giftCardResult = await evaluateGiftCardServer({
        rawCode: trimmedGiftCode,
        redeemableAmount: redeemableBase,
        currency: curr,
        locale: targetLocale,
      });
      if (giftCardResult.valid && giftCardResult.appliedAmount > 0) {
        giftCardDiscountAmount = giftCardResult.appliedAmount;
        appliedGiftCardCode =
          giftCardResult.publicInfo?.code || trimmedGiftCode.toUpperCase();
      }
    } catch (gcErr) {
      console.warn(
        "[validateOrderTotals] Gift card evaluation notice:",
        gcErr?.message,
      );
    }
  }

  const totalBeforeGiftCard = Math.max(
    0,
    Math.round((subtotal - discountAmount + shippingAmount) * 100) / 100,
  );
  const totalAmount = Math.max(
    0,
    Math.round((totalBeforeGiftCard - giftCardDiscountAmount) * 100) / 100,
  );
  const vatAmount = Math.round((totalAmount / 6) * 100) / 100; // 20% included UK VAT is 1/6th of gross

  const hasOutOfStockItems = validatedItems.some((it) => it.isOutOfStock);
  const outOfStockItems = validatedItems.filter((it) => it.isOutOfStock);

  return {
    items: validatedItems,
    hasOutOfStockItems,
    outOfStockItems,
    subtotal,
    physicalSubtotal,
    giftCardPurchaseSubtotal,
    hasGiftCardItems,
    isDigitalOnlyCart,
    couponDiscountAmount,
    deliveryDiscountAmount,
    discountAmount,
    promoCode: effectivePromoLabel,
    couponResult,
    giftCardCode: appliedGiftCardCode,
    giftCardDiscountAmount,
    giftCardResult: {
      valid: giftCardResult.valid,
      error: giftCardResult.error,
      appliedAmount: giftCardResult.appliedAmount,
      remainingAfterOrder: giftCardResult.remainingAfterOrder,
      publicInfo: giftCardResult.publicInfo,
    },
    delivery: selectedDelivery,
    shippingAmount,
    vatAmount,
    totalBeforeGiftCard,
    totalAmount,
    currency: curr,
  };
}
