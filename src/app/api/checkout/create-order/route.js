import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { validateOrderTotals, generateOrderNumber } from "@/lib/orders";
import { getPaymentConfig } from "@/lib/payments";
import { isCountryAllowedForLocale, normalizeCountryName } from "@/lib/countries";
import { isGiftCardItem } from "@/lib/gift-cards";
import {
  extractMetaTrackingFromRequest,
  sendMetaCapiPurchaseForOrder,
} from "@/lib/meta-capi";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      items,
      customer,
      shippingAddress,
      billingAddress,
      deliveryOption,
      promoCode,
      giftCardCode = "",
      affiliateCode = "",
      paymentMethod = "card",
      userId = null,
      notes = "",
      locale = "en",
      currency = null,
      companyEntity = null,
      metaTracking = null,
    } = body || {};

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Cart is empty." },
        { status: 400 },
      );
    }

    const isDigitalOnlyRequest = items.every((it) => isGiftCardItem(it));

    if (
      !customer?.email ||
      (!isDigitalOnlyRequest &&
        (!shippingAddress?.address1 ||
          !shippingAddress?.city ||
          !shippingAddress?.postcode))
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required customer or shipping address fields.",
        },
        { status: 400 },
      );
    }

    if (
      !isDigitalOnlyRequest &&
      shippingAddress?.country &&
      !isCountryAllowedForLocale(shippingAddress.country, locale)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: `Delivery to ${shippingAddress.country} is not supported on the ${String(locale).toUpperCase()} storefront.`,
        },
        { status: 400 },
      );
    }

    const paymentConfig = getPaymentConfig(locale, currency);
    const targetCurrency = (currency || paymentConfig.currency).toUpperCase();
    const targetEntity = companyEntity || paymentConfig.entity;

    // 1. Server-side validation of prices and totals strictly matching market currency
    const calculation = await validateOrderTotals(
      items,
      deliveryOption,
      promoCode,
      targetCurrency,
      locale,
      customer?.email || "",
      giftCardCode,
    );

    if (calculation?.hasOutOfStockItems) {
      const outNames = calculation.outOfStockItems
        .map((i) => i.title)
        .join(", ");
      return NextResponse.json(
        {
          success: false,
          error: `Sorry, the following item(s) are currently out of stock or unavailable: ${outNames}. Please remove them from your cart to proceed.`,
          outOfStock: true,
        },
        { status: 400 },
      );
    }

    const isFullyPaidByGiftCard =
      paymentMethod === "gift_card" &&
      calculation.totalAmount === 0 &&
      calculation.giftCardDiscountAmount > 0 &&
      Boolean(calculation.giftCardCode);

    if (paymentMethod === "gift_card" && !isFullyPaidByGiftCard) {
      return NextResponse.json(
        {
          success: false,
          error:
            calculation.giftCardResult?.error ||
            "Gift card balance does not cover the full order total. Please select a payment method for the remaining balance.",
        },
        { status: 400 },
      );
    }

    const safeShippingAddress =
      shippingAddress && typeof shippingAddress === "object"
        ? {
            ...shippingAddress,
            country: normalizeCountryName(shippingAddress.country, locale),
          }
        : {};
    if (calculation.isDigitalOnlyCart) {
      if (!safeShippingAddress.address1)
        safeShippingAddress.address1 = "Digital Delivery (Email)";
      if (!safeShippingAddress.city) safeShippingAddress.city = "Digital";
      if (!safeShippingAddress.postcode)
        safeShippingAddress.postcode = "DIGITAL";
    }

    const customerName =
      [
        safeShippingAddress.firstName || customer.firstName || "",
        safeShippingAddress.lastName || customer.lastName || "",
      ]
        .filter(Boolean)
        .join(" ") ||
      customer.name ||
      "Valued Customer";

    const orderId = await generateOrderNumber({ locale });

    const resolvedAffiliateCode = String(
      affiliateCode ||
        (calculation.couponResult?.valid &&
        calculation.couponResult?.coupon?.is_influencer
          ? calculation.couponResult.coupon.code
          : ""),
    )
      .trim()
      .toUpperCase();

    const metaTrack = extractMetaTrackingFromRequest(request, metaTracking);
    const hasMetaTrack = Boolean(
      metaTrack.fbp ||
      metaTrack.fbc ||
      metaTrack.client_ip ||
      metaTrack.user_agent,
    );

    const orderRecord = {
      id: orderId,
      user_id: userId || null,
      status: isFullyPaidByGiftCard
        ? "paid"
        : paymentMethod === "paypal" || paymentMethod === "stripe"
          ? "pending"
          : "processing",
      payment_status: isFullyPaidByGiftCard ? "paid" : "unpaid",
      payment_method: isFullyPaidByGiftCard ? "gift_card" : paymentMethod,
      customer_name: customerName,
      customer_email: customer.email.trim().toLowerCase(),
      customer_phone: customer.phone || "",
      shipping_address: {
        ...safeShippingAddress,
        locale: locale || "en",
        company_entity: targetEntity,
        ...(resolvedAffiliateCode
          ? { affiliate_code: resolvedAffiliateCode }
          : {}),
        ...(hasMetaTrack ? { _meta_tracking: metaTrack } : {}),
        ...(calculation.giftCardCode && calculation.giftCardDiscountAmount > 0
          ? {
              gift_card_code: calculation.giftCardCode,
              gift_card_amount: calculation.giftCardDiscountAmount,
            }
          : {}),
        ...(calculation.isDigitalOnlyCart ? { is_digital_only: true } : {}),
      },
      billing_address: billingAddress || safeShippingAddress,
      items: calculation.items,
      currency: targetCurrency,
      subtotal: calculation.subtotal,
      discount_amount: calculation.discountAmount,
      promo_code: calculation.promoCode || null,
      shipping_amount: calculation.shippingAmount,
      vat_amount: calculation.vatAmount,
      total_amount: calculation.totalAmount,
      delivery_option: calculation.delivery.id,
      delivery_label: calculation.delivery.label,
      delivery_message: calculation.delivery.message,
      customer_notes: notes || "",
      admin_notes: [
        `[Entity: ${targetEntity}]`,
        `[Locale: ${locale || "en"}]`,
        resolvedAffiliateCode ? `[Affiliate: ${resolvedAffiliateCode}]` : null,
        calculation.giftCardCode && calculation.giftCardDiscountAmount > 0
          ? `[GiftCard: ${calculation.giftCardCode} (-${calculation.giftCardDiscountAmount} ${targetCurrency})]`
          : null,
        calculation.isDigitalOnlyCart ? `[DigitalGiftCardOrder]` : null,
      ]
        .filter(Boolean)
        .join(" "),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // 2. Persist order into Supabase
    let savedToDb = false;
    if (supabaseAdmin) {
      try {
        const { error: insertError } = await supabaseAdmin
          .from("orders")
          .insert([orderRecord]);

        if (insertError) {
          console.error(
            "[Create Order] Supabase insert error:",
            insertError.message,
          );
        } else {
          savedToDb = true;
          console.log(
            `[Create Order] Order ${orderId} successfully persisted in Supabase.`,
          );
        }
      } catch (dbErr) {
        console.error(
          "[Create Order] Supabase insert exception:",
          dbErr.message,
        );
      }
    }

    // 2b. If 100% paid with a Gift Card, redeem balance & send Meta CAPI Purchase immediately
    if (isFullyPaidByGiftCard) {
      try {
        const { redeemGiftCardForPaidOrder } =
          await import("@/lib/gift-cards-server");
        await redeemGiftCardForPaidOrder(orderRecord);
      } catch (gcErr) {
        console.error(
          "[Create Order] Gift card immediate redemption error:",
          gcErr,
        );
      }
      try {
        await sendMetaCapiPurchaseForOrder(orderRecord, {
          fbp: metaTrack.fbp,
          fbc: metaTrack.fbc,
          clientIp: metaTrack.client_ip,
          userAgent: metaTrack.user_agent,
          sourceUrl: metaTrack.source_url,
          locale: locale || "en",
          entity: targetEntity,
        });
      } catch (capiErr) {
        console.warn(
          "[Create Order] Meta CAPI notice:",
          capiErr?.message || capiErr,
        );
      }
    }

    // 3. For direct orders (not handled by async gateways like PayPal/Stripe checkout), send confirmation email immediately
    if (paymentMethod !== "paypal" && paymentMethod !== "stripe") {
      try {
        const { sendOrderConfirmationEmail } = await import("@/lib/email");
        await sendOrderConfirmationEmail(
          { ...orderRecord, locale: locale || "en" },
          locale || "en",
        );
      } catch (emailErr) {
        console.warn(
          "[Create Order] Direct order email trigger notice:",
          emailErr,
        );
      }
    }

    return NextResponse.json({
      success: true,
      orderId: orderRecord.id,
      total: orderRecord.total_amount,
      savedToDb,
      paidByGiftCard: isFullyPaidByGiftCard,
      order: orderRecord,
    });
  } catch (err) {
    console.error("[Create Order] Handler error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || "Failed to process order creation",
      },
      { status: 500 },
    );
  }
}
