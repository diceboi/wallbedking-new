// Shared client & server Gift Card constants and pure helpers

export const GIFT_CARD_SLUG = "digital-gift-card";
export const GIFT_CARD_DENOMINATIONS = [100, 200, 500];

export const GIFT_CARD_CURRENCIES = {
  GBP: {
    code: "GBP",
    symbol: "£",
    marketLabel: "UK Store (GBP)",
    defaultLocale: "en",
    locales: ["en"],
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    marketLabel: "EU Store (EUR)",
    defaultLocale: "de",
    locales: ["de", "fr", "es", "it", "por"],
  },
  USD: {
    code: "USD",
    symbol: "$",
    marketLabel: "US Store (USD)",
    defaultLocale: "us",
    locales: ["us"],
  },
};

export function getCurrencyForLocale(locale = "en") {
  const norm = String(locale || "en").toLowerCase().trim();
  if (norm === "en" || norm === "uk" || norm === "gb") return "GBP";
  if (norm === "us") return "USD";
  return "EUR";
}

export function getCurrencySymbol(currency = "GBP") {
  const norm = String(currency || "GBP").toUpperCase().trim();
  if (norm === "USD") return "$";
  if (norm === "EUR") return "€";
  return "£";
}

export function formatGiftCardMoney(amount, currency = "GBP") {
  const num = Number(amount) || 0;
  const symbol = getCurrencySymbol(currency);
  const formatted = Number.isInteger(num)
    ? num.toLocaleString("en-GB")
    : num.toLocaleString("en-GB", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  return `${symbol}${formatted}`;
}

export function normalizeGiftCardCode(raw) {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/[^A-Z0-9-]/g, "");
}

export function isGiftCardItem(item) {
  if (!item || typeof item !== "object") return false;
  if (item.is_gift_card === true) return true;
  if (item.options?.is_gift_card === true) return true;
  if (String(item.slug || "").toLowerCase() === GIFT_CARD_SLUG) return true;
  if (String(item.sku || "").toUpperCase().startsWith("WBK-GC-")) return true;
  if (String(item.id || "").toLowerCase().startsWith("wbk-gc-")) return true;
  return false;
}

export function buildGiftCardCartItem({
  amount,
  currency,
  locale = "en",
  deliveryMode = "recipient", // "recipient" | "self"
  recipientName = "",
  recipientEmail = "",
  senderName = "",
  message = "",
  quantity = 1,
}) {
  const numericAmount = GIFT_CARD_DENOMINATIONS.includes(Number(amount))
    ? Number(amount)
    : GIFT_CARD_DENOMINATIONS[0];
  const curr = String(currency || getCurrencyForLocale(locale)).toUpperCase();
  const symbol = getCurrencySymbol(curr);
  const mode = deliveryMode === "self" ? "self" : "recipient";
  const cleanRecipientName = String(recipientName || "").trim();
  const cleanRecipientEmail = String(recipientEmail || "").trim().toLowerCase();
  const cleanSenderName = String(senderName || "").trim();
  const cleanMessage = String(message || "").trim().slice(0, 400);

  const uniqueKey = [
    "wbk-gc",
    curr.toLowerCase(),
    numericAmount,
    mode,
    cleanRecipientEmail || "self",
    Date.now().toString(36),
  ].join("-");

  return {
    id: uniqueKey,
    rawId: `gift-card-${curr}-${numericAmount}`,
    sku: `WBK-GC-${curr}-${numericAmount}`,
    slug: GIFT_CARD_SLUG,
    category: "gift-cards",
    parent_category: "gift-cards",
    is_gift_card: true,
    title: `Wall Bed King Digital Gift Card — ${symbol}${numericAmount}`,
    price: numericAmount,
    quantity: Math.max(1, parseInt(quantity, 10) || 1),
    image: "/logos/WBK-Logo-New-Gold-Black.webp",
    options: {
      is_gift_card: true,
      denomination: numericAmount,
      currency: curr,
      locale: String(locale || "en").toLowerCase(),
      delivery_mode: mode,
      recipient_name: cleanRecipientName,
      recipient_email: cleanRecipientEmail,
      sender_name: cleanSenderName,
      message: cleanMessage,
    },
  };
}
