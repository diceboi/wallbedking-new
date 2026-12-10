import { NextResponse } from "next/server";
import Stripe from "stripe";
import { supabaseAdmin } from "@/lib/supabase";
import { getPaymentConfig } from "@/lib/payments";
import { generateOrderNumber } from "@/lib/orders";
import { getAllowedCountryCodes } from "@/lib/countries";
import { buildStripeSuccessUrl } from "@/lib/stripe-fulfillment";
import { extractMetaTrackingFromRequest } from "@/lib/meta-capi";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      line_items,
      cartId,
      orderId,
      success_url,
      cancel_url,
      locale = "en",
      currency = null,
      customer,
      customerEmail,
    } = body;

    if (!line_items || !Array.isArray(line_items) || line_items.length === 0) {
      return NextResponse.json(
        { error: "Missing or empty line_items in request." },
        { status: 400 },
      );
    }

    const referenceId =
      orderId && String(orderId).startsWith("WBK-")
        ? orderId
        : await generateOrderNumber({ locale });
    const paymentConfig = getPaymentConfig(locale, currency);
    const targetCurrencyLower = paymentConfig.stripeCurrency;
    const clientEmail = (customerEmail || customer?.email || "")
      .trim()
      .toLowerCase();

    console.log(
      `[Stripe Checkout] Initiating session for entity: ${paymentConfig.entity} (${paymentConfig.companyName}), Currency: ${targetCurrencyLower.toUpperCase()}, Locale: ${locale}, Direct Stripe: ${Boolean(paymentConfig.stripeSecretKey)}`,
    );

    // Server-side authoritative price validation against Supabase database
    let authoritativeLineItems = line_items;
    let isDigitalOnlySession = false;
    let appliedGiftCardMeta = {};
    if (Array.isArray(body.items) && body.items.length > 0) {
      try {
        const { validateOrderTotals } = await import("@/lib/orders");
        const { isGiftCardItem } = await import("@/lib/gift-cards");
        const valCalc = await validateOrderTotals(
          body.items,
          body.deliveryOption || "delivery_option_economy",
          body.promoCode || "",
          targetCurrencyLower.toUpperCase(),
          locale,
          clientEmail,
          body.giftCardCode || "",
        );

        if (valCalc?.hasOutOfStockItems) {
          const outNames = valCalc.outOfStockItems
            .map((i) => i.title)
            .join(", ");
          return NextResponse.json(
            {
              error: `Sorry, the following item(s) are currently out of stock or unavailable: ${outNames}. Please remove them from your cart to proceed.`,
              outOfStock: true,
            },
            { status: 400 },
          );
        }

        isDigitalOnlySession = Boolean(valCalc?.isDigitalOnlyCart);
        if (valCalc?.giftCardCode && valCalc?.giftCardDiscountAmount > 0) {
          appliedGiftCardMeta = {
            gift_card_code: valCalc.giftCardCode,
            gift_card_amount: String(valCalc.giftCardDiscountAmount),
          };
        }

        if (valCalc?.items && valCalc.items.length > 0) {
          // Physical items get coupon + delivery discount AND gift card stored-value credit;
          // Gift card items being purchased are NEVER discounted.
          const physicalGross = Number(valCalc.physicalSubtotal) || 0;
          const physicalAfterPromo = Math.max(
            0,
            physicalGross - (Number(valCalc.discountAmount) || 0),
          );
          const shippingGross = Number(valCalc.shippingAmount) || 0;
          const redeemableTotal = physicalAfterPromo + shippingGross;
          const gcCredit = Math.min(
            redeemableTotal,
            Number(valCalc.giftCardDiscountAmount) || 0,
          );
          const remainingAfterGcRatio =
            redeemableTotal > 0
              ? Math.max(0, (redeemableTotal - gcCredit) / redeemableTotal)
              : 1;
          const physicalPromoMultiplier =
            physicalGross > 0
              ? Math.max(0, physicalAfterPromo / physicalGross)
              : 1;

          const recomputed = valCalc.items.map((it) => {
            const isGcPurchase = isGiftCardItem(it);
            const effectiveUnitPrice = isGcPurchase
              ? it.price
              : Math.round(
                  it.price *
                    physicalPromoMultiplier *
                    remainingAfterGcRatio *
                    100,
                ) / 100;
            const unitAmountPence = Math.max(
              0,
              Math.round(effectiveUnitPrice * 100),
            );
            const optionsDesc = isGcPurchase
              ? [
                  it.options?.delivery_mode === "recipient" &&
                  it.options?.recipient_email
                    ? `Digital delivery to ${it.options.recipient_email}`
                    : "Digital delivery to your email",
                  "Never expires",
                ].join(" | ")
              : [
                  it.sku && !/^\d+$/.test(String(it.sku).trim())
                    ? `SKU: ${it.sku}`
                    : null,
                  it.options?.size,
                  it.options?.orientation,
                  it.options?.type,
                  it.options?.sofaIncluded ? "Morphy Sofa Included" : null,
                  it.options?.cabinetIncluded ? "Cabinet Included" : null,
                  gcCredit > 0
                    ? `Gift Card ${valCalc.giftCardCode} applied`
                    : null,
                ]
                  .filter(Boolean)
                  .join(" | ");

            return {
              price_data: {
                currency: targetCurrencyLower,
                product_data: {
                  name: it.title,
                  description: optionsDesc || "Wall Bed King Product",
                  metadata: {
                    sku: it.sku || "",
                    slug: it.slug || "",
                  },
                },
                unit_amount: unitAmountPence,
              },
              quantity: it.quantity || 1,
            };
          });

          if (shippingGross > 0) {
            const adjustedShippingPence = Math.max(
              0,
              Math.round(shippingGross * remainingAfterGcRatio * 100),
            );
            if (adjustedShippingPence > 0) {
              recomputed.push({
                price_data: {
                  currency: targetCurrencyLower,
                  product_data: {
                    name: valCalc.delivery?.label || "Delivery",
                    description:
                      valCalc.delivery?.message || "Standard Delivery",
                  },
                  unit_amount: adjustedShippingPence,
                },
                quantity: 1,
              });
            }
          }

          authoritativeLineItems = recomputed;
        }
      } catch (err) {
        console.warn(
          "[Stripe Route] Authoritative database price validation notice:",
          err,
        );
      }
    }

    // 1. Direct Stripe Checkout Session creation if secret key is present for this entity
    if (paymentConfig.stripeSecretKey) {
      const stripe = new Stripe(paymentConfig.stripeSecretKey);

      let effectiveSuccessUrl = `${paymentConfig.domain}/${locale}/thanks?session_id={CHECKOUT_SESSION_ID}&order_id=${encodeURIComponent(
        referenceId,
      )}&cart_id=${encodeURIComponent(cartId || "")}`;

      if (success_url) {
        try {
          effectiveSuccessUrl = buildStripeSuccessUrl(success_url, {
            orderId: referenceId,
            cartId: cartId || "",
          });
        } catch {
          // keep fallback
        }
      }

      const stripeMetaTrack = extractMetaTrackingFromRequest(request, body?.metaTracking);

      const sessionPayload = {
        payment_method_types: ["card"],
        customer_email: clientEmail || undefined,
        line_items: authoritativeLineItems.map((item) => ({
          price_data: {
            currency: item.price_data?.currency || targetCurrencyLower,
            product_data: {
              name:
                item.price_data?.product_data?.name || "Wall Bed King Product",
              description:
                item.price_data?.product_data?.description || undefined,
            },
            unit_amount: item.price_data?.unit_amount,
          },
          quantity: item.quantity || 1,
        })),
        mode: "payment",
        success_url: effectiveSuccessUrl,
        cancel_url: cancel_url || `${paymentConfig.domain}/${locale}/cart`,
        client_reference_id: referenceId,
        metadata: {
          order_id: referenceId,
          cart_id: cartId || "",
          company_entity: paymentConfig.entity,
          locale,
          ...(stripeMetaTrack.fbp ? { meta_fbp: String(stripeMetaTrack.fbp).slice(0, 200) } : {}),
          ...(stripeMetaTrack.fbc ? { meta_fbc: String(stripeMetaTrack.fbc).slice(0, 200) } : {}),
          ...(stripeMetaTrack.client_ip ? { meta_ip: String(stripeMetaTrack.client_ip).slice(0, 80) } : {}),
          ...(stripeMetaTrack.user_agent ? { meta_ua: String(stripeMetaTrack.user_agent).slice(0, 450) } : {}),
          ...appliedGiftCardMeta,
        },
        phone_number_collection: {
          enabled: !isDigitalOnlySession,
        },
      };

      if (!isDigitalOnlySession) {
        sessionPayload.shipping_address_collection = {
          allowed_countries: getAllowedCountryCodes(locale) || ["GB"],
        };
      }

      const session = await stripe.checkout.sessions.create(sessionPayload);

      // Attach Stripe session ID (`payment_id`) to the pre-created order in Supabase
      if (orderId && supabaseAdmin) {
        try {
          const { error: linkErr } = await supabaseAdmin
            .from("orders")
            .update({
              payment_id: session.id,
              payment_method: "stripe",
              currency: paymentConfig.currency,
              updated_at: new Date().toISOString(),
            })
            .eq("id", orderId);

          if (linkErr) {
            console.warn(
              "[Stripe Session] Order payment_id link warning:",
              linkErr.message,
            );
          }
        } catch (e) {
          console.warn(
            "[Stripe Session] Order payment_id link notice:",
            e.message,
          );
        }
      }

      return NextResponse.json({
        id: session.id,
        url: session.url,
        entity: paymentConfig.entity,
      });
    }

    // 2. Fallback: Route to the dedicated Wall Bed King OnRender Stripe microservice for this company
    const formattedLineItems = authoritativeLineItems.map((item) => ({
      ...item,
      price_data: {
        ...item.price_data,
        currency: item.price_data?.currency || targetCurrencyLower,
      },
    }));

    let onrenderSuccessUrl = `/${locale}/thanks?session_id={CHECKOUT_SESSION_ID}&order_id=${encodeURIComponent(
      referenceId,
    )}&cart_id=${encodeURIComponent(cartId || "")}`;

    if (success_url) {
      try {
        const fullUrl = buildStripeSuccessUrl(
          success_url.startsWith("http")
            ? success_url
            : `https://www.wallbedking.com${success_url.startsWith("/") ? "" : "/"}${success_url}`,
          {
            orderId: referenceId,
            cartId: cartId || "",
          },
        );
        const parsed = new URL(
          fullUrl.replace("{CHECKOUT_SESSION_ID}", "__STRIPE_SESSION_TOKEN__"),
        );
        onrenderSuccessUrl = `${parsed.pathname}${parsed.search}`.replace(
          "__STRIPE_SESSION_TOKEN__",
          "{CHECKOUT_SESSION_ID}",
        );
      } catch {
        // keep default
      }
    }

    let onrenderCancelUrl = `/${locale}/cart`;
    if (cancel_url) {
      try {
        if (
          cancel_url.startsWith("http://") ||
          cancel_url.startsWith("https://")
        ) {
          const u = new URL(cancel_url);
          onrenderCancelUrl = `${u.pathname}${u.search}`;
        } else {
          onrenderCancelUrl = cancel_url.startsWith("/")
            ? cancel_url
            : `/${cancel_url}`;
        }
      } catch {
        // keep default
      }
    }

    const response = await fetch(paymentConfig.stripeEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: paymentConfig.stripeOrigin,
        Referer: paymentConfig.stripeReferer,
      },
      body: JSON.stringify({
        line_items: formattedLineItems,
        success_url: onrenderSuccessUrl,
        cancel_url: onrenderCancelUrl,
        cartId: referenceId,
        collect_phone: true,
      }),
    });

    const data = await response.json();

    if (!response.ok || data.error) {
      console.error(
        `[Stripe Microservice Error] [${paymentConfig.entity}]:`,
        data,
      );
      return NextResponse.json(
        {
          error:
            data.error ||
            `Payment gateway responded with status ${response.status}`,
        },
        { status: response.status || 500 },
      );
    }

    if (orderId && supabaseAdmin) {
      try {
        await supabaseAdmin
          .from("orders")
          .update({
            payment_id: data.id || undefined,
            payment_method: "stripe",
            currency: paymentConfig.currency,
            updated_at: new Date().toISOString(),
          })
          .eq("id", orderId);
      } catch (e) {
        console.warn("[Stripe Proxy] Order entity update notice:", e.message);
      }
    }

    return NextResponse.json({
      ...data,
      entity: paymentConfig.entity,
    });
  } catch (error) {
    console.error("Internal Stripe route error:", error);
    return NextResponse.json(
      {
        error:
          error.message ||
          "Internal server error connecting to payment gateway",
      },
      { status: 500 },
    );
  }
}
