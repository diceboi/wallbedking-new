import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import {
  sendOrderConfirmationEmail,
  sendShippingNotificationEmail,
  sendProductionNotificationEmail,
  sendDeliveryNotificationEmail,
  sendOrderCancelledEmail,
  sendOrderRefundedEmail,
  isOwnDelivery,
} from "@/lib/email";

export const dynamic = "force-dynamic";

function isOrderWholesale(ord) {
  return (
    ord?.order_type === "wholesale" ||
    ord?.shipping_address?.order_type === "wholesale" ||
    String(ord?.admin_notes || "").includes("[WHOLESALE]")
  );
}

/**
 * Fetches lightweight stat columns across ALL orders in chunks of 1,000
 * so KPI summary tiles always reflect true database totals (never capped at 100 or 1,000).
 */
async function computeAllOrderStats() {
  const stats = {
    total: 0,
    revenue: 0,
    pending: 0,
    paid: 0,
    shipped: 0,
    completed: 0,
    cancelled: 0,
    refunded: 0,
  };

  const CHUNK = 1000;
  let from = 0;

  while (true) {
    const { data, error } = await supabaseAdmin
      .from("orders")
      .select("status, payment_status, total_amount")
      .order("created_at", { ascending: false })
      .range(from, from + CHUNK - 1);

    if (error || !Array.isArray(data) || data.length === 0) break;

    for (const o of data) {
      stats.total++;
      if (
        ["paid", "processing", "shipped", "completed"].includes(o.status) ||
        o.payment_status === "paid"
      ) {
        stats.revenue += Number(o.total_amount || 0);
      }
      if (o.status === "pending" || o.payment_status === "unpaid") stats.pending++;
      if (o.status === "paid" || o.status === "processing") stats.paid++;
      if (o.status === "shipped") stats.shipped++;
      if (o.status === "completed") stats.completed++;
      if (o.status === "cancelled") stats.cancelled++;
      if (o.status === "refunded") stats.refunded++;
    }

    if (data.length < CHUNK) break;
    from += CHUNK;
  }

  stats.revenue = Math.round(stats.revenue * 100) / 100;
  return stats;
}

/**
 * GET /api/admin/orders
 * Returns paginated orders (default 20/page) and true full-database aggregate stats.
 */
export async function GET(request) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: "Database client unavailable" },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "all";
    const orderType = searchParams.get("orderType") || "all"; // "all" | "retail" | "wholesale"
    const search = (searchParams.get("search") || "").trim();
    const pageParam = parseInt(searchParams.get("page") || "1", 10);
    const pageSizeParam = parseInt(
      searchParams.get("pageSize") || searchParams.get("limit") || "20",
      10
    );

    const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
    const pageSize =
      Number.isFinite(pageSizeParam) && pageSizeParam > 0
        ? Math.min(pageSizeParam, 100)
        : 20;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    // 1. Always compute true full-database KPI stats in parallel
    const statsPromise = computeAllOrderStats();

    // 2. Fetch paginated orders for the requested page
    let orderList = [];
    let filteredTotal = 0;

    if (orderType === "all") {
      let query = supabaseAdmin
        .from("orders")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(from, to);

      if (status !== "all") {
        query = query.eq("status", status);
      }

      if (search) {
        query = query.or(
          `id.ilike.%${search}%,customer_name.ilike.%${search}%,customer_email.ilike.%${search}%`
        );
      }

      const { data: orders, count, error } = await query;

      if (error) {
        console.warn("[Admin Orders] Fetch warning:", error.message);
        const stats = await statsPromise;
        return NextResponse.json({
          success: true,
          orders: [],
          stats,
          pagination: { page: 1, pageSize, total: 0, totalPages: 1 },
          message: "Orders table empty or initializing",
        });
      }

      orderList = orders || [];
      filteredTotal = typeof count === "number" ? count : orderList.length;
    } else {
      // Legacy wholesale orders may be marked in shipping_address JSON or admin_notes,
      // so filter accurately across matching rows in chunks and slice the exact page.
      const matched = [];
      const CHUNK = 1000;
      let offset = 0;

      while (true) {
        let q = supabaseAdmin
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false })
          .range(offset, offset + CHUNK - 1);

        if (status !== "all") {
          q = q.eq("status", status);
        }
        if (search) {
          q = q.or(
            `id.ilike.%${search}%,customer_name.ilike.%${search}%,customer_email.ilike.%${search}%`
          );
        }

        const { data, error } = await q;
        if (error || !Array.isArray(data) || data.length === 0) break;

        for (const ord of data) {
          const isW = isOrderWholesale(ord);
          if (orderType === "wholesale" ? isW : !isW) {
            matched.push(ord);
          }
        }

        if (data.length < CHUNK) break;
        offset += CHUNK;
      }

      filteredTotal = matched.length;
      orderList = matched.slice(from, from + pageSize);
    }

    const stats = await statsPromise;
    const totalPages = Math.max(1, Math.ceil(filteredTotal / pageSize));

    return NextResponse.json({
      success: true,
      orders: orderList,
      stats,
      pagination: {
        page: Math.min(page, totalPages),
        pageSize,
        total: filteredTotal,
        totalPages,
      },
    });
  } catch (err) {
    console.error("[Admin Orders] Exception:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/orders
 * Updates status, tracking info, or admin notes for an order,
 * or handles on-demand resending of notification emails.
 *
 * Rules:
 * 1. First time moving to a status -> notification email is sent automatically (no checkbox needed).
 * 2. If email for that status was already sent -> NO email is sent on subsequent edits unless
 *    sendUpdateEmail is explicitly checked or an on-demand resend action is triggered.
 * 3. Any resent/update email includes the [MÓDOSÍTÁS] / [UPDATED] subject tag and top banner.
 */
export async function PATCH(request) {
  try {
    const body = await request.json();
    const {
      orderId,
      status,
      trackingNumber,
      trackingCarrier,
      adminNotes,
      paymentStatus,
      sendUpdateEmail,
      action,
      emailType,
      isUpdate: explicitIsUpdate,
    } = body || {};

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: "Missing orderId parameter" },
        { status: 400 }
      );
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: "Database client unavailable" },
        { status: 500 }
      );
    }

    // 1. Fetch current order
    const { data: currentOrder, error: fetchErr } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single();

    if (fetchErr || !currentOrder) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 }
      );
    }

    // Parse existing shipping address and notification timestamps
    let shippingAddr = {};
    if (typeof currentOrder.shipping_address === "string") {
      try {
        shippingAddr = JSON.parse(currentOrder.shipping_address);
      } catch (e) {
        shippingAddr = {};
      }
    } else if (currentOrder.shipping_address && typeof currentOrder.shipping_address === "object") {
      shippingAddr = { ...currentOrder.shipping_address };
    }

    const notificationsSent = { ...(shippingAddr.notifications_sent || {}) };
    const wasProcessingSent = Boolean(notificationsSent.processing);
    const wasShippedSent = Boolean(currentOrder.dispatched_at || notificationsSent.shipped);
    const wasDeliveredSent = Boolean(currentOrder.delivered_at || notificationsSent.completed);
    const wasCancelledSent = Boolean(notificationsSent.cancelled);
    const wasRefundedSent = Boolean(notificationsSent.refunded);

    // ==========================================
    // ACTION: Direct Resend of Notification Email
    // ==========================================
    if (action === "resend_email") {
      const targetType = emailType || "confirmation";
      const isUpdate = explicitIsUpdate !== undefined ? Boolean(explicitIsUpdate) : true;
      let emailResult = null;
      const nowIso = new Date().toISOString();

      if (targetType === "confirmation") {
        emailResult = await sendOrderConfirmationEmail(currentOrder, null, isUpdate);
        notificationsSent.confirmation = nowIso;
      } else if (targetType === "production") {
        emailResult = await sendProductionNotificationEmail(currentOrder, null, isUpdate);
        notificationsSent.processing = nowIso;
      } else if (targetType === "shipped") {
        const activeCarrier = currentOrder.tracking_carrier || "UPS";
        const ownFleet = isOwnDelivery(activeCarrier);
        const activeTracking = ownFleet ? "" : (currentOrder.tracking_number || "");
        emailResult = await sendShippingNotificationEmail(currentOrder, activeTracking, activeCarrier, isUpdate);
        notificationsSent.shipped = nowIso;
      } else if (targetType === "delivery" || targetType === "completed") {
        emailResult = await sendDeliveryNotificationEmail(currentOrder, null, isUpdate);
        notificationsSent.completed = nowIso;
      } else if (targetType === "cancelled") {
        emailResult = await sendOrderCancelledEmail(currentOrder, null, isUpdate);
        notificationsSent.cancelled = nowIso;
      } else if (targetType === "refunded") {
        emailResult = await sendOrderRefundedEmail(currentOrder, null, isUpdate);
        notificationsSent.refunded = nowIso;
      } else {
        return NextResponse.json({ success: false, error: `Unknown email type: ${targetType}` }, { status: 400 });
      }

      // Persist notifications_sent in DB
      const updatedShipping = { ...shippingAddr, notifications_sent: notificationsSent };
      const { data: updatedOrder, error: updateErr } = await supabaseAdmin
        .from("orders")
        .update({
          shipping_address: updatedShipping,
          updated_at: nowIso,
        })
        .eq("id", orderId)
        .select()
        .single();

      return NextResponse.json({
        success: true,
        message: `${targetType.toUpperCase()} notification email resent (${isUpdate ? "marked as updated" : "standard"}).`,
        emailResult,
        order: updatedOrder || currentOrder,
      });
    }

    // ==========================================
    // STANDARD UPDATE: Status / Tracking / Notes
    // ==========================================
    const nowIso = new Date().toISOString();
    const updates = {
      updated_at: nowIso,
    };

    if (status !== undefined) updates.status = status;
    if (paymentStatus !== undefined) updates.payment_status = paymentStatus;
    if (trackingNumber !== undefined) updates.tracking_number = trackingNumber;
    if (trackingCarrier !== undefined) updates.tracking_carrier = trackingCarrier;
    if (adminNotes !== undefined) updates.admin_notes = adminNotes;

    // Determine payment confirmation intention
    const isNowPaidFirstTime =
      (status === "paid" || paymentStatus === "paid") &&
      currentOrder.payment_status !== "paid";

    if (isNowPaidFirstTime) {
      updates.payment_status = "paid";
      if (status === "paid" || (status === undefined && currentOrder.status === "pending")) {
        updates.status = "processing"; // Advance order to In Production when payment arrives
      }
    }

    // Determine notification intentions
    // 1. In Production (processing)
    const isNowProcessingFirstTime = status === "processing" && currentOrder.status !== "processing" && !wasProcessingSent && !isNowPaidFirstTime;
    const isProcessingUpdate = (status === "processing" || (status === undefined && currentOrder.status === "processing")) && wasProcessingSent && Boolean(sendUpdateEmail);
    const willSendProcessing = isNowProcessingFirstTime || isProcessingUpdate;

    // 2. Dispatched (shipped)
    const isNowShippedFirstTime = status === "shipped" && !wasShippedSent;
    const isShippedUpdate = (status === "shipped" || (status === undefined && currentOrder.status === "shipped")) && wasShippedSent && Boolean(sendUpdateEmail);
    const willSendShipped = isNowShippedFirstTime || isShippedUpdate;

    // 3. Delivered (completed)
    const isNowCompletedFirstTime = status === "completed" && !wasDeliveredSent;
    const isCompletedUpdate = (status === "completed" || (status === undefined && currentOrder.status === "completed")) && wasDeliveredSent && Boolean(sendUpdateEmail);
    const willSendCompleted = isNowCompletedFirstTime || isCompletedUpdate;

    // 4. Cancelled (cancelled)
    const isNowCancelledFirstTime = status === "cancelled" && currentOrder.status !== "cancelled" && !wasCancelledSent;
    const isCancelledUpdate = (status === "cancelled" || (status === undefined && currentOrder.status === "cancelled")) && wasCancelledSent && Boolean(sendUpdateEmail);
    const willSendCancelled = isNowCancelledFirstTime || isCancelledUpdate;

    // 5. Refunded (refunded)
    const isNowRefundedFirstTime = status === "refunded" && currentOrder.status !== "refunded" && !wasRefundedSent;
    const isRefundedUpdate = (status === "refunded" || (status === undefined && currentOrder.status === "refunded")) && wasRefundedSent && Boolean(sendUpdateEmail);
    const willSendRefunded = isNowRefundedFirstTime || isRefundedUpdate;

    if (status === "refunded" && paymentStatus === undefined) {
      updates.payment_status = "refunded";
    }

    // Set timestamps in DB
    if ((status === "shipped" || willSendShipped) && !currentOrder.dispatched_at) {
      updates.dispatched_at = nowIso;
    }
    if ((status === "completed" || willSendCompleted) && !currentOrder.delivered_at) {
      updates.delivered_at = nowIso;
    }

    // Record notification timestamps
    if (isNowPaidFirstTime) {
      notificationsSent.paid = nowIso;
      notificationsSent.confirmation = nowIso;
    }
    if (willSendProcessing) notificationsSent.processing = nowIso;
    if (willSendShipped) notificationsSent.shipped = nowIso;
    if (willSendCompleted) notificationsSent.completed = nowIso;
    if (willSendCancelled) notificationsSent.cancelled = nowIso;
    if (willSendRefunded) notificationsSent.refunded = nowIso;

    updates.shipping_address = { ...shippingAddr, notifications_sent: notificationsSent };

    // Apply DB update
    const { data: updatedOrder, error: updateErr } = await supabaseAdmin
      .from("orders")
      .update(updates)
      .eq("id", orderId)
      .select()
      .single();

    if (updateErr) {
      return NextResponse.json(
        { success: false, error: updateErr.message },
        { status: 500 }
      );
    }

    // Execute email sending with updated data
    let emailResult = null;
    let notificationType = null;
    let wasUpdatedFlag = false;

    if (isNowPaidFirstTime) {
      // Redeem applied gift card & issue purchased digital gift cards on manual payment confirmation (e.g. Bank Transfer)
      try {
        const {
          redeemGiftCardForPaidOrder,
          issueGiftCardsForPaidOrder,
        } = await import("@/lib/gift-cards-server");
        await redeemGiftCardForPaidOrder(updatedOrder);
        await issueGiftCardsForPaidOrder(updatedOrder);
      } catch (gcErr) {
        console.error("[Admin Orders Paid] Gift card processing error:", gcErr);
      }

      // Send server-side Meta Conversions API (CAPI) Purchase event for confirmed Bank Transfer / manual orders
      try {
        const { sendMetaCapiPurchaseForOrder } = await import("@/lib/meta-capi");
        await sendMetaCapiPurchaseForOrder(updatedOrder);
      } catch (capiErr) {
        console.warn("[Admin Orders Paid] Meta CAPI notice:", capiErr?.message || capiErr);
      }

      try {
        emailResult = await sendOrderConfirmationEmail(
          { ...updatedOrder, payment_status: "paid" },
          null,
          false
        );
        notificationType = "paid";
        console.log(`[Payment Confirmed Email] Sent to ${updatedOrder.customer_email}:`, emailResult);
      } catch (mailErr) {
        console.error("[Payment Confirmed Email Error]", mailErr);
      }
    } else if (willSendProcessing) {
      const isUpdate = !isNowProcessingFirstTime;
      wasUpdatedFlag = isUpdate;
      try {
        emailResult = await sendProductionNotificationEmail(updatedOrder, null, isUpdate);
        notificationType = "production";
        console.log(`[Production Email] Sent to ${updatedOrder.customer_email} (isUpdate: ${isUpdate}):`, emailResult);
      } catch (mailErr) {
        console.error("[Production Email Error]", mailErr);
      }
    } else if (willSendShipped) {
      const isUpdate = !isNowShippedFirstTime;
      wasUpdatedFlag = isUpdate;
      const activeCarrier = trackingCarrier || updatedOrder.tracking_carrier || "UPS";
      const ownFleet = isOwnDelivery(activeCarrier);
      const activeTracking = ownFleet ? "" : (trackingNumber !== undefined ? trackingNumber : (updatedOrder.tracking_number || ""));
      try {
        emailResult = await sendShippingNotificationEmail(updatedOrder, activeTracking, activeCarrier, isUpdate);
        notificationType = "shipped";
        console.log(`[Dispatch Email] Sent to ${updatedOrder.customer_email} (isUpdate: ${isUpdate}):`, emailResult);
      } catch (mailErr) {
        console.error("[Dispatch Email Error]", mailErr);
      }
    } else if (willSendCompleted) {
      const isUpdate = !isNowCompletedFirstTime;
      wasUpdatedFlag = isUpdate;
      try {
        emailResult = await sendDeliveryNotificationEmail(updatedOrder, null, isUpdate);
        notificationType = "delivered";
        console.log(`[Delivery Email] Sent to ${updatedOrder.customer_email} (isUpdate: ${isUpdate}):`, emailResult);
      } catch (mailErr) {
        console.error("[Delivery Email Error]", mailErr);
      }
    } else if (willSendCancelled) {
      const isUpdate = !isNowCancelledFirstTime;
      wasUpdatedFlag = isUpdate;
      try {
        emailResult = await sendOrderCancelledEmail(updatedOrder, null, isUpdate);
        notificationType = "cancelled";
        console.log(`[Cancelled Email] Sent to ${updatedOrder.customer_email} (isUpdate: ${isUpdate}):`, emailResult);
      } catch (mailErr) {
        console.error("[Cancelled Email Error]", mailErr);
      }
    } else if (willSendRefunded) {
      const isUpdate = !isNowRefundedFirstTime;
      wasUpdatedFlag = isUpdate;
      try {
        emailResult = await sendOrderRefundedEmail(updatedOrder, null, isUpdate);
        notificationType = "refunded";
        console.log(`[Refunded Email] Sent to ${updatedOrder.customer_email} (isUpdate: ${isUpdate}):`, emailResult);
      } catch (mailErr) {
        console.error("[Refunded Email Error]", mailErr);
      }
    }

    let feedbackMessage = "Order updated successfully";
    if (notificationType === "paid") {
      feedbackMessage = "Payment marked as paid and confirmation email sent to customer!";
    } else if (notificationType === "production") {
      feedbackMessage = wasUpdatedFlag
        ? "Order updated and [UPDATED] Production email sent to customer!"
        : "Order marked as In Production and customer notified by email!";
    } else if (notificationType === "shipped") {
      feedbackMessage = wasUpdatedFlag
        ? "Order updated and [UPDATED] Dispatch email sent to customer!"
        : "Order marked as Dispatched and tracking email sent to customer!";
    } else if (notificationType === "delivered") {
      feedbackMessage = wasUpdatedFlag
        ? "Order updated and [UPDATED] Delivery email sent to customer!"
        : "Order marked as Delivered and confirmation email sent to customer!";
    } else if (notificationType === "cancelled") {
      feedbackMessage = wasUpdatedFlag
        ? "Order updated and [UPDATED] Cancellation email sent to customer!"
        : "Order marked as Cancelled and cancellation email sent to customer!";
    } else if (notificationType === "refunded") {
      feedbackMessage = wasUpdatedFlag
        ? "Order updated and [UPDATED] Refund confirmation email sent to customer!"
        : "Order marked as Refunded and refund confirmation email sent to customer!";
    }

    return NextResponse.json({
      success: true,
      message: feedbackMessage,
      notificationType,
      emailSent: Boolean(emailResult?.success),
      order: updatedOrder,
    });
  } catch (err) {
    console.error("[Admin Orders PATCH Exception]", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update order" },
      { status: 500 }
    );
  }
}
