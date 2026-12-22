"use client";

import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { useLocale } from "@/context/LocaleContext";
import { renderProtectedTokens } from "@/components/ui/ProtectedContact";

export default function TermsPage() {
  const { t, localizedHref } = useLocale();

  return (
    <div className="bg-wbk-white min-h-screen pt-12 pb-24 font-poppins">
      {/* Header */}
      <section className="border-b border-wbk-lightgrey/60 bg-[#FBF9F8] py-16 sm:py-20">
        <Container size="xl">
          <div className="max-w-3xl">
            <nav className="flex items-center gap-1.5 text-[11px] text-wbk-brown/80 mb-4">
              <Link href={localizedHref("/")} className="hover:text-wbk-black transition-colors">
                {t("nav.home", "Home")}
              </Link>
              <span>/</span>
              <span className="text-wbk-black font-medium">{t("terms.breadcrumb", "Terms & Conditions")}</span>
            </nav>

            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-gold mb-3">
              {t("terms.badge", "Legal & Purchasing Agreement")}
            </span>
            <h1 className="font-new-york text-4xl sm:text-5xl md:text-6xl text-wbk-black tracking-tight leading-tight">
              {t("terms.title", "Terms of Service")}
            </h1>
            <p className="mt-4 text-xs sm:text-sm text-wbk-brown">
              {t("terms.lastUpdated", "Last updated: January 2026 • Wall Bed King, part of IZN Ltd.")}
            </p>
          </div>
        </Container>
      </section>

      {/* Content */}
      <Container size="xl" className="pt-14 sm:pt-18">
        <div className="max-w-3xl space-y-10 text-xs sm:text-sm text-wbk-brown leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-new-york text-xl sm:text-2xl text-wbk-black">
              {t("terms.sec1Title", "1. Introduction & Company Details")}
            </h2>
            <p>
              {t(
                "terms.sec1P1",
                "Welcome to Wall Bed King. These Terms and Conditions govern your purchase of products through our website and your interactions with Wall Bed King (operated by IZN Ltd). By placing an order, you agree to be bound by these terms."
              )}
            </p>
            <p>
              {t(
                "terms.sec1P2",
                "Our distribution showroom and warehouse is located in Harlow, Essex, CM20 2HU, United Kingdom."
              )}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-new-york text-xl sm:text-2xl text-wbk-black">
              {t("terms.sec2Title", "2. Orders, Pricing & Payment")}
            </h2>
            <p>
              {t(
                "terms.sec2P1",
                "All prices are listed in Pounds Sterling (GBP) and include UK VAT where applicable. We accept all major credit and debit cards (Visa, MasterCard, Maestro, American Express) as well as PayPal and PayPal Credit."
              )}
            </p>
            <p>
              {t(
                "terms.sec2P2",
                "Payment is processed securely using 256-bit SSL encryption. We reserve the right to decline or cancel an order in the event of an obvious pricing error or inventory discrepancy."
              )}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-new-york text-xl sm:text-2xl text-wbk-black">
              {t("terms.sec3Title", "3. 30-Day Money-Back Guarantee & Returns")}
            </h2>
            <p>
              {t(
                "terms.sec3P1",
                "We are proud of the quality of our wall beds and offer a no-quibble 30-day money-back guarantee. If for any reason you are not completely satisfied with your purchase, you may return the items within 30 calendar days of receipt."
              )}
            </p>
            <p>
              • <strong>{t("terms.sec3RefundLabel", "Refund Amount:")}</strong>{" "}
              {t(
                "terms.sec3Refund",
                "You will receive a full refund of the product purchase price. Original or return delivery charges are non-refundable."
              )}
            </p>
            <p>
              • <strong>{t("terms.sec3ConditionLabel", "Condition:")}</strong>{" "}
              {t(
                "terms.sec3Condition",
                "Items should be returned in good, saleable condition. Missing or opened packaging is not a problem."
              )}
            </p>
            <p>
              • <strong>{t("terms.sec3ArrangeLabel", "Arranging a Return:")}</strong>{" "}
              {renderProtectedTokens(
                t(
                  "terms.sec3Arrange",
                  "Please contact our support team at {{EMAIL}} prior to dispatching any return."
                )
              )}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-new-york text-xl sm:text-2xl text-wbk-black">
              {t("terms.sec4Title", "4. Product Warranty")}
            </h2>
            <p>
              {t(
                "terms.sec4P1",
                "MORPHY™ wall beds come with a lifetime warranty. For MORPHY™ Integrated models, the lifetime warranty covers only the metal components, while the cabinet carries a 1-year warranty. All other products — including Essential and Jonas wall beds, smart tables, Sileopod acoustic booths, Moonchair, mattresses, and cabinets — come with a 1-year warranty against manufacturing defects."
              )}
            </p>
            <p>
              {t(
                "terms.sec4P2",
                "This warranty does not cover normal wear and tear of wood finishes, damage caused by improper installation, exceeding structural load capacities, or unauthorized alterations to the frame."
              )}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-new-york text-xl sm:text-2xl text-wbk-black">
              {t("terms.sec5Title", "5. Delivery & Inspection")}
            </h2>
            <p>
              {t(
                "terms.sec5P1",
                "Delivery timeframes depend on the option selected at checkout (Economy, Standard, Express, or Click & Collect). While we make every effort to deliver within stated estimates, dates cannot be guaranteed due to carrier logistics."
              )}
            </p>
            <p>
              {t(
                "terms.sec5P2",
                "Upon delivery, please inspect the packaging cartons for external damage. In the unlikely event that a component is damaged during transit, notify our team within 48 hours and we will dispatch replacement parts immediately."
              )}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-new-york text-xl sm:text-2xl text-wbk-black">
              {t("terms.sec6Title", "6. Governing Law")}
            </h2>
            <p>
              {t(
                "terms.sec6P1",
                "These Terms and Conditions and any agreements concluded under them shall be governed by and construed in accordance with the laws of England and Wales. Any disputes shall be subject to the exclusive jurisdiction of the English courts."
              )}
            </p>
          </section>
        </div>
      </Container>
    </div>
  );
}
