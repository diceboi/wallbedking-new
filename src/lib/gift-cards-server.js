import crypto from "node:crypto";
import {
  GIFT_CARD_DENOMINATIONS,
  GIFT_CARD_CURRENCIES,
  getCurrencyForLocale,
  getCurrencySymbol,
  formatGiftCardMoney,
  normalizeGiftCardCode,
  isGiftCardItem,
} from "@/lib/gift-cards";

const GIFT_CARDS_REGISTRY_KEY = "gift_cards_registry";
const GIFT_CARDS_CONFIG_KEY = "gift_cards_config";
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Excludes 0, O, 1, I

function getSupabaseRestCreds() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return { url, key };
}

async function readSettingsRow(settingsKey) {
  const { url, key } = getSupabaseRestCreds();
  if (!url || !key) return null;
  try {
    const res = await fetch(
      `${url}/rest/v1/checkout_settings?locale=eq.${encodeURIComponent(settingsKey)}&select=config`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        cache: "no-store",
      }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    return rows?.[0]?.config || null;
  } catch (err) {
    console.warn(`[gift-cards-server] readSettingsRow(${settingsKey}) notice:`, err?.message);
    return null;
  }
}

async function writeSettingsRow(settingsKey, config) {
  const { url, key } = getSupabaseRestCreds();
  if (!url || !key) throw new Error("Supabase credentials not configured");
  const res = await fetch(`${url}/rest/v1/checkout_settings`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify({
      locale: settingsKey,
      config: { ...config, updated_at: new Date().toISOString() },
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed saving ${settingsKey}: ${res.status} ${text}`);
  }
  return true;
}

export function generateGiftCardCode(existingCodes = new Set()) {
  for (let attempt = 0; attempt < 25; attempt++) {
    const bytes = crypto.randomBytes(12);
    let chars = "";
    for (let i = 0; i < 12; i++) {
      chars += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
    const candidate = `WBK-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
    if (!existingCodes.has(candidate)) {
      return candidate;
    }
  }
  throw new Error("Could not generate a unique gift card code.");
}

export async function getGiftCardsConfig() {
  const raw = await readSettingsRow(GIFT_CARDS_CONFIG_KEY);
  const mode = raw?.storefront_mode === "live" ? "live" : "admin_only";
  const denoms =
    Array.isArray(raw?.denominations) && raw.denominations.length > 0
      ? raw.denominations.map((n) => Number(n)).filter((n) => Number.isFinite(n) && n > 0)
      : GIFT_CARD_DENOMINATIONS;
  return {
    storefront_mode: mode,
    denominations: denoms.length > 0 ? denoms : GIFT_CARD_DENOMINATIONS,
    updated_at: raw?.updated_at || null,
  };
}

export async function saveGiftCardsConfig(partial = {}) {
  const current = await getGiftCardsConfig();
  const next = {
    storefront_mode:
      partial.storefront_mode === "live"
        ? "live"
        : partial.storefront_mode === "admin_only"
          ? "admin_only"
          : current.storefront_mode,
    denominations: Array.isArray(partial.denominations) && partial.denominations.length > 0
      ? partial.denominations.map((n) => Number(n)).filter((n) => Number.isFinite(n) && n > 0)
      : current.denominations,
  };
  await writeSettingsRow(GIFT_CARDS_CONFIG_KEY, next);
  return { ...next, updated_at: new Date().toISOString() };
}

export async function getAllGiftCards() {
  const raw = await readSettingsRow(GIFT_CARDS_REGISTRY_KEY);
  const list = Array.isArray(raw?.cards) ? raw.cards : [];
  return list;
}

export async function saveAllGiftCards(cards = []) {
  await writeSettingsRow(GIFT_CARDS_REGISTRY_KEY, { cards });
  return cards;
}

export async function findGiftCardByCode(rawCode) {
  const normalized = normalizeGiftCardCode(rawCode);
  if (!normalized) return null;
  const cards = await getAllGiftCards();
  return cards.find((c) => normalizeGiftCardCode(c.code) === normalized) || null;
}

export function sanitizeGiftCardPublicInfo(card) {
  if (!card) return null;
  return {
    code: card.code,
    currency: card.currency,
    currencySymbol: getCurrencySymbol(card.currency),
    initial_balance: Number(card.initial_balance) || 0,
    remaining_balance: Number(card.remaining_balance) || 0,
    status: card.status,
    expires_at: null,
    never_expires: true,
    created_at: card.created_at,
  };
}

/**
 * Evaluate a Gift Card code against a currency/locale and optional redeemable amount.
 * Note: Gift cards act as stored-value payment (stackable with coupons, sales, and promos),
 * never expire, preserve partial remaining balance, and are locked to their issued currency.
 */
export async function evaluateGiftCardServer({
  rawCode,
  redeemableAmount = null,
  currency = null,
  locale = "en",
}) {
  const normalized = normalizeGiftCardCode(rawCode);
  if (!normalized) {
    return {
      valid: false,
      error: "Please enter a gift card code.",
      card: null,
      appliedAmount: 0,
      remainingAfterOrder: 0,
      publicInfo: null,
    };
  }

  const card = await findGiftCardByCode(normalized);
  if (!card) {
    return {
      valid: false,
      error: "Gift card code not found. Please check the code and try again.",
      card: null,
      appliedAmount: 0,
      remainingAfterOrder: 0,
      publicInfo: null,
    };
  }

  const publicInfo = sanitizeGiftCardPublicInfo(card);

  if (card.status === "disabled") {
    return {
      valid: false,
      error: "This gift card is currently disabled. Please contact support.",
      card,
      appliedAmount: 0,
      remainingAfterOrder: Number(card.remaining_balance) || 0,
      publicInfo,
    };
  }

  const remaining = Math.max(0, Math.round((Number(card.remaining_balance) || 0) * 100) / 100);
  if (remaining <= 0 || card.status === "depleted") {
    return {
      valid: false,
      error: "This gift card has £0 / €0 / $0 remaining balance and has been fully redeemed.",
      card,
      appliedAmount: 0,
      remainingAfterOrder: 0,
      publicInfo,
    };
  }

  const expectedCurrency = String(
    currency || getCurrencyForLocale(locale)
  ).toUpperCase();

  if (String(card.currency || "").toUpperCase() !== expectedCurrency) {
    const cardMarket =
      GIFT_CARD_CURRENCIES[card.currency]?.marketLabel || card.currency;
    return {
      valid: false,
      error: `This gift card is issued in ${card.currency} (${getCurrencySymbol(card.currency)}) and can only be redeemed on the ${cardMarket}.`,
      card,
      appliedAmount: 0,
      remainingAfterOrder: remaining,
      publicInfo,
    };
  }

  // Balance lookup mode (no cart total passed)
  if (redeemableAmount === null || redeemableAmount === undefined) {
    return {
      valid: true,
      error: null,
      card,
      appliedAmount: 0,
      remainingAfterOrder: remaining,
      publicInfo,
    };
  }

  const maxRedeemable = Math.max(0, Math.round((Number(redeemableAmount) || 0) * 100) / 100);
  if (maxRedeemable <= 0) {
    return {
      valid: false,
      error: "Gift cards cannot be used to purchase another gift card.",
      card,
      appliedAmount: 0,
      remainingAfterOrder: remaining,
      publicInfo,
    };
  }

  const appliedAmount = Math.round(Math.min(remaining, maxRedeemable) * 100) / 100;
  const remainingAfterOrder = Math.max(
    0,
    Math.round((remaining - appliedAmount) * 100) / 100
  );

  return {
    valid: true,
    error: null,
    card,
    appliedAmount,
    remainingAfterOrder,
    publicInfo,
  };
}

/**
 * Idempotently issues digital gift cards for any gift card items in a paid order
 * and delivers each card by email to the recipient (or purchaser if delivery_mode === "self").
 */
export async function issueGiftCardsForPaidOrder(order) {
  if (!order || !order.id) return { issued: [], skipped: true };

  const items = Array.isArray(order.items) ? order.items : [];
  const giftItems = items.filter((item) => isGiftCardItem(item));
  if (giftItems.length === 0) {
    return { issued: [], skipped: true };
  }

  const orderIdStr = String(order.id);
  const allCards = await getAllGiftCards();
  const alreadyIssued = allCards.filter(
    (c) => String(c.purchased_order_id || "") === orderIdStr
  );
  if (alreadyIssued.length > 0) {
    return { issued: alreadyIssued, alreadyIssued: true };
  }

  const existingCodes = new Set(allCards.map((c) => normalizeGiftCardCode(c.code)));
  const currency = String(
    order.currency ||
      getCurrencyForLocale(order.locale || order.shipping_address?.locale || "en")
  ).toUpperCase();
  const orderLocale = String(
    order.locale || order.shipping_address?.locale || "en"
  ).toLowerCase();

  const nowIso = new Date().toISOString();
  const newlyIssued = [];

  for (const item of giftItems) {
    const qty = Math.max(1, parseInt(item.quantity || 1, 10));
    const opts = item.options && typeof item.options === "object" ? item.options : {};
    const rawDenom = Number(opts.denomination || item.price || 0);
    const amount = GIFT_CARD_DENOMINATIONS.includes(rawDenom)
      ? rawDenom
      : Math.max(1, Math.round(rawDenom * 100) / 100);
    const cardCurrency = String(opts.currency || currency).toUpperCase();
    const deliveryMode = opts.delivery_mode === "self" ? "self" : "recipient";
    const recipientEmail =
      deliveryMode === "recipient" && opts.recipient_email
        ? String(opts.recipient_email).trim().toLowerCase()
        : String(order.customer_email || "").trim().toLowerCase();
    const recipientName =
      deliveryMode === "recipient" && opts.recipient_name
        ? String(opts.recipient_name).trim()
        : String(order.customer_name || "").trim();
    const senderName =
      String(opts.sender_name || order.customer_name || "Wall Bed King Customer").trim();
    const message = String(opts.message || "").trim().slice(0, 400);
    const cardLocale = String(opts.locale || orderLocale || "en").toLowerCase();

    for (let i = 0; i < qty; i++) {
      const code = generateGiftCardCode(existingCodes);
      existingCodes.add(code);

      const card = {
        id: `gc_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
        code,
        currency: cardCurrency,
        locale: cardLocale,
        initial_balance: amount,
        remaining_balance: amount,
        status: "active",
        expires_at: null,
        delivery_mode: deliveryMode,
        recipient_name: recipientName,
        recipient_email: recipientEmail,
        sender_name: senderName,
        purchaser_name: String(order.customer_name || "").trim(),
        purchaser_email: String(order.customer_email || "").trim().toLowerCase(),
        message,
        purchased_order_id: orderIdStr,
        source: "order",
        note: "",
        email_sent_to: null,
        email_sent_at: null,
        created_at: nowIso,
        updated_at: nowIso,
        transactions: [
          {
            id: `gctx_${Date.now()}_${crypto.randomBytes(2).toString("hex")}`,
            type: "issued",
            amount,
            balance_after: amount,
            order_id: orderIdStr,
            note: `Purchased via order ${orderIdStr}`,
            created_at: nowIso,
          },
        ],
      };

      newlyIssued.push(card);
    }
  }

  if (newlyIssued.length === 0) {
    return { issued: [], skipped: true };
  }

  // Persist first so codes exist even if email takes a moment
  const updatedList = [...newlyIssued, ...allCards];
  await saveAllGiftCards(updatedList);

  // Deliver gift card emails via Resend
  try {
    const { sendGiftCardDeliveryEmail } = await import("@/lib/email");
    let modified = false;
    for (const card of newlyIssued) {
      if (!card.recipient_email) continue;
      const emailRes = await sendGiftCardDeliveryEmail(card, card.locale || orderLocale);
      if (emailRes?.success) {
        card.email_sent_to = card.recipient_email;
        card.email_sent_at = new Date().toISOString();
        modified = true;
      } else {
        console.error(
          `[gift-cards-server] Failed delivering gift card ${card.code} email:`,
          emailRes?.error
        );
      }
    }
    if (modified) {
      await saveAllGiftCards(updatedList);
    }
  } catch (emailErr) {
    console.error("[gift-cards-server] Email delivery error:", emailErr);
  }

  return { issued: newlyIssued, alreadyIssued: false };
}

/**
 * Idempotently deducts the redeemed gift card balance when an order becomes paid.
 */
export async function redeemGiftCardForPaidOrder(order) {
  if (!order || !order.id) return { redeemed: false };

  const codeRaw =
    order.gift_card_code ||
    order.shipping_address?.gift_card_code ||
    "";
  const amountRaw = Number(
    order.gift_card_amount ??
      order.shipping_address?.gift_card_amount ??
      0
  );

  const normalized = normalizeGiftCardCode(codeRaw);
  if (!normalized || !Number.isFinite(amountRaw) || amountRaw <= 0) {
    return { redeemed: false };
  }

  const orderIdStr = String(order.id);
  const cards = await getAllGiftCards();
  const idx = cards.findIndex((c) => normalizeGiftCardCode(c.code) === normalized);
  if (idx < 0) {
    console.warn(`[gift-cards-server] Redeem skipped: card ${normalized} not found for order ${orderIdStr}`);
    return { redeemed: false, error: "Card not found" };
  }

  const card = { ...cards[idx] };
  const txs = Array.isArray(card.transactions) ? [...card.transactions] : [];

  // Idempotency guard
  const alreadyRecorded = txs.some(
    (t) => t.type === "redeemed" && String(t.order_id || "") === orderIdStr
  );
  if (alreadyRecorded) {
    return { redeemed: true, alreadyRedeemed: true, card };
  }

  const currentBalance = Math.max(
    0,
    Math.round((Number(card.remaining_balance) || 0) * 100) / 100
  );
  const deduct = Math.round(Math.min(currentBalance, amountRaw) * 100) / 100;
  const nextBalance = Math.max(
    0,
    Math.round((currentBalance - deduct) * 100) / 100
  );
  const nowIso = new Date().toISOString();

  txs.unshift({
    id: `gctx_${Date.now()}_${crypto.randomBytes(2).toString("hex")}`,
    type: "redeemed",
    amount: -deduct,
    balance_after: nextBalance,
    order_id: orderIdStr,
    note: `Redeemed on order ${orderIdStr}`,
    created_at: nowIso,
  });

  card.remaining_balance = nextBalance;
  card.status = nextBalance <= 0 ? "depleted" : card.status === "depleted" ? "active" : card.status;
  card.transactions = txs;
  card.updated_at = nowIso;

  cards[idx] = card;
  await saveAllGiftCards(cards);

  return {
    redeemed: true,
    alreadyRedeemed: false,
    deductedAmount: deduct,
    remainingBalance: nextBalance,
    card,
  };
}

/**
 * Admin: Issue a manual gift card (for testing, VIP gifts, or customer support credit)
 */
export async function createManualGiftCard(payload = {}) {
  const currency = ["GBP", "EUR", "USD"].includes(
    String(payload.currency || "GBP").toUpperCase()
  )
    ? String(payload.currency || "GBP").toUpperCase()
    : "GBP";

  const amount = Math.round(Number(payload.amount || 0) * 100) / 100;
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Gift card value must be greater than 0.");
  }

  const cards = await getAllGiftCards();
  const existingCodes = new Set(cards.map((c) => normalizeGiftCardCode(c.code)));

  let code = payload.code ? normalizeGiftCardCode(payload.code) : "";
  if (code) {
    if (code.length < 6) {
      throw new Error("Custom gift card code must be at least 6 characters.");
    }
    if (existingCodes.has(code)) {
      throw new Error(`Gift card code "${code}" already exists.`);
    }
  } else {
    code = generateGiftCardCode(existingCodes);
  }

  const defaultLocale = GIFT_CARD_CURRENCIES[currency]?.defaultLocale || "en";
  const locale = String(payload.locale || defaultLocale).toLowerCase();
  const recipientEmail = String(payload.recipient_email || "").trim().toLowerCase();
  const recipientName = String(payload.recipient_name || "").trim();
  const senderName = String(payload.sender_name || "Wall Bed King").trim();
  const message = String(payload.message || "").trim().slice(0, 400);
  const note = String(payload.note || "").trim();
  const nowIso = new Date().toISOString();

  const card = {
    id: `gc_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
    code,
    currency,
    locale,
    initial_balance: amount,
    remaining_balance: amount,
    status: "active",
    expires_at: null,
    delivery_mode: recipientEmail ? "recipient" : "self",
    recipient_name: recipientName,
    recipient_email: recipientEmail,
    sender_name: senderName,
    purchaser_name: "Admin Issued",
    purchaser_email: "",
    message,
    purchased_order_id: null,
    source: "admin_manual",
    note,
    email_sent_to: null,
    email_sent_at: null,
    created_at: nowIso,
    updated_at: nowIso,
    transactions: [
      {
        id: `gctx_${Date.now()}_${crypto.randomBytes(2).toString("hex")}`,
        type: "issued",
        amount,
        balance_after: amount,
        order_id: null,
        note: note || "Manually issued by Admin",
        created_at: nowIso,
      },
    ],
  };

  const updated = [card, ...cards];
  await saveAllGiftCards(updated);

  let emailResult = null;
  if (payload.send_email && recipientEmail) {
    try {
      const { sendGiftCardDeliveryEmail } = await import("@/lib/email");
      emailResult = await sendGiftCardDeliveryEmail(card, locale);
      if (emailResult?.success) {
        card.email_sent_to = recipientEmail;
        card.email_sent_at = new Date().toISOString();
        updated[0] = card;
        await saveAllGiftCards(updated);
      }
    } catch (err) {
      emailResult = { success: false, error: err?.message || "Email send error" };
    }
  }

  return { card, cards: updated, emailResult };
}

export async function updateGiftCardAdmin(id, patch = {}) {
  const cards = await getAllGiftCards();
  const idx = cards.findIndex((c) => c.id === id);
  if (idx < 0) throw new Error("Gift card not found.");

  const card = { ...cards[idx] };
  const txs = Array.isArray(card.transactions) ? [...card.transactions] : [];
  const nowIso = new Date().toISOString();

  if (patch.status && ["active", "disabled", "depleted"].includes(patch.status)) {
    card.status = patch.status;
  }

  if (patch.recipient_name !== undefined) {
    card.recipient_name = String(patch.recipient_name || "").trim();
  }
  if (patch.recipient_email !== undefined) {
    card.recipient_email = String(patch.recipient_email || "").trim().toLowerCase();
  }
  if (patch.note !== undefined) {
    card.note = String(patch.note || "").trim();
  }

  if (patch.remaining_balance !== undefined && patch.remaining_balance !== null) {
    const newBal = Math.max(
      0,
      Math.round(Number(patch.remaining_balance) * 100) / 100
    );
    const diff = Math.round((newBal - (Number(card.remaining_balance) || 0)) * 100) / 100;
    if (diff !== 0) {
      txs.unshift({
        id: `gctx_${Date.now()}_${crypto.randomBytes(2).toString("hex")}`,
        type: "adjustment",
        amount: diff,
        balance_after: newBal,
        order_id: null,
        note: String(patch.adjustment_note || "Admin balance adjustment").trim(),
        created_at: nowIso,
      });
      card.remaining_balance = newBal;
      if (newBal <= 0 && card.status === "active") {
        card.status = "depleted";
      } else if (newBal > 0 && card.status === "depleted") {
        card.status = "active";
      }
    }
  }

  card.transactions = txs;
  card.updated_at = nowIso;
  cards[idx] = card;
  await saveAllGiftCards(cards);

  return { card, cards };
}

export async function resendGiftCardEmailAdmin(id, overrideEmail = null) {
  const cards = await getAllGiftCards();
  const idx = cards.findIndex((c) => c.id === id);
  if (idx < 0) throw new Error("Gift card not found.");

  const card = { ...cards[idx] };
  const targetEmail = String(
    overrideEmail || card.recipient_email || card.purchaser_email || ""
  )
    .trim()
    .toLowerCase();

  if (!targetEmail) {
    throw new Error("No recipient email address available for this gift card.");
  }

  card.recipient_email = targetEmail;
  const { sendGiftCardDeliveryEmail } = await import("@/lib/email");
  const emailResult = await sendGiftCardDeliveryEmail(card, card.locale || "en");

  if (!emailResult?.success) {
    throw new Error(emailResult?.error || "Failed to send gift card email.");
  }

  card.email_sent_to = targetEmail;
  card.email_sent_at = new Date().toISOString();
  card.updated_at = card.email_sent_at;
  cards[idx] = card;
  await saveAllGiftCards(cards);

  return { card, cards, emailResult };
}

export async function deleteGiftCardAdmin(id) {
  const cards = await getAllGiftCards();
  const exists = cards.some((c) => c.id === id);
  if (!exists) throw new Error("Gift card not found.");
  const updated = cards.filter((c) => c.id !== id);
  await saveAllGiftCards(updated);
  return updated;
}

export function computeGiftCardsStats(cards = []) {
  const byCurrency = {
    GBP: { issued: 0, remaining: 0, redeemed: 0, count: 0 },
    EUR: { issued: 0, remaining: 0, redeemed: 0, count: 0 },
    USD: { issued: 0, remaining: 0, redeemed: 0, count: 0 },
  };

  let activeCards = 0;
  let depletedCards = 0;
  let disabledCards = 0;

  for (const c of cards) {
    const curr = byCurrency[c.currency] ? c.currency : "GBP";
    const initial = Number(c.initial_balance) || 0;
    const rem = Number(c.remaining_balance) || 0;
    const redeemed = Math.max(0, Math.round((initial - rem) * 100) / 100);

    byCurrency[curr].issued = Math.round((byCurrency[curr].issued + initial) * 100) / 100;
    byCurrency[curr].remaining = Math.round((byCurrency[curr].remaining + rem) * 100) / 100;
    byCurrency[curr].redeemed = Math.round((byCurrency[curr].redeemed + redeemed) * 100) / 100;
    byCurrency[curr].count += 1;

    if (c.status === "disabled") disabledCards += 1;
    else if (c.status === "depleted" || rem <= 0) depletedCards += 1;
    else activeCards += 1;
  }

  return {
    totalCards: cards.length,
    activeCards,
    depletedCards,
    disabledCards,
    byCurrency,
    formattedByCurrency: {
      GBP: {
        issued: formatGiftCardMoney(byCurrency.GBP.issued, "GBP"),
        remaining: formatGiftCardMoney(byCurrency.GBP.remaining, "GBP"),
        redeemed: formatGiftCardMoney(byCurrency.GBP.redeemed, "GBP"),
      },
      EUR: {
        issued: formatGiftCardMoney(byCurrency.EUR.issued, "EUR"),
        remaining: formatGiftCardMoney(byCurrency.EUR.remaining, "EUR"),
        redeemed: formatGiftCardMoney(byCurrency.EUR.redeemed, "EUR"),
      },
      USD: {
        issued: formatGiftCardMoney(byCurrency.USD.issued, "USD"),
        remaining: formatGiftCardMoney(byCurrency.USD.remaining, "USD"),
        redeemed: formatGiftCardMoney(byCurrency.USD.redeemed, "USD"),
      },
    },
  };
}
