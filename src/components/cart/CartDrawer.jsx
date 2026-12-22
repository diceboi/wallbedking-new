"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconX,
  IconShoppingBag,
  IconTrash,
  IconPlus,
  IconMinus,
  IconArrowRight,
  IconTruck,
  IconShieldCheck,
  IconLock,
} from "@tabler/icons-react";
import { useCart } from "@/context/CartContext";
import { useLocale } from "@/context/LocaleContext";
import { formatSizeLabel } from "@/lib/i18n";

export function CartDrawer() {
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    totalItems,
    subtotal,
    discount,
    giftCardCode,
    giftCardDiscount,
    removeGiftCard,
    isDigitalOnlyCart,
    total,
    promoCode,
    appliedCoupon,
    removePromoCode,
    isMounted,
  } = useCart();
  const { t, formatPrice, localizedHref, locale } = useLocale();

  const hasOutOfStockItems = items.some(
    (i) =>
      i.isOutOfStock ||
      (i.stock !== undefined && i.stock !== null && Number(i.stock) <= 0),
  );

  // Prevent background scrolling when cart drawer is open WITHOUT breaking sticky headers
  useEffect(() => {
    if (!isCartOpen) return;

    const preventBackgroundScroll = (e) => {
      if (e.target.closest("aside") || e.target.closest(".custom-scrollbar")) {
        return;
      }
      e.preventDefault();
    };

    window.addEventListener("wheel", preventBackgroundScroll, {
      passive: false,
    });
    window.addEventListener("touchmove", preventBackgroundScroll, {
      passive: false,
    });

    return () => {
      window.removeEventListener("wheel", preventBackgroundScroll);
      window.removeEventListener("touchmove", preventBackgroundScroll);
    };
  }, [isCartOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isCartOpen) {
        closeCart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCartOpen, closeCart]);

  if (!isMounted) return null;

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Dimmed backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeCart}
            className="fixed inset-0 bg-wbk-black/60 backdrop-blur-xs cursor-pointer"
            aria-hidden="true"
          />

          {/* Slide-in panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              type: "tween",
              duration: 0.3,
              ease: [0.25, 1, 0.5, 1],
            }}
            className="relative ml-auto w-full max-w-[340px] sm:max-w-[380px] md:max-w-md h-full bg-wbk-white shadow-2xl flex flex-col z-10 font-poppins border-l border-wbk-lightgrey overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-wbk-lightgrey/70 bg-[#FBF9F8]">
              <div className="flex items-center gap-2.5">
                <IconShoppingBag size={20} className="text-wbk-gold" />
                <h2 className="font-new-york text-xl text-wbk-black">
                  {t("cart.title", "Shopping Cart")}
                </h2>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-wbk-lightgrey/60 text-wbk-black">
                  {totalItems}
                </span>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="w-8 h-8 flex items-center justify-center rounded-full text-wbk-brown hover:text-wbk-black hover:bg-wbk-lightgrey/40 transition-colors cursor-pointer"
              >
                <IconX size={18} />
              </button>
            </div>

            {/* Free UK Delivery Alert */}
            <div className="px-4 sm:px-6 py-2.5 bg-[#F4F2F0] border-b border-wbk-lightgrey/50 flex items-center gap-2 text-xs text-wbk-brown">
              <IconTruck size={16} className="text-wbk-green shrink-0" />
              <span>
                <strong className="text-wbk-black font-semibold">
                  {t("common.freeDelivery", "Free Mainland Delivery")}
                </strong>
              </span>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4 custom-scrollbar divide-y divide-wbk-lightgrey/40">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4">
                  <div className="w-16 h-16 rounded-full bg-[#F4F2F0] flex items-center justify-center text-wbk-brown mb-4">
                    <IconShoppingBag size={28} strokeWidth={1.5} />
                  </div>
                  <h3 className="font-new-york text-xl text-wbk-black mb-1">
                    {t("cart.empty", "Your cart is empty")}
                  </h3>
                  <p className="text-xs text-wbk-brown max-w-xs leading-relaxed mb-6">
                    {t(
                      "cart.emptyDesc",
                      "Explore our precision-engineered wall beds, modular sofas, and orthopedic mattresses.",
                    )}
                  </p>
                  <Link
                    href={localizedHref("/products/beds")}
                    onClick={closeCart}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-wbk-black text-white text-xs font-medium uppercase tracking-[0.14em] hover:bg-wbk-green hover:text-wbk-black transition-colors rounded-full shadow-sm"
                  >
                    <span>
                      {t("cart.discoverBeds", "Discover Murphy Beds")}
                    </span>
                    <IconArrowRight size={14} />
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="pt-4 first:pt-0 flex gap-4">
                    {/* Thumbnail */}
                    <div className="relative w-20 h-20 shrink-0 bg-[#FBF9F8] border border-wbk-lightgrey/50 overflow-hidden flex items-center justify-center p-1.5">
                      <Image
                        src={
                          item.image ||
                          "/product-images/MORPHY-Bed-Vertical-Classic-200x200-6.webp"
                        }
                        alt={item.title}
                        fill
                        sizes="80px"
                        className="object-contain p-1"
                      />
                    </div>

                    {/* Info & Quantity */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={item.href || "/products/beds"}
                            onClick={closeCart}
                            className="text-xs font-medium text-wbk-black hover:text-wbk-green transition-colors leading-snug line-clamp-2"
                          >
                            {item.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.title}`}
                            className="text-wbk-brown hover:text-red-600 transition-colors p-1 shrink-0 cursor-pointer"
                          >
                            <IconTrash size={14} />
                          </button>
                        </div>

                        {/* Options pills */}
                        {item.options && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {item.options.size && (
                              <span className="text-[10px] bg-[#F4F2F0] text-wbk-black font-medium px-1.5 py-0.5 border border-wbk-lightgrey/60">
                                {formatSizeLabel(item.options.size, locale)}
                              </span>
                            )}
                            {item.options.orientation && (
                              <span className="text-[10px] bg-[#F4F2F0] text-wbk-black font-medium px-1.5 py-0.5 border border-wbk-lightgrey/60">
                                {item.options.orientation}
                              </span>
                            )}
                            {item.options.sofaIncluded && (
                              <span className="text-[10px] bg-[#F4F2F0] text-wbk-gold font-semibold px-1.5 py-0.5 border border-wbk-lightgrey/60">
                                + {t("cart.frontSofa", "Front Sofa")}
                              </span>
                            )}
                            {item.options.cabinetIncluded && (
                              <span className="text-[10px] bg-[#F4F2F0] text-wbk-gold font-semibold px-1.5 py-0.5 border border-wbk-lightgrey/60">
                                + {t("cart.cabinetEnclosure", "Cabinet")}
                              </span>
                            )}
                            {item.options.is_gift_card && (
                              <span className="text-[10px] bg-[#111111] text-[#C5A059] font-semibold px-1.5 py-0.5 border border-[#C5A059]/60">
                                {item.options.delivery_mode === "recipient" &&
                                item.options.recipient_email
                                  ? `Digital • To: ${item.options.recipient_email}`
                                  : "Digital Delivery (Email)"}
                              </span>
                            )}
                            {(item.isOutOfStock ||
                              (item.stock !== undefined &&
                                item.stock !== null &&
                                Number(item.stock) <= 0)) && (
                              <span className="text-[10px] bg-red-50 text-red-600 font-semibold px-1.5 py-0.5 border border-red-200">
                                {t("waitlist.outOfStock", "Out of Stock")}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Quantity & Unit Price */}
                      <div className="flex items-center justify-between mt-3 pt-1">
                        {/* Stepper */}
                        <div className="inline-flex items-center border border-wbk-lightgrey bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            className="w-7 h-7 flex items-center justify-center text-wbk-brown hover:text-wbk-black hover:bg-wbk-lightgrey/30 transition-colors cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <IconMinus size={12} />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold text-wbk-black">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            className="w-7 h-7 flex items-center justify-center text-wbk-brown hover:text-wbk-black hover:bg-wbk-lightgrey/30 transition-colors cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <IconPlus size={12} />
                          </button>
                        </div>

                        {/* Line Total */}
                        <div className="text-right">
                          <span className="text-xs font-bold text-wbk-black font-poppins">
                            {formatPrice(
                              (Number(item.price) || 0) *
                                (Number(item.quantity) || 1),
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Drawer Footer / Checkout Actions */}
            {items.length > 0 && (
              <div className="p-4 sm:p-6 border-t border-wbk-lightgrey/70 bg-[#FBF9F8] space-y-4">
                {/* Active Influencer / Promo Banner inside Drawer */}
                {promoCode && (
                  <div className="flex items-center justify-between gap-2 p-2.5 bg-wbk-green/10 border border-wbk-green/30 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      {appliedCoupon?.influencer_avatar && (
                        <img
                          src={appliedCoupon.influencer_avatar}
                          alt={appliedCoupon.influencer_name || promoCode}
                          className="w-7 h-7 rounded-full object-cover border border-wbk-gold shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-wbk-black truncate">
                          {appliedCoupon?.influencer_name
                            ? `${appliedCoupon.influencer_name} (${promoCode})`
                            : promoCode}
                        </div>
                        {discount > 0 && (
                          <div className="text-[11px] text-wbk-green font-semibold">
                            -{formatPrice(discount)} applied
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removePromoCode}
                      className="text-[11px] text-red-600 hover:underline shrink-0 cursor-pointer"
                    >
                      {t("cart.removeItem", "Remove")}
                    </button>
                  </div>
                )}

                {/* Active Gift Card Credit inside Drawer */}
                {giftCardCode && giftCardDiscount > 0 && (
                  <div className="flex items-center justify-between gap-2 p-2.5 bg-[#FAF5EA] border border-wbk-gold/50 text-xs">
                    <div className="min-w-0">
                      <div className="font-semibold text-wbk-black truncate font-mono">
                        Gift Card: {giftCardCode}
                      </div>
                      <div className="text-[11px] text-wbk-gold font-semibold">
                        -{formatPrice(giftCardDiscount)} credit applied
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeGiftCard}
                      className="text-[11px] text-red-600 hover:underline shrink-0 cursor-pointer"
                    >
                      {t("cart.removeItem", "Remove")}
                    </button>
                  </div>
                )}

                {/* Subtotal summary */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-wbk-brown font-medium">
                    {discount > 0 || giftCardDiscount > 0
                      ? t("cart.total", "Total")
                      : t("cart.subtotal", "Subtotal")}
                  </span>
                  <div className="text-right">
                    {(discount > 0 || giftCardDiscount > 0) && (
                      <span className="text-xs text-wbk-brown line-through mr-2">
                        {formatPrice(subtotal)}
                      </span>
                    )}
                    <span className="text-lg font-bold text-wbk-black font-poppins">
                      {formatPrice(
                        discount > 0 || giftCardDiscount > 0 ? total : subtotal,
                      )}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-wbk-brown pb-1">
                  <span>{t("cart.shipping", "Shipping")}</span>
                  <span className="text-wbk-green font-semibold">
                    {isDigitalOnlyCart
                      ? "Instant Digital Delivery (Free)"
                      : t("common.freeDelivery", "Free Mainland Delivery")}
                  </span>
                </div>

                {/* Checkout CTA Buttons */}
                <div className="space-y-2 pt-1">
                  {hasOutOfStockItems && (
                    <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-none">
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
                      className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-neutral-300 text-neutral-500 text-xs font-semibold uppercase tracking-[0.16em] rounded-full shadow-none cursor-not-allowed select-none"
                    >
                      <IconLock size={15} />
                      <span>
                        {t("cart.proceedToCheckout", "Proceed to Checkout")}
                      </span>
                    </button>
                  ) : (
                    <Link
                      href={localizedHref("/checkout")}
                      onClick={closeCart}
                      className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-wbk-black text-white hover:bg-wbk-green hover:text-wbk-black text-xs font-semibold uppercase tracking-[0.16em] transition-colors duration-200 rounded-full shadow-md group cursor-pointer"
                    >
                      <IconLock size={15} />
                      <span>
                        {t("cart.proceedToCheckout", "Proceed to Checkout")}
                      </span>
                      <IconArrowRight
                        size={14}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </Link>
                  )}

                  <Link
                    href={localizedHref("/cart")}
                    onClick={closeCart}
                    className="w-full flex items-center justify-center py-2.5 px-4 border border-wbk-lightgrey bg-white text-wbk-black hover:border-wbk-black text-xs font-medium uppercase tracking-[0.14em] transition-colors rounded-full cursor-pointer"
                  >
                    {t("cart.viewBasket", "View Shopping Cart")}
                  </Link>
                </div>

                {/* Trust Badges in Drawer Footer */}
                <div className="pt-2 flex items-center justify-center gap-4 text-[10px] text-wbk-brown border-t border-wbk-lightgrey/40">
                  <div className="flex items-center gap-1">
                    <IconShieldCheck size={13} className="text-wbk-gold" />
                    <span>{t("cart.warrantyBadge", "Product Warranty")}</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <IconLock size={12} className="text-wbk-green" />
                    <span>{t("cart.sslBadge", "SSL Encrypted")}</span>
                  </div>
                  <span>•</span>
                  <span>{t("cart.klarnaBadge", "Klarna Available")}</span>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
