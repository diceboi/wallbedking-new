"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { useLocale } from "@/context/LocaleContext";
import { useAuth } from "@/context/AuthContext";
import defaultSettingsData from "@/data/shipping_payment_settings.json";
import { trackAddToCart, trackRemoveFromCart } from "@/lib/analytics";
import { isGiftCardItem, normalizeGiftCardCode } from "@/lib/gift-cards";

const CartContext = createContext(null);

const STORAGE_KEY = "wbk_cart_v1";
const PROMO_STORAGE_KEY = "wbk_promo_v1";
const APPLIED_COUPON_STORAGE_KEY = "wbk_applied_coupon_v1";
const AFFILIATE_STORAGE_KEY = "wbk_affiliate_ref_v1";
const DELIVERY_STORAGE_KEY = "wbk_delivery_v1";
const GIFT_CARD_STORAGE_KEY = "wbk_gift_card_v1";

function readAffiliateFromStorage() {
  try {
    const raw = localStorage.getItem(AFFILIATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed?.code &&
        (!parsed.expiresAt || Date.now() < parsed.expiresAt)
      ) {
        return String(parsed.code).toUpperCase();
      }
      localStorage.removeItem(AFFILIATE_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
  return null;
}

function saveAffiliateToStorage(code, cookieDays = 30) {
  try {
    if (!code) {
      localStorage.removeItem(AFFILIATE_STORAGE_KEY);
      document.cookie = "wbk_affiliate_ref=; path=/; max-age=0; SameSite=Lax";
      return;
    }
    const clean = String(code).trim().toUpperCase();
    const maxAgeSec = Math.max(1, Number(cookieDays || 30)) * 24 * 60 * 60;
    const expiresAt = Date.now() + maxAgeSec * 1000;
    localStorage.setItem(
      AFFILIATE_STORAGE_KEY,
      JSON.stringify({ code: clean, expiresAt }),
    );
    document.cookie = `wbk_affiliate_ref=${encodeURIComponent(clean)}; path=/; max-age=${maxAgeSec}; SameSite=Lax`;
  } catch {
    // ignore
  }
}

// Delivery options matching Wall Bed King standard
export const DELIVERY_OPTIONS = {
  delivery_option_discount: {
    id: "delivery_option_discount",
    key: "delivery_option_discount",
    label: "Discount Delivery (-5%)",
    menu: "Discount Delivery (-5%)",
    cost: 0,
    discountPercent: 5,
    code: 0,
    message: "Delivery within 5 - 8 weeks (Extra 5% off your order)",
  },
  delivery_option_economy: {
    id: "delivery_option_economy",
    key: "delivery_option_economy",
    label: "Free delivery",
    menu: "Free delivery",
    cost: 0,
    discountPercent: 0,
    code: 1,
    message: "Delivery within 3 - 5 weeks",
  },
  delivery_option_standard: {
    id: "delivery_option_standard",
    key: "delivery_option_standard",
    label: "Standard delivery",
    menu: "Standard delivery £59",
    cost: 59,
    discountPercent: 0,
    code: 2,
    message: "Delivery within 1 - 3 weeks",
  },
  delivery_option_express: {
    id: "delivery_option_express",
    key: "delivery_option_express",
    label: "Express delivery",
    menu: "Express delivery £79",
    cost: 79,
    discountPercent: 0,
    code: 3,
    message: "Delivery within 7 working days",
  },
  delivery_option_pickup: {
    id: "delivery_option_pickup",
    key: "delivery_option_pickup",
    label: "Warehouse Collection",
    menu: "Collection (Free)",
    cost: 0,
    discountPercent: 0,
    code: 1,
    address:
      "Wall Bed King, Harlow, CM20 2HU. Mon - Fri, 10am - 4pm. Must be arranged by contacting us.",
    message:
      "To be collected from our warehouse in Harlow, CM20 2HU. Mon - Fri, 10am - 4pm. Must be arranged by contacting us.",
  },
};

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [promoCode, setPromoCode] = useState(null);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [affiliateCode, setAffiliateCode] = useState(null);
  const [serverCouponDiscount, setServerCouponDiscount] = useState(null);
  const [serverDeliveryDiscount, setServerDeliveryDiscount] = useState(null);
  const [serverPromoValid, setServerPromoValid] = useState(true);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [giftCardCode, setGiftCardCode] = useState(null);
  const [appliedGiftCard, setAppliedGiftCard] = useState(null);
  const [serverGiftCardDiscount, setServerGiftCardDiscount] = useState(0);
  const [giftCardLoading, setGiftCardLoading] = useState(false);
  const [giftCardError, setGiftCardError] = useState("");
  const [giftCardsConfig, setGiftCardsConfig] = useState({
    storefront_mode: "admin_only",
    denominations: [100, 200, 500],
  });
  const [deliveryOption, setDeliveryOption] = useState(
    "delivery_option_economy",
  );
  const [isMounted, setIsMounted] = useState(false);
  const [remoteSettings, setRemoteSettings] = useState(null);

  // Safely extract locale from LocaleContext & admin status from AuthContext
  const localeCtx = useLocale();
  const { isAdmin } = useAuth();
  const activeLocale = (localeCtx?.locale || "en").toLowerCase();

  // Load Gift Cards storefront visibility config (defaults to admin_only so nothing leaks to public)
  const loadGiftCardsConfig = useCallback(async () => {
    try {
      const res = await fetch(`/api/gift-cards/config?_t=${Date.now()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (data?.success && data?.config) {
        setGiftCardsConfig(data.config);
      }
    } catch {
      // Keep default admin_only
    }
  }, []);

  useEffect(() => {
    loadGiftCardsConfig();
    const handleGcRefresh = () => loadGiftCardsConfig();
    window.addEventListener("wbk_gift_cards_config_updated", handleGcRefresh);
    return () => {
      window.removeEventListener(
        "wbk_gift_cards_config_updated",
        handleGcRefresh,
      );
    };
  }, [loadGiftCardsConfig]);

  const canViewGiftCards = useMemo(() => {
    return giftCardsConfig?.storefront_mode === "live" || Boolean(isAdmin);
  }, [giftCardsConfig, isAdmin]);

  // Function to load fresh settings from API
  const loadFreshSettings = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/checkout/settings?locale=${activeLocale}&_t=${Date.now()}`,
        {
          cache: "no-store",
          headers: { "Cache-Control": "no-cache" },
        },
      );
      const data = await res.json();
      if (data?.success && data?.config) {
        setRemoteSettings(data.config);
      }
    } catch {
      // Fallback to local data
    }
  }, [activeLocale]);

  // Fetch updated settings from API when mounted, locale changes, window regains focus, or custom event fires
  useEffect(() => {
    loadFreshSettings();

    const handleRefresh = () => {
      loadFreshSettings();
    };

    window.addEventListener("focus", handleRefresh);
    window.addEventListener("wbk_settings_updated", handleRefresh);
    window.addEventListener("storage", handleRefresh);

    return () => {
      window.removeEventListener("focus", handleRefresh);
      window.removeEventListener("wbk_settings_updated", handleRefresh);
      window.removeEventListener("storage", handleRefresh);
    };
  }, [loadFreshSettings]);

  // Combine default JSON with remote settings for active market
  const checkoutSettings = useMemo(() => {
    const baseDefault =
      defaultSettingsData[activeLocale] || defaultSettingsData.en || {};
    if (remoteSettings && remoteSettings.locale === activeLocale) {
      return {
        ...baseDefault,
        ...remoteSettings,
        payments: {
          ...(baseDefault.payments || {}),
          ...(remoteSettings.payments || {}),
        },
        shipping: {
          ...(baseDefault.shipping || {}),
          ...(remoteSettings.shipping || {}),
        },
      };
    }
    return baseDefault;
  }, [remoteSettings, activeLocale]);

  // Dynamic delivery options for the active market, filtered to enabled options only
  const deliveryOptions = useMemo(() => {
    const shippingConfig =
      checkoutSettings?.shipping || defaultSettingsData.en.shipping;
    const symbol = checkoutSettings?.currencySymbol || "£";
    const result = {};

    const orderedKeys = [
      "delivery_option_discount",
      "delivery_option_economy",
      "delivery_option_standard",
      "delivery_option_express",
      "delivery_option_pickup",
      ...Object.keys(shippingConfig).filter(
        (k) =>
          ![
            "delivery_option_discount",
            "delivery_option_economy",
            "delivery_option_standard",
            "delivery_option_express",
            "delivery_option_pickup",
          ].includes(k),
      ),
    ];

    orderedKeys.forEach((key) => {
      const opt = shippingConfig[key];
      if (opt && opt.enabled) {
        const discountPercent =
          Number(
            opt.discountPercent ?? (key === "delivery_option_discount" ? 5 : 0),
          ) || 0;
        result[key] = {
          id: key,
          key: key,
          label: opt.label,
          menu:
            opt.cost === 0 ? opt.label : `${opt.label} ${symbol}${opt.cost}`,
          cost: Number(opt.cost) || 0,
          discountPercent,
          code:
            key === "delivery_option_express"
              ? 3
              : key === "delivery_option_standard"
                ? 2
                : key === "delivery_option_discount"
                  ? 0
                  : 1,
          message: opt.message,
          enabled: true,
        };
      }
    });

    if (Object.keys(result).length === 0) {
      result.delivery_option_economy = {
        id: "delivery_option_economy",
        key: "delivery_option_economy",
        label: "Free delivery",
        menu: "Free delivery",
        cost: 0,
        discountPercent: 0,
        code: 1,
        message: "Delivery within 3 - 5 weeks",
        enabled: true,
      };
    }

    return result;
  }, [checkoutSettings]);

  // If currently selected deliveryOption is not enabled for this market, fallback to first enabled option
  useEffect(() => {
    if (deliveryOptions && !deliveryOptions[deliveryOption]) {
      const firstKey = Object.keys(deliveryOptions)[0];
      if (firstKey) {
        setDeliveryOption(firstKey);
      }
    }
  }, [deliveryOptions, deliveryOption]);

  // Load cart from localStorage on mount (prevents SSR hydration mismatch)
  useEffect(() => {
    setIsMounted(true);
    try {
      const savedCart = localStorage.getItem(STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setItems(parsed);
      }
      const savedPromo = localStorage.getItem(PROMO_STORAGE_KEY);
      if (savedPromo) {
        setPromoCode(String(savedPromo).trim().toUpperCase());
      }
      const savedCouponRaw = localStorage.getItem(APPLIED_COUPON_STORAGE_KEY);
      if (savedCouponRaw) {
        try {
          const parsedCoupon = JSON.parse(savedCouponRaw);
          if (parsedCoupon?.code) setAppliedCoupon(parsedCoupon);
        } catch {}
      }
      const savedAff = readAffiliateFromStorage();
      if (savedAff) {
        setAffiliateCode(savedAff);
      }
      const savedDelivery = localStorage.getItem(DELIVERY_STORAGE_KEY);
      if (savedDelivery && DELIVERY_OPTIONS[savedDelivery]) {
        setDeliveryOption(savedDelivery);
      }
      const savedGiftCard = localStorage.getItem(GIFT_CARD_STORAGE_KEY);
      if (savedGiftCard) {
        setGiftCardCode(normalizeGiftCardCode(savedGiftCard));
      }
      // Capture ?giftcard=CODE from email CTA links
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const gcParam = params.get("giftcard");
        if (gcParam && normalizeGiftCardCode(gcParam).length >= 6) {
          const cleanGc = normalizeGiftCardCode(gcParam);
          setGiftCardCode(cleanGc);
          localStorage.setItem(GIFT_CARD_STORAGE_KEY, cleanGc);
        }
      }
    } catch (e) {
      console.warn("Could not read cart from localStorage", e);
    }
  }, []);

  // Save cart to localStorage on changes
  useEffect(() => {
    if (!isMounted) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn("Could not save cart to localStorage", e);
    }
  }, [items, isMounted]);

  // Save promo & applied coupon to localStorage on changes
  useEffect(() => {
    if (!isMounted) return;
    try {
      if (promoCode) {
        localStorage.setItem(PROMO_STORAGE_KEY, promoCode);
      } else {
        localStorage.removeItem(PROMO_STORAGE_KEY);
      }
      if (appliedCoupon) {
        localStorage.setItem(
          APPLIED_COUPON_STORAGE_KEY,
          JSON.stringify(appliedCoupon),
        );
      } else {
        localStorage.removeItem(APPLIED_COUPON_STORAGE_KEY);
      }
    } catch (e) {
      console.warn("Could not save promo to localStorage", e);
    }
  }, [promoCode, appliedCoupon, isMounted]);

  // Save delivery option to localStorage on changes
  useEffect(() => {
    if (!isMounted) return;
    try {
      localStorage.setItem(DELIVERY_STORAGE_KEY, deliveryOption);
    } catch (e) {
      console.warn("Could not save delivery option to localStorage", e);
    }
  }, [deliveryOption, isMounted]);

  // Save gift card code to localStorage on changes
  useEffect(() => {
    if (!isMounted) return;
    try {
      if (giftCardCode) {
        localStorage.setItem(GIFT_CARD_STORAGE_KEY, giftCardCode);
      } else {
        localStorage.removeItem(GIFT_CARD_STORAGE_KEY);
      }
    } catch (e) {
      console.warn("Could not save gift card code to localStorage", e);
    }
  }, [giftCardCode, isMounted]);

  // Revalidate active promo code against server whenever locale/market changes (even if cart is empty!)
  useEffect(() => {
    if (!isMounted || !promoCode) return;
    let cancelled = false;
    const targetCurrency = (
      localeCtx?.market?.currency ||
      (activeLocale === "us" ? "USD" : activeLocale === "en" ? "GBP" : "EUR")
    ).toUpperCase();

    async function revalidatePromoForMarket() {
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: promoCode,
            items,
            currency: targetCurrency,
            locale: activeLocale,
            deliveryOption,
          }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (data?.valid && data?.coupon) {
          setServerPromoValid(true);
          setAppliedCoupon(data.coupon);
          setServerCouponDiscount(Number(data.couponDiscountAmount) || 0);
          if (data.deliveryDiscountAmount !== undefined) {
            setServerDeliveryDiscount(Number(data.deliveryDiscountAmount) || 0);
          }
          setPromoError("");
        } else {
          // Coupon is not valid in this market/state — suppress discount & badge for this storefront
          setServerPromoValid(false);
          setServerCouponDiscount(0);
        }
      } catch {
        // ignore network hiccup
      }
    }

    revalidatePromoForMarket();
    return () => {
      cancelled = true;
    };
  }, [activeLocale, localeCtx?.market?.currency, isMounted, promoCode]);

  // Revalidate cart item prices against database when activeLocale or currency changes
  useEffect(() => {
    if (!isMounted || items.length === 0) return;

    let isSubscribed = true;
    const targetCurrency = (
      localeCtx?.market?.currency ||
      (activeLocale === "us" ? "USD" : activeLocale === "en" ? "GBP" : "EUR")
    ).toUpperCase();

    async function syncPrices() {
      try {
        const res = await fetch("/api/checkout/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items,
            deliveryOption,
            promoCode: promoCode || "",
            giftCardCode: canViewGiftCards ? giftCardCode || "" : "",
            currency: targetCurrency,
            locale: activeLocale,
          }),
        });
        const data = await res.json();
        if (isSubscribed && data?.success && Array.isArray(data?.items)) {
          let hasDiff = false;
          const updatedItems = items.map((origItem, idx) => {
            const validated = data.items[idx];
            if (validated) {
              const priceChanged = validated.price !== origItem.price;
              const stockStatusChanged =
                Boolean(validated.isOutOfStock) !==
                Boolean(origItem.isOutOfStock);
              const titleChanged =
                isGiftCardItem(origItem) &&
                validated.title &&
                validated.title !== origItem.title;
              if (priceChanged || stockStatusChanged || titleChanged) {
                hasDiff = true;
                return {
                  ...origItem,
                  title: isGiftCardItem(origItem)
                    ? validated.title
                    : origItem.title,
                  price: validated.price,
                  rawId: validated.rawId || origItem.rawId,
                  slug: validated.slug || origItem.slug,
                  isOutOfStock: Boolean(validated.isOutOfStock),
                  stock: validated.stock ?? origItem.stock,
                };
              }
            }
            return origItem;
          });

          if (hasDiff) {
            setItems(updatedItems);
          }

          // Sync authoritative server-side coupon & delivery discount calculations
          if (promoCode) {
            if (data.couponResult?.valid) {
              setServerCouponDiscount(Number(data.couponDiscountAmount) || 0);
              setServerDeliveryDiscount(
                Number(data.deliveryDiscountAmount) || 0,
              );
              if (data.couponResult.publicInfo) {
                setAppliedCoupon(data.couponResult.publicInfo);
              }
              setPromoError("");
            } else {
              setServerCouponDiscount(0);
              setServerDeliveryDiscount(
                Number(data.deliveryDiscountAmount) || 0,
              );
              if (data.couponResult?.error) {
                setPromoError(data.couponResult.error);
              }
            }
          } else {
            setServerCouponDiscount(0);
            setServerDeliveryDiscount(Number(data.deliveryDiscountAmount) || 0);
          }

          // Sync authoritative server-side gift card credit
          if (canViewGiftCards && giftCardCode) {
            if (
              data.giftCardResult?.valid &&
              Number(data.giftCardDiscountAmount) > 0
            ) {
              setServerGiftCardDiscount(
                Number(data.giftCardDiscountAmount) || 0,
              );
              setAppliedGiftCard(data.giftCardResult.publicInfo || null);
              setGiftCardError("");
            } else {
              setServerGiftCardDiscount(0);
              setAppliedGiftCard(data.giftCardResult?.publicInfo || null);
              if (data.giftCardResult?.error) {
                setGiftCardError(data.giftCardResult.error);
              }
            }
          } else {
            setServerGiftCardDiscount(0);
          }
        }
      } catch (err) {
        console.warn("[CartContext] Price revalidation notice:", err);
      }
    }

    syncPrices();

    return () => {
      isSubscribed = false;
    };
  }, [
    activeLocale,
    localeCtx?.market?.currency,
    isMounted,
    deliveryOption,
    promoCode,
    giftCardCode,
    canViewGiftCards,
    items.length,
  ]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  /**
   * Add item to cart
   * @param {Object} item - { id, productId, title, image, price, options, href }
   * @param {number} quantity - defaults to 1
   * @param {boolean} openDrawer - whether to open the slide-over drawer automatically
   */
  const addItem = useCallback(
    (item, quantity = 1, openDrawer = true) => {
      if (
        item.isOutOfStock ||
        (item.stock !== undefined &&
          item.stock !== null &&
          Number(item.stock) <= 0)
      ) {
        console.warn(
          "[CartContext] Item is out of stock and cannot be added:",
          item,
        );
        return;
      }
      // Generate unique ID based on product & specific configuration
      const configHash = [
        item.productId || item.id,
        item.options?.size || "",
        item.options?.orientation || "",
        item.options?.type || "",
        item.options?.sofaIncluded ? "sofa" : "",
        item.options?.cabinetIncluded ? "cabinet" : "",
        item.options?.color || "",
      ]
        .filter(Boolean)
        .join("-");

      const cartItemId = item.id || configHash;

      setItems((prevItems) => {
        const existingIndex = prevItems.findIndex((i) => i.id === cartItemId);
        if (existingIndex > -1) {
          const updated = [...prevItems];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prevItems,
          {
            ...item,
            id: cartItemId,
            quantity: Math.max(1, quantity),
          },
        ];
      });

      // Ecommerce dataLayer & Meta tracking
      try {
        trackAddToCart({
          id: item.productId || item.id || cartItemId,
          name: item.title || item.name || "Wall Bed King Product",
          category: item.options?.type || item.category || "Wall Bed",
          variant: item.options?.size || "",
          price: Number(item.price) || 0,
          quantity,
          currency:
            localeCtx?.market?.currency ||
            (activeLocale === "en" ? "GBP" : "EUR"),
        });
      } catch (e) {
        console.warn("Analytics trackAddToCart warning:", e);
      }

      if (openDrawer) {
        setIsCartOpen(true);
      }
    },
    [localeCtx, activeLocale],
  );

  /**
   * Update quantity of an item
   */
  const updateQuantity = useCallback((cartItemId, quantity) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.id !== cartItemId));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === cartItemId ? { ...item, quantity } : item,
      ),
    );
  }, []);

  /**
   * Remove item from cart
   */
  const removeItem = useCallback(
    (cartItemId) => {
      setItems((prev) => {
        const target = prev.find((i) => i.id === cartItemId);
        if (target) {
          try {
            trackRemoveFromCart({
              id: target.productId || target.id || cartItemId,
              name: target.title || target.name || "Wall Bed King Product",
              price: Number(target.price) || 0,
              quantity: target.quantity || 1,
              currency:
                localeCtx?.market?.currency ||
                (activeLocale === "en" ? "GBP" : "EUR"),
            });
          } catch (e) {
            console.warn("Analytics trackRemoveFromCart warning:", e);
          }
        }
        return prev.filter((i) => i.id !== cartItemId);
      });
    },
    [localeCtx, activeLocale],
  );

  /**
   * Clear all items from cart
   */
  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCode(null);
    setAppliedCoupon(null);
    setServerCouponDiscount(null);
    setServerDeliveryDiscount(null);
    setPromoError("");
    setGiftCardCode(null);
    setAppliedGiftCard(null);
    setServerGiftCardDiscount(0);
    setGiftCardError("");
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(PROMO_STORAGE_KEY);
      localStorage.removeItem(APPLIED_COUPON_STORAGE_KEY);
      localStorage.removeItem(GIFT_CARD_STORAGE_KEY);
    } catch (e) {
      // ignore
    }
  }, []);

  /**
   * Activate an affiliate / influencer offer from a ?ref=CODE link
   */
  const activateAffiliateOffer = useCallback((offer) => {
    if (!offer?.code) return;
    const clean = String(offer.code).trim().toUpperCase();
    setAffiliateCode(clean);
    saveAffiliateToStorage(clean, offer.cookie_days || 30);
    if (offer.auto_apply_on_ref !== false) {
      setServerPromoValid(true);
      setPromoCode(clean);
      setAppliedCoupon(offer);
      setPromoError("");
    }
  }, []);

  /**
   * Apply promotional / influencer discount code (validated strictly on server)
   */
  const applyPromoCode = useCallback(
    async (rawCode, customerEmail = "") => {
      setPromoError("");
      const cleaned = String(rawCode || "")
        .trim()
        .toUpperCase();
      if (!cleaned) {
        setPromoError("Please enter a discount code.");
        return false;
      }
      setPromoLoading(true);
      try {
        const targetCurrency = (
          localeCtx?.market?.currency ||
          (activeLocale === "us"
            ? "USD"
            : activeLocale === "en"
              ? "GBP"
              : "EUR")
        ).toUpperCase();
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: cleaned,
            items,
            currency: targetCurrency,
            locale: activeLocale,
            deliveryOption,
            customerEmail,
          }),
        });
        const data = await res.json();
        if (data?.valid && data?.coupon) {
          setServerPromoValid(true);
          setPromoCode(data.coupon.code);
          setAppliedCoupon(data.coupon);
          setServerCouponDiscount(Number(data.couponDiscountAmount) || 0);
          if (data.deliveryDiscountAmount !== undefined) {
            setServerDeliveryDiscount(Number(data.deliveryDiscountAmount) || 0);
          }
          if (data.coupon.is_influencer) {
            setAffiliateCode(data.coupon.code);
            saveAffiliateToStorage(
              data.coupon.code,
              data.coupon.cookie_days || 30,
            );
          }
          setPromoError("");
          return true;
        }
        setPromoError(data?.error || "Invalid or expired discount code.");
        return false;
      } catch (err) {
        setPromoError("Could not verify discount code. Please try again.");
        return false;
      } finally {
        setPromoLoading(false);
      }
    },
    [items, activeLocale, localeCtx?.market?.currency, deliveryOption],
  );

  const removePromoCode = useCallback(() => {
    setPromoCode(null);
    setAppliedCoupon(null);
    setServerCouponDiscount(0);
    setServerDeliveryDiscount(null);
    setPromoError("");
    try {
      localStorage.removeItem(PROMO_STORAGE_KEY);
      localStorage.removeItem(APPLIED_COUPON_STORAGE_KEY);
    } catch {}
  }, []);

  /**
   * Apply a Digital Gift Card code (stored-value credit, stackable with coupons & sales)
   */
  const applyGiftCard = useCallback(
    async (rawCode) => {
      setGiftCardError("");
      const cleaned = normalizeGiftCardCode(rawCode);
      if (!cleaned) {
        setGiftCardError("Please enter a gift card code.");
        return false;
      }
      setGiftCardLoading(true);
      try {
        const targetCurrency = (
          localeCtx?.market?.currency ||
          (activeLocale === "us"
            ? "USD"
            : activeLocale === "en"
              ? "GBP"
              : "EUR")
        ).toUpperCase();

        // Compute current eligible redeemable base (physical products + shipping after promo)
        const physicalSum = items
          .filter((it) => !isGiftCardItem(it))
          .reduce(
            (acc, it) =>
              acc + (Number(it.price) || 0) * (Number(it.quantity) || 1),
            0,
          );

        const res = await fetch("/api/gift-cards/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: cleaned,
            redeemableAmount: items.length > 0 ? physicalSum : null,
            currency: targetCurrency,
            locale: activeLocale,
          }),
        });
        const data = await res.json();
        if (data?.valid && data?.giftCard) {
          setGiftCardCode(data.giftCard.code);
          setAppliedGiftCard(data.giftCard);
          setServerGiftCardDiscount(Number(data.appliedAmount) || 0);
          setGiftCardError("");
          return true;
        }
        setGiftCardError(data?.error || "Invalid gift card code.");
        return false;
      } catch {
        setGiftCardError("Could not verify gift card code. Please try again.");
        return false;
      } finally {
        setGiftCardLoading(false);
      }
    },
    [items, activeLocale, localeCtx?.market?.currency],
  );

  const removeGiftCard = useCallback(() => {
    setGiftCardCode(null);
    setAppliedGiftCard(null);
    setServerGiftCardDiscount(0);
    setGiftCardError("");
    try {
      localStorage.removeItem(GIFT_CARD_STORAGE_KEY);
    } catch {}
  }, []);

  // ── Calculated properties ──
  const hasGiftCardItems = useMemo(() => {
    return items.some((it) => isGiftCardItem(it));
  }, [items]);

  const isDigitalOnlyCart = useMemo(() => {
    return items.length > 0 && items.every((it) => isGiftCardItem(it));
  }, [items]);

  const physicalSubtotal = useMemo(() => {
    return items
      .filter((it) => !isGiftCardItem(it))
      .reduce(
        (acc, item) =>
          acc + (Number(item.price) || 0) * (Number(item.quantity) || 1),
        0,
      );
  }, [items]);

  const totalItems = useMemo(() => {
    return items.reduce((acc, item) => acc + (Number(item.quantity) || 0), 0);
  }, [items]);

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => {
      const price = Number(item.price) || 0;
      const qty = Number(item.quantity) || 1;
      return acc + price * qty;
    }, 0);
  }, [items]);

  // Shipping option details (Digital-only carts always use free instant email delivery)
  const selectedDeliveryDetails = useMemo(() => {
    if (isDigitalOnlyCart) {
      return {
        id: "digital_email",
        key: "digital_email",
        label: "Instant Digital Delivery (Email)",
        menu: "Instant Digital Delivery (Free)",
        cost: 0,
        discountPercent: 0,
        message: "Delivered via email immediately after payment confirmation",
        enabled: true,
      };
    }
    return deliveryOptions[deliveryOption] || Object.values(deliveryOptions)[0];
  }, [deliveryOptions, deliveryOption, isDigitalOnlyCart]);

  const shipping = useMemo(() => {
    if (isDigitalOnlyCart) return 0;
    return selectedDeliveryDetails?.cost ?? 0;
  }, [selectedDeliveryDetails, isDigitalOnlyCart]);

  // Payment gateway status flags for current market
  const isStripeEnabled = Boolean(checkoutSettings?.payments?.stripe?.enabled);
  const isPayPalEnabled = Boolean(checkoutSettings?.payments?.paypal?.enabled);
  const isQuickPayEnabled = Boolean(
    checkoutSettings?.payments?.quickPayInCart?.enabled,
  );
  const isBankTransferEnabled = Boolean(
    checkoutSettings?.payments?.bankTransfer?.enabled,
  );

  // Strict market/country eligibility check for active coupon
  const isCouponEligibleForLocale = useMemo(() => {
    if (!promoCode || !appliedCoupon || !serverPromoValid) return false;
    if (isDigitalOnlyCart) return false;
    const markets = appliedCoupon.target_markets;
    if (!Array.isArray(markets) || markets.length === 0) return true;
    return markets.map((m) => String(m).toLowerCase()).includes(activeLocale);
  }, [
    promoCode,
    appliedCoupon,
    serverPromoValid,
    activeLocale,
    isDigitalOnlyCart,
  ]);

  const effectivePromoCode = isCouponEligibleForLocale ? promoCode : null;
  const effectiveAppliedCoupon = isCouponEligibleForLocale
    ? appliedCoupon
    : null;

  // Calculate discount based on active server-validated coupon and/or delivery discount (never discounts gift card purchases)
  const couponDiscount = useMemo(() => {
    if (!effectivePromoCode || !effectiveAppliedCoupon || physicalSubtotal <= 0)
      return 0;
    if (serverCouponDiscount !== null && items.length > 0) {
      return Math.min(
        physicalSubtotal,
        Math.max(0, Number(serverCouponDiscount) || 0),
      );
    }
    if (effectiveAppliedCoupon.discount_type === "fixed") {
      return Math.min(
        physicalSubtotal,
        Math.max(0, Number(effectiveAppliedCoupon.discount_value) || 0),
      );
    }
    const pct = Number(effectiveAppliedCoupon.discount_value) || 0;
    return Math.min(
      physicalSubtotal,
      Math.round(physicalSubtotal * (pct / 100) * 100) / 100,
    );
  }, [
    effectivePromoCode,
    effectiveAppliedCoupon,
    serverCouponDiscount,
    items.length,
    physicalSubtotal,
  ]);

  const deliveryDiscount = useMemo(() => {
    if (isDigitalOnlyCart || physicalSubtotal <= 0) return 0;
    const canStack =
      !effectivePromoCode ||
      !effectiveAppliedCoupon ||
      Boolean(effectiveAppliedCoupon.allow_stack_with_delivery_discount);
    if (!canStack) return 0;
    if (serverDeliveryDiscount !== null && items.length > 0) {
      return Math.min(
        physicalSubtotal,
        Math.max(0, Number(serverDeliveryDiscount) || 0),
      );
    }
    const deliveryDiscountPct =
      Number(
        selectedDeliveryDetails?.discountPercent ??
          (deliveryOption === "delivery_option_discount" ? 5 : 0),
      ) || 0;
    if (deliveryDiscountPct > 0 && physicalSubtotal > 0) {
      return (
        Math.round(physicalSubtotal * (deliveryDiscountPct / 100) * 100) / 100
      );
    }
    return 0;
  }, [
    isDigitalOnlyCart,
    physicalSubtotal,
    effectivePromoCode,
    effectiveAppliedCoupon,
    serverDeliveryDiscount,
    items.length,
    selectedDeliveryDetails,
    deliveryOption,
  ]);

  const discount = useMemo(() => {
    return Math.min(
      physicalSubtotal,
      Math.round((couponDiscount + deliveryDiscount) * 100) / 100,
    );
  }, [physicalSubtotal, couponDiscount, deliveryDiscount]);

  // Gift card credit (applies AFTER coupons/sales/promos, only on physical items + shipping)
  const giftCardDiscount = useMemo(() => {
    if (!canViewGiftCards || !giftCardCode || isDigitalOnlyCart) return 0;
    const redeemableBase = Math.max(
      0,
      Math.round((physicalSubtotal - discount + shipping) * 100) / 100,
    );
    if (redeemableBase <= 0) return 0;
    if (serverGiftCardDiscount > 0) {
      return Math.min(
        redeemableBase,
        Math.round(serverGiftCardDiscount * 100) / 100,
      );
    }
    if (appliedGiftCard && Number(appliedGiftCard.remaining_balance) > 0) {
      const targetCurrency = (
        localeCtx?.market?.currency ||
        (activeLocale === "us" ? "USD" : activeLocale === "en" ? "GBP" : "EUR")
      ).toUpperCase();
      if (
        String(appliedGiftCard.currency || "").toUpperCase() === targetCurrency
      ) {
        return Math.min(
          redeemableBase,
          Math.round(Number(appliedGiftCard.remaining_balance) * 100) / 100,
        );
      }
    }
    return 0;
  }, [
    canViewGiftCards,
    giftCardCode,
    isDigitalOnlyCart,
    physicalSubtotal,
    discount,
    shipping,
    serverGiftCardDiscount,
    appliedGiftCard,
    localeCtx?.market?.currency,
    activeLocale,
  ]);

  const totalBeforeGiftCard = useMemo(() => {
    return Math.max(
      0,
      Math.round((subtotal - discount + shipping) * 100) / 100,
    );
  }, [subtotal, discount, shipping]);

  const total = useMemo(() => {
    return Math.max(
      0,
      Math.round((totalBeforeGiftCard - giftCardDiscount) * 100) / 100,
    );
  }, [totalBeforeGiftCard, giftCardDiscount]);

  // 20% UK VAT included in price
  const vatIncluded = useMemo(() => {
    return Math.round(total - total / 1.2);
  }, [total]);

  // Generate unique customCartId matching Wall Bed King standard
  // Format: {pid}-{qty}||T={timestamp}||D={delivery_option}
  const customCartId = useMemo(() => {
    const parts = items.map(
      (item) =>
        `${item.rawId || item.productId || item.id}-${item.quantity || 1}`,
    );
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const timestamp = `${pad(now.getDate())}${pad(now.getMonth() + 1)}${now.getFullYear()}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    return `${parts.join("-")}||T=${timestamp}||D=${deliveryOption}`;
  }, [items, deliveryOption]);

  const activePromoDetails = useMemo(() => {
    if (effectivePromoCode && effectiveAppliedCoupon) {
      return {
        code: effectiveAppliedCoupon.code || effectivePromoCode,
        type: effectiveAppliedCoupon.discount_type || "percent",
        value: effectiveAppliedCoupon.discount_value || 0,
        label: effectiveAppliedCoupon.influencer_name
          ? `${effectiveAppliedCoupon.code} (${effectiveAppliedCoupon.influencer_name})`
          : effectiveAppliedCoupon.code,
        ...effectiveAppliedCoupon,
      };
    }
    if (deliveryDiscount > 0) {
      const deliveryDiscountPct =
        Number(
          selectedDeliveryDetails?.discountPercent ??
            (deliveryOption === "delivery_option_discount" ? 5 : 0),
        ) || 0;
      return {
        code: `-${deliveryDiscountPct}%`,
        type: "percent",
        value: deliveryDiscountPct,
        label:
          selectedDeliveryDetails?.label ||
          `Discount Delivery (-${deliveryDiscountPct}%)`,
      };
    }
    return null;
  }, [
    effectivePromoCode,
    effectiveAppliedCoupon,
    deliveryDiscount,
    selectedDeliveryDetails,
    deliveryOption,
  ]);

  const value = {
    items,
    isCartOpen,
    openCart,
    closeCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems,
    subtotal,
    physicalSubtotal,
    hasGiftCardItems,
    isDigitalOnlyCart,
    shipping,
    deliveryOption,
    setDeliveryOption,
    selectedDeliveryDetails,
    deliveryOptions,
    checkoutSettings,
    isStripeEnabled,
    isPayPalEnabled,
    isQuickPayEnabled,
    isBankTransferEnabled,
    customCartId,
    discount,
    couponDiscount,
    deliveryDiscount,
    giftCardCode: canViewGiftCards ? giftCardCode : null,
    appliedGiftCard: canViewGiftCards ? appliedGiftCard : null,
    giftCardDiscount,
    giftCardLoading,
    giftCardError,
    applyGiftCard,
    removeGiftCard,
    giftCardsConfig,
    canViewGiftCards,
    refreshGiftCardsConfig: loadGiftCardsConfig,
    vatIncluded,
    totalBeforeGiftCard,
    total,
    promoCode: effectivePromoCode,
    appliedCoupon: effectiveAppliedCoupon,
    affiliateCode: isCouponEligibleForLocale ? affiliateCode : null,
    promoLoading,
    promoError,
    activePromoDetails,
    applyPromoCode,
    removePromoCode,
    activateAffiliateOffer,
    isMounted,
    refreshCheckoutSettings: loadFreshSettings,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
