"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import {
  IconShoppingBag,
  IconTrash,
  IconPlus,
  IconMinus,
  IconArrowRight,
  IconTruck,
  IconShieldCheck,
  IconLock,
  IconArrowLeft,
  IconTag,
  IconCheck,
  IconHeadset,
  IconGift,
} from "@tabler/icons-react";
import { useCart } from "@/context/CartContext";
import { useLocale } from "@/context/LocaleContext";
import { formatSizeLabel } from "@/lib/i18n";
import {
  getDefaultCountry,
  getDeliveryCountries,
  getDeliveryBannerTitle,
} from "@/lib/countries";

export default function CartPage() {
  const { t, formatPrice, localizedHref, locale, market } = useLocale();
  const deliveryCountries = useMemo(
    () => getDeliveryCountries(locale),
    [locale],
  );
  const [destinationCountry, setDestinationCountry] = useState(() =>
    getDefaultCountry(locale),
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("wbk_destination_country");
        if (saved && deliveryCountries.some((c) => c.value === saved)) {
          setDestinationCountry(saved);
          return;
        }
      } catch (e) {}
    }
    setDestinationCountry(getDefaultCountry(locale));
  }, [locale, deliveryCountries]);

  const handleCountryChange = (val) => {
    setDestinationCountry(val);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("wbk_destination_country", val);
      } catch (e) {}
    }
  };
  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    discount,
    vatIncluded,
    shipping,
    total,
    deliveryOption,
    setDeliveryOption,
    deliveryOptions,
    selectedDeliveryDetails,
    promoCode,
    appliedCoupon,
    promoLoading,
    promoError,
    activePromoDetails,
    applyPromoCode,
    removePromoCode,
    giftCardCode,
    appliedGiftCard,
    giftCardDiscount,
    giftCardLoading,
    giftCardError,
    applyGiftCard,
    removeGiftCard,
    canViewGiftCards,
    isDigitalOnlyCart,
    totalItems,
    isMounted,
  } = useCart();

  const [inputCode, setInputCode] = useState("");
  const [giftCardInput, setGiftCardInput] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");

  const hasOutOfStockItems = items.some(
    (i) =>
      i.isOutOfStock ||
      (i.stock !== undefined && i.stock !== null && Number(i.stock) <= 0),
  );

  if (!isMounted) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-pulse text-wbk-brown font-poppins text-sm">
          {t("cart.loadingBasket", "Loading your shopping cart...")}
        </div>
      </div>
    );
  }

  const handleApplyCode = async (e) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    const ok = await applyPromoCode(inputCode);
    if (ok) setInputCode("");
  };

  const handleApplyGiftCard = async (e) => {
    e.preventDefault();
    if (!giftCardInput.trim()) return;
    const ok = await applyGiftCard(giftCardInput);
    if (ok) setGiftCardInput("");
  };

  return (
    <div className="bg-wbk-white min-h-screen font-poppins pb-24">
      {/* Breadcrumb Header */}
      <div className="bg-[#FBF9F8] border-b border-wbk-lightgrey/60 py-6 sm:py-8">
        <Container size="xl">
          <div className="flex items-center gap-2 text-xs text-wbk-brown mb-2">
            <Link
              href={localizedHref("/")}
              className="hover:text-wbk-black transition-colors"
            >
              {t("nav.home", "Home")}
            </Link>
            <span>/</span>
            <span className="text-wbk-black font-medium">
              {t("cart.title", "Shopping Cart")}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h1 className="font-new-york text-3xl sm:text-4xl text-wbk-black">
              {t("cart.title", "Shopping Cart")}
            </h1>
            {items.length > 0 && (
              <span className="text-xs text-wbk-brown font-poppins">
                {totalItems}{" "}
                {totalItems === 1
                  ? t("cart.itemCount", "item in your order")
                  : t("cart.itemsCount", "items in your order")}
              </span>
            )}
          </div>
        </Container>
      </div>

      <Container size="xl" className="pt-8 sm:pt-12">
        {items.length === 0 ? (
          /* Empty Cart View */
          <div className="max-w-xl mx-auto text-center py-20 px-4">
            <div className="w-20 h-20 mx-auto rounded-full bg-[#F4F2F0] flex items-center justify-center text-wbk-brown mb-6">
              <IconShoppingBag size={36} strokeWidth={1.5} />
            </div>
            <h2 className="font-new-york text-2xl sm:text-3xl text-wbk-black mb-3">
              {t("cart.empty", "Your cart is currently empty")}
            </h2>
            <p className="text-sm text-wbk-brown font-poppins leading-relaxed max-w-md mx-auto mb-8">
              {t(
                "cart.emptyDesc",
                "Explore our space-saving solutions designed for modern living.",
              )}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href={localizedHref("/products/beds")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-wbk-black text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-wbk-green hover:text-wbk-black transition-all rounded-full shadow-sm"
              >
                <span>{t("cart.discoverBeds", "Discover Murphy Beds")}</span>
                <IconArrowRight size={15} />
              </Link>
              <Link
                href={localizedHref("/products")}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 border border-wbk-lightgrey text-wbk-black text-xs font-medium uppercase tracking-[0.14em] hover:border-wbk-black transition-all rounded-full"
              >
                {t("home.allProducts", "View All Products")}
              </Link>
            </div>
          </div>
        ) : (
          /* Populated Basket Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-start">
            {/* Left Column: Items list & instructions (8 cols) */}
            <div className="lg:col-span-8 space-y-8">
              {/* Delivery info banner */}
              <div className="p-4 bg-[#F4F2F0] border border-wbk-lightgrey/80 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2.5">
                  <IconTruck size={20} className="text-wbk-green shrink-0" />
                  <span className="text-wbk-black">
                    <strong>
                      {getDeliveryBannerTitle(
                        locale,
                        destinationCountry,
                        t("common.freeDelivery", "Free Delivery"),
                      )}
                    </strong>
                  </span>
                </div>
                <span className="hidden sm:inline-block text-[11px] font-semibold text-wbk-gold uppercase tracking-wider shrink-0">
                  Standard 3–5 Days
                </span>
              </div>

              {/* Items Table / Cards */}
              <div className="border border-wbk-lightgrey divide-y divide-wbk-lightgrey bg-white">
                {/* Table Header (hidden on mobile) */}
                <div className="hidden sm:grid grid-cols-12 gap-4 px-6 py-3.5 bg-[#FBF9F8] text-[11px] font-semibold uppercase tracking-wider text-wbk-brown">
                  <div className="col-span-6">
                    {t("cart.productCol", "Product Details")}
                  </div>
                  <div className="col-span-2 text-center">
                    {t("cart.priceCol", "Unit Price")}
                  </div>
                  <div className="col-span-2 text-center">
                    {t("cart.quantityCol", "Quantity")}
                  </div>
                  <div className="col-span-2 text-right">
                    {t("cart.totalCol", "Total")}
                  </div>
                </div>

                {/* Rows */}
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:items-center hover:bg-[#FBF9F8]/40 transition-colors"
                  >
                    {/* Product info (thumbnail + titles) */}
                    <div className="sm:col-span-6 flex gap-4 items-start">
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 bg-[#F4F2F0] border border-wbk-lightgrey/60 shrink-0 p-2 flex items-center justify-center">
                        <Image
                          src={
                            item.image ||
                            "/product-images/MORPHY-Bed-Vertical-Classic-200x200-6.webp"
                          }
                          alt={item.title}
                          fill
                          sizes="96px"
                          className="object-contain p-1.5"
                        />
                      </div>

                      <div className="min-w-0 space-y-1">
                        <Link
                          href={
                            item.href
                              ? localizedHref(item.href)
                              : localizedHref("/products/beds")
                          }
                          className="font-medium text-sm text-wbk-black hover:text-wbk-green transition-colors leading-snug line-clamp-2"
                        >
                          {item.title}
                        </Link>

                        {/* Options pills */}
                        {item.options && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {item.options.size && (
                              <span className="text-[11px] bg-[#F4F2F0] text-wbk-black px-2 py-0.5 border border-wbk-lightgrey/60 font-medium">
                                {formatSizeLabel(item.options.size, locale)}
                              </span>
                            )}
                            {item.options.orientation && (
                              <span className="text-[11px] bg-[#F4F2F0] text-wbk-black px-2 py-0.5 border border-wbk-lightgrey/60 font-medium">
                                {item.options.orientation}
                              </span>
                            )}
                            {item.options.type && (
                              <span className="text-[11px] bg-[#F4F2F0] text-wbk-black px-2 py-0.5 border border-wbk-lightgrey/60 font-medium">
                                {item.options.type}
                              </span>
                            )}
                            {item.options.sofaIncluded && (
                              <span className="text-[11px] bg-[#F4F2F0] text-wbk-gold px-2 py-0.5 border border-wbk-lightgrey/60 font-semibold">
                                + {t("cart.frontSofa", "Front Sofa Module")}
                              </span>
                            )}
                            {item.options.cabinetIncluded && (
                              <span className="text-[11px] bg-[#F4F2F0] text-wbk-gold px-2 py-0.5 border border-wbk-lightgrey/60 font-semibold">
                                +{" "}
                                {t(
                                  "cart.cabinetEnclosure",
                                  "Cabinet Enclosure",
                                )}
                              </span>
                            )}
                            {item.options.is_gift_card && (
                              <span className="text-[11px] bg-[#111111] text-[#C5A059] px-2 py-0.5 border border-[#C5A059]/60 font-semibold">
                                {item.options.delivery_mode === "recipient" &&
                                item.options.recipient_email
                                  ? `Digital Delivery • To: ${item.options.recipient_name ? `${item.options.recipient_name} (${item.options.recipient_email})` : item.options.recipient_email}`
                                  : "Instant Digital Delivery (Email)"}
                              </span>
                            )}
                            {(item.isOutOfStock ||
                              (item.stock !== undefined &&
                                item.stock !== null &&
                                Number(item.stock) <= 0)) && (
                              <span className="text-[11px] bg-red-50 text-red-600 px-2 py-0.5 border border-red-200 font-semibold">
                                {t("waitlist.outOfStock", "Out of Stock")}
                              </span>
                            )}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="inline-flex items-center gap-1 text-xs text-wbk-brown hover:text-red-600 transition-colors pt-2 cursor-pointer"
                        >
                          <IconTrash size={13} />
                          <span>{t("cart.removeItem", "Remove")}</span>
                        </button>
                      </div>
                    </div>

                    {/* Unit Price */}
                    <div className="sm:col-span-2 sm:text-center text-xs text-wbk-brown sm:text-wbk-black font-poppins">
                      <span className="sm:hidden font-medium text-wbk-black mr-1">
                        {t("cart.priceCol", "Price")}:
                      </span>
                      {formatPrice(Number(item.price || 0))}
                    </div>

                    {/* Quantity Stepper */}
                    <div className="sm:col-span-2 flex sm:justify-center items-center">
                      <div className="inline-flex items-center border border-wbk-lightgrey bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-wbk-brown hover:text-wbk-black hover:bg-wbk-lightgrey/30 transition-colors cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <IconMinus size={13} />
                        </button>
                        <span className="w-9 text-center text-xs font-semibold text-wbk-black">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-wbk-brown hover:text-wbk-black hover:bg-wbk-lightgrey/30 transition-colors cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <IconPlus size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Line Total */}
                    <div className="sm:col-span-2 sm:text-right font-bold text-sm text-wbk-black font-poppins">
                      <span className="sm:hidden font-normal text-xs text-wbk-brown mr-1">
                        {t("cart.totalCol", "Total")}:
                      </span>
                      {formatPrice(
                        Number(item.price || 0) * Number(item.quantity || 1),
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Actions Row: Continue Shopping & Clear */}
              <div className="flex items-center justify-between pt-2">
                <Link
                  href={localizedHref("/products/beds")}
                  className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-wbk-black hover:text-wbk-green transition-colors"
                >
                  <IconArrowLeft size={16} />
                  <span>{t("cart.continueShopping", "Continue Shopping")}</span>
                </Link>

                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-wbk-brown hover:text-red-600 transition-colors underline cursor-pointer"
                >
                  {t("cart.clearBasket", "Clear entire cart")}
                </button>
              </div>

              {/* Special Delivery Instructions / Notes */}
              <div className="p-6 bg-[#FBF9F8] border border-wbk-lightgrey space-y-2">
                <label
                  htmlFor="delivery-notes"
                  className="block text-xs font-semibold uppercase tracking-wider text-wbk-black"
                >
                  {t(
                    "cart.deliveryInstructions",
                    "Special Delivery Instructions or Assembly Notes (Optional)",
                  )}
                </label>
                <textarea
                  id="delivery-notes"
                  rows={3}
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                  placeholder="e.g. 2nd floor with elevator, please call 30 minutes before arrival..."
                  className="w-full mt-2 p-3 text-xs border border-wbk-lightgrey bg-white rounded-none focus:outline-none focus:border-wbk-black transition-colors"
                />
              </div>
            </div>

            {/* Right Column: Order Summary (4 cols) */}
            <div className="lg:col-span-4 sticky top-28 space-y-6">
              <div className="bg-[#FBF9F8] border border-wbk-lightgrey p-6 sm:p-8 space-y-6">
                <h2 className="font-new-york text-xl sm:text-2xl text-wbk-black pb-4 border-b border-wbk-lightgrey">
                  {t("checkout.orderSummary", "Order Summary")}
                </h2>

                {/* Price Breakdown */}
                <div className="space-y-3 text-xs text-wbk-brown font-poppins">
                  <div className="flex items-center justify-between">
                    <span>{t("cart.subtotal", "Items Subtotal")}</span>
                    <span className="font-semibold text-wbk-black text-sm">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  {discount > 0 && (
                    <div className="flex items-center justify-between text-wbk-green font-medium">
                      <span>
                        {t("checkout.discount", "Discount")} (
                        {activePromoDetails?.label})
                      </span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}

                  {giftCardDiscount > 0 && (
                    <div className="flex items-center justify-between text-[#9A7428] font-semibold">
                      <span>Gift Card ({giftCardCode})</span>
                      <span>-{formatPrice(giftCardDiscount)}</span>
                    </div>
                  )}

                  {/* Destination Country Selection (hidden for digital-only gift card carts) */}
                  {!isDigitalOnlyCart && deliveryCountries.length > 1 && (
                    <div className="pt-2 border-t border-wbk-lightgrey/60 space-y-1.5">
                      <label
                        htmlFor="cart-destination-country"
                        className="block text-[11px] font-semibold uppercase tracking-wider text-wbk-black"
                      >
                        {t("checkout.deliveryCountry", "Delivery Country")}
                      </label>
                      <select
                        id="cart-destination-country"
                        value={destinationCountry}
                        onChange={(e) => handleCountryChange(e.target.value)}
                        className="w-full px-3 py-2 border border-wbk-lightgrey focus:border-wbk-black focus:outline-none bg-white text-xs font-medium text-wbk-black transition-colors cursor-pointer"
                      >
                        {deliveryCountries.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Delivery Selection */}
                  {isDigitalOnlyCart ? (
                    <div className="pt-2 border-t border-wbk-lightgrey/60">
                      <div className="p-3 bg-white border border-wbk-gold/40 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <IconGift
                            size={16}
                            className="text-wbk-gold shrink-0"
                          />
                          <div>
                            <span className="font-semibold text-wbk-black block leading-tight">
                              Instant Digital Delivery (Email)
                            </span>
                            <span className="text-[10px] text-wbk-brown block mt-0.5">
                              No shipping needed • Sent immediately after
                              payment
                            </span>
                          </div>
                        </div>
                        <span className="font-semibold text-xs text-wbk-green shrink-0">
                          FREE
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-wbk-lightgrey/60 space-y-2">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-wbk-black">
                        {t("checkout.deliveryOptionsTitle", "Delivery Option")}
                      </span>
                      <div className="space-y-1.5">
                        {Object.values(deliveryOptions).map((opt) => {
                          const isSelected = deliveryOption === opt.id;
                          return (
                            <label
                              key={opt.id}
                              onClick={() => setDeliveryOption(opt.id)}
                              className={`flex items-start justify-between p-2.5 border text-xs cursor-pointer transition-colors ${
                                isSelected
                                  ? "border-wbk-black bg-white shadow-xs"
                                  : "border-wbk-lightgrey bg-[#FBF9F8] hover:border-gray-400"
                              }`}
                            >
                              <div className="flex items-start gap-2">
                                <input
                                  type="radio"
                                  name="cart_delivery"
                                  checked={isSelected}
                                  onChange={() => setDeliveryOption(opt.id)}
                                  className="mt-0.5 accent-wbk-black cursor-pointer"
                                />
                                <div>
                                  <span className="font-medium text-wbk-black block leading-tight">
                                    {opt.label}
                                  </span>
                                  <span className="text-[10px] text-wbk-brown block mt-0.5">
                                    {opt.message}
                                  </span>
                                </div>
                              </div>
                              <span
                                className={`font-semibold text-xs shrink-0 ml-2 ${opt.cost === 0 ? "text-wbk-green" : "text-wbk-black"}`}
                              >
                                {opt.discountPercent > 0
                                  ? `-${opt.discountPercent}% · ${t("cart.shippingFree", "FREE")}`
                                  : opt.cost === 0
                                    ? t("cart.shippingFree", "FREE")
                                    : formatPrice(opt.cost)}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5">
                      <span>
                        {t("checkout.shippingMethod", "Selected Delivery")}
                      </span>
                      {shipping === 0 && (
                        <IconCheck size={14} className="text-wbk-green" />
                      )}
                    </div>
                    <span
                      className={`font-semibold text-[11px] uppercase tracking-wider ${shipping === 0 ? "text-wbk-green" : "text-wbk-black"}`}
                    >
                      {shipping === 0
                        ? t("cart.shippingFree", "Free")
                        : formatPrice(shipping)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-wbk-brown/80 pt-1">
                    <span>Includes VAT</span>
                    <span>{formatPrice(vatIncluded)}</span>
                  </div>
                </div>

                {/* Total */}
                <div className="pt-4 border-t border-wbk-lightgrey flex items-baseline justify-between">
                  <div>
                    <span className="block text-sm font-semibold uppercase tracking-wider text-wbk-black">
                      {t("cart.total", "Total")}
                    </span>
                    <span className="text-[10px] text-wbk-brown">
                      No hidden fees or customs duties
                    </span>
                  </div>
                  <span className="font-bold text-2xl text-wbk-black font-poppins">
                    {formatPrice(total)}
                  </span>
                </div>

                {/* Promo Code Form */}
                <div className="pt-2 border-t border-wbk-lightgrey/60">
                  {promoCode ? (
                    <div className="flex items-center justify-between gap-2 p-2.5 bg-wbk-green/15 border border-wbk-green/30 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {appliedCoupon?.influencer_avatar ? (
                          <img
                            src={appliedCoupon.influencer_avatar}
                            alt={appliedCoupon.influencer_name || promoCode}
                            className="w-8 h-8 rounded-full object-cover border border-wbk-gold shrink-0"
                          />
                        ) : (
                          <IconTag
                            size={15}
                            className="text-wbk-green shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-wbk-black truncate">
                            {promoCode}
                            {appliedCoupon?.influencer_name
                              ? ` • ${appliedCoupon.influencer_name}`
                              : ""}
                          </div>
                          <div className="text-[11px] text-wbk-brown">
                            {discount > 0
                              ? `-${formatPrice(discount)}`
                              : appliedCoupon?.discountLabel || "Applied"}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removePromoCode}
                        className="text-xs text-red-600 hover:underline shrink-0 cursor-pointer"
                      >
                        {t("cart.removeItem", "Remove")}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCode} className="space-y-2">
                      <label
                        htmlFor="promo-input"
                        className="block text-[11px] font-semibold uppercase tracking-wider text-wbk-brown"
                      >
                        {t("cart.promoCode", "Discount Code")}
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="promo-input"
                          type="text"
                          value={inputCode}
                          onChange={(e) => setInputCode(e.target.value)}
                          placeholder={t("cart.promoCode", "Discount Code")}
                          className="flex-1 px-3 py-2 text-xs border border-wbk-lightgrey bg-white focus:outline-none focus:border-wbk-black uppercase"
                        />
                        <button
                          type="submit"
                          disabled={promoLoading}
                          className="px-4 py-2 bg-wbk-black text-white text-xs font-semibold uppercase tracking-wider hover:bg-wbk-green hover:text-wbk-black transition-colors rounded-full cursor-pointer disabled:opacity-60"
                        >
                          {promoLoading ? "..." : t("cart.apply", "Apply")}
                        </button>
                      </div>
                      {promoError && (
                        <p className="text-[11px] text-red-600">{promoError}</p>
                      )}
                    </form>
                  )}
                </div>

                {/* Gift Card Redemption Box (ONLY visible when live or in Admin Preview mode, and cart has physical items) */}
                {canViewGiftCards && !isDigitalOnlyCart && (
                  <div className="pt-3 border-t border-wbk-lightgrey/60">
                    {giftCardCode ? (
                      <div className="flex items-center justify-between gap-2 p-2.5 bg-[#FAF5EA] border border-wbk-gold/50 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <IconGift
                            size={16}
                            className="text-wbk-gold shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-wbk-black font-mono truncate">
                              {giftCardCode}
                            </div>
                            <div className="text-[11px] text-[#9A7428] font-medium">
                              {giftCardDiscount > 0
                                ? `-${formatPrice(giftCardDiscount)} applied`
                                : "Applied"}
                              {appliedGiftCard &&
                              Number(appliedGiftCard.remaining_balance) >
                                giftCardDiscount
                                ? ` • ${formatPrice(
                                    Math.max(
                                      0,
                                      Math.round(
                                        (Number(
                                          appliedGiftCard.remaining_balance,
                                        ) -
                                          giftCardDiscount) *
                                          100,
                                      ) / 100,
                                    ),
                                  )} left after order`
                                : ""}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={removeGiftCard}
                          className="text-xs text-red-600 hover:underline shrink-0 cursor-pointer"
                        >
                          {t("cart.removeItem", "Remove")}
                        </button>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleApplyGiftCard}
                        className="space-y-2"
                      >
                        <label
                          htmlFor="cart-giftcard-input"
                          className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-wbk-brown"
                        >
                          <IconGift size={13} className="text-wbk-gold" />
                          <span>Gift Card Code</span>
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="cart-giftcard-input"
                            type="text"
                            value={giftCardInput}
                            onChange={(e) => setGiftCardInput(e.target.value)}
                            placeholder="WBK-XXXX-XXXX-XXXX"
                            className="flex-1 px-3 py-2 text-xs border border-wbk-lightgrey bg-white focus:outline-none focus:border-wbk-black uppercase font-mono"
                          />
                          <button
                            type="submit"
                            disabled={giftCardLoading}
                            className="px-4 py-2 bg-wbk-black text-white text-xs font-semibold uppercase tracking-wider hover:bg-wbk-green hover:text-wbk-black transition-colors rounded-full cursor-pointer disabled:opacity-60"
                          >
                            {giftCardLoading ? "..." : t("cart.apply", "Apply")}
                          </button>
                        </div>
                        <p className="text-[10px] text-wbk-brown/80">
                          Stacks with discount codes &amp; sales. Unused balance
                          never expires.
                        </p>
                        {giftCardError && (
                          <p className="text-[11px] text-red-600">
                            {giftCardError}
                          </p>
                        )}
                      </form>
                    )}
                  </div>
                )}

                {/* Primary Checkout Actions */}
                <div className="space-y-3 pt-2">
                  {hasOutOfStockItems && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs">
                      {t(
                        "cart.hasOutOfStockNotice",
                        "Please remove out-of-stock item(s) from your cart to proceed to checkout.",
                      )}
                    </div>
                  )}

                  {hasOutOfStockItems ? (
                    <button
                      type="button"
                      disabled
                      className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-neutral-300 text-neutral-500 text-xs font-semibold uppercase tracking-[0.16em] rounded-full shadow-none cursor-not-allowed select-none"
                    >
                      <IconLock size={16} />
                      <span>
                        {t("cart.proceedToCheckout", "Proceed to Checkout")}
                      </span>
                    </button>
                  ) : (
                    <Link
                      href={localizedHref("/checkout")}
                      className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-wbk-black text-white hover:bg-wbk-green hover:text-wbk-black text-xs font-semibold uppercase tracking-[0.16em] transition-all rounded-full shadow-md group cursor-pointer"
                    >
                      <IconLock size={16} />
                      <span>
                        {t("cart.proceedToCheckout", "Proceed to Checkout")}
                      </span>
                      <IconArrowRight
                        size={16}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </Link>
                  )}
                </div>

                {/* Accepted Payment Icons */}
                <div className="pt-3 text-center space-y-2 border-t border-wbk-lightgrey/60">
                  <span className="text-[10px] uppercase font-medium tracking-widest text-wbk-brown block">
                    {t(
                      "checkout.guaranteeSecure",
                      "Guaranteed Safe & Secure Checkout",
                    )}
                  </span>
                  <div className="flex items-center justify-center gap-2 text-[11px] font-semibold text-wbk-brown/70 flex-wrap">
                    <span className="px-2 py-1 bg-white border border-wbk-lightgrey text-[10px]">
                      VISA
                    </span>
                    <span className="px-2 py-1 bg-white border border-wbk-lightgrey text-[10px]">
                      Mastercard
                    </span>
                    <span className="px-2 py-1 bg-white border border-wbk-lightgrey text-[10px]">
                      AMEX
                    </span>
                    <span className="px-2 py-1 bg-white border border-wbk-lightgrey text-[10px]">
                      Klarna
                    </span>
                    <span className="px-2 py-1 bg-white border border-wbk-lightgrey text-[10px]">
                      PayPal
                    </span>
                    <span className="px-2 py-1 bg-white border border-wbk-lightgrey text-[10px]">
                      Apple Pay
                    </span>
                  </div>
                </div>
              </div>

              {/* Guarantees & Help card */}
              <div className="p-6 bg-white border border-wbk-lightgrey space-y-4">
                <div className="flex items-start gap-3">
                  <IconShieldCheck
                    size={20}
                    className="text-wbk-gold shrink-0 mt-0.5"
                  />
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-wbk-black">
                      {t("common.warranty30", "Lifetime Mechanism Guarantee")}
                    </h4>
                    <p className="text-[11px] text-wbk-brown leading-relaxed mt-0.5">
                      Piston and steel framework engineered to withstand over
                      10,000 fold cycles.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-2 border-t border-wbk-lightgrey/50">
                  <IconHeadset
                    size={20}
                    className="text-wbk-green shrink-0 mt-0.5"
                  />
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-wbk-black">
                      {t("header.specialistAdvice", "UK Support & Advice")}
                    </h4>
                    <p className="text-[11px] text-wbk-brown leading-relaxed mt-0.5">
                      Need advice before purchasing?{" "}
                      <Link
                        href={localizedHref("/contact")}
                        className="underline hover:text-wbk-black font-medium"
                      >
                        {t("nav.contact", "Contact our specialists")}
                      </Link>{" "}
                      or check our{" "}
                      <Link
                        href={localizedHref("/support/faq")}
                        className="underline hover:text-wbk-black font-medium"
                      >
                        {t("topbar.faq", "FAQ")}
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
