"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "@/context/LocaleContext";
import {
  META_PIXEL_ID,
  getGtmContainerId,
  trackPageView,
  updateConsent,
  captureMetaClickIds,
} from "@/lib/analytics";

export function AnalyticsScripts() {
  const { locale } = useLocale();
  const pathname = usePathname();
  const hasTrackedInitialRef = useRef(false);
  const gtmId = getGtmContainerId(locale);

  // Ensure the active market's GTM container & Meta Pixel are loaded (including after SPA locale transitions)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (/^\/admin(\/|$)/i.test(pathname || "")) return;

    captureMetaClickIds();

    window.__wbkGtmLoaded = window.__wbkGtmLoaded || {};
    if (!window.__wbkGtmLoaded[gtmId]) {
      window.__wbkGtmLoaded[gtmId] = true;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        "gtm.start": new Date().getTime(),
        event: "gtm.js",
      });
      const scriptEl = document.createElement("script");
      scriptEl.async = true;
      scriptEl.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`;
      (document.head || document.body).appendChild(scriptEl);
    }

    // Fallback: if Meta Pixel wasn't bootstrapped (e.g. navigated from /admin to storefront)
    if (!window.__wbkMetaPixelLoaded && typeof window.fbq !== "function") {
      window.__wbkMetaPixelLoaded = true;
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod
            ? n.callMethod.apply(n, arguments)
            : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = "2.0";
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        (s && s.parentNode ? s.parentNode : b.head).insertBefore(t, s || null);
      })(
        window,
        document,
        "script",
        "https://connect.facebook.net/en_US/fbevents.js",
      );

      let isMarketing = locale === "us";
      try {
        const raw = localStorage.getItem("wbk_cookie_consent_v1");
        if (raw) {
          const parsed = JSON.parse(raw);
          isMarketing = parsed.marketing === true;
        }
      } catch {
        // ignore
      }
      window.fbq("consent", isMarketing ? "grant" : "revoke");
      window.fbq("init", META_PIXEL_ID);
      window.fbq("track", "PageView");
    }

    // If navigating client-side onto /us without an explicit stored opt-out, grant US default consent
    if (locale === "us") {
      try {
        const raw = localStorage.getItem("wbk_cookie_consent_v1");
        if (!raw) {
          updateConsent({ analytics: true, marketing: true });
        }
      } catch {
        // ignore storage restrictions
      }
    }
  }, [gtmId, locale, pathname]);

  // Track client-side SPA route changes (initial PageView is fired by layout.jsx beforeInteractive Pixel script & GTM)
  useEffect(() => {
    if (!hasTrackedInitialRef.current) {
      hasTrackedInitialRef.current = true;
      return;
    }
    if (pathname && !/^\/admin(\/|$)/i.test(pathname)) {
      trackPageView(pathname);
    }
  }, [pathname]);

  return (
    <>
      {/* Noscript Fallbacks */}
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
        />
      </noscript>
      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}
