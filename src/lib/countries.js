/**
 * Centralized Storefront Delivery Countries and Regional Address Configurations
 * Strictly limited to Wall Bed King operational markets:
 * France, Germany, Portugal, Italy, Spain, Ireland, USA (and UK for English storefront).
 */

export const DEFAULT_COUNTRY_BY_LOCALE = {
  en: "United Kingdom",
  uk: "United Kingdom",
  us: "United States",
  de: "Germany",
  fr: "France",
  es: "Spain",
  por: "Portugal",
  pt: "Portugal",
  it: "Italy",
  ie: "Ireland",
  hr: "Croatia",
  se: "Sweden",
};

export function getDefaultCountry(locale) {
  const norm = (locale || "en").toLowerCase();
  return (
    DEFAULT_COUNTRY_BY_LOCALE[norm] ||
    (norm === "us"
      ? "United States"
      : norm === "en" || norm === "uk"
      ? "United Kingdom"
      : "Germany")
  );
}

// Master list of permitted European delivery countries: strictly France, Germany, Portugal, Italy, Spain
export const PERMITTED_EU_COUNTRIES = [
  {
    value: "France",
    code: "FR",
    names: {
      en: "France",
      fr: "France",
      de: "Frankreich (France)",
      es: "Francia (France)",
      por: "França (France)",
      pt: "França (France)",
      it: "Francia (France)",
    },
  },
  {
    value: "Germany",
    code: "DE",
    names: {
      en: "Germany",
      fr: "Allemagne (Germany)",
      de: "Deutschland (Germany)",
      es: "Alemania (Germany)",
      por: "Alemanha (Germany)",
      pt: "Alemanha (Germany)",
      it: "Germania (Germany)",
    },
  },
  {
    value: "Italy",
    code: "IT",
    names: {
      en: "Italy",
      fr: "Italie (Italy)",
      de: "Italien (Italy)",
      es: "Italia (Italy)",
      por: "Itália (Italy)",
      pt: "Itália (Italy)",
      it: "Italia (Italy)",
    },
  },
  {
    value: "Spain",
    code: "ES",
    names: {
      en: "Spain",
      fr: "Espagne (Spain)",
      de: "Spanien (Spain)",
      es: "España (Spain)",
      por: "Espanha (Spain)",
      pt: "Espanha (Spain)",
      it: "Spagna (Spain)",
    },
  },
  {
    value: "Portugal",
    code: "PT",
    names: {
      en: "Portugal",
      fr: "Portugal",
      de: "Portugal",
      es: "Portugal",
      por: "Portugal",
      pt: "Portugal",
      it: "Portogallo (Portugal)",
    },
  },
  {
    value: "Ireland",
    code: "IE",
    names: {
      en: "Ireland",
      fr: "Irlande (Ireland)",
      de: "Irland (Ireland)",
      es: "Irlanda (Ireland)",
      por: "Irlanda (Ireland)",
      pt: "Irlanda (Ireland)",
      it: "Irlanda (Ireland)",
    },
  },
  {
    value: "Belgium",
    code: "BE",
    names: {
      en: "Belgium",
      fr: "Belgique",
      de: "Belgien",
      es: "Bélgica",
      por: "Bélgica",
      pt: "Bélgica",
      it: "Belgio",
    },
  },
  {
    value: "Austria",
    code: "AT",
    names: {
      en: "Austria",
      fr: "Autriche (Austria)",
      de: "Österreich",
      es: "Austria",
      por: "Áustria",
      pt: "Áustria",
      it: "Austria",
    },
  },
  {
    value: "Netherlands",
    code: "NL",
    names: {
      en: "Netherlands",
      fr: "Pays-Bas (Netherlands)",
      de: "Niederlande",
      es: "Países Bajos",
      por: "Países Baixos",
      pt: "Países Baixos",
      it: "Paesi Bassi",
    },
  },
  {
    value: "Croatia",
    code: "HR",
    names: {
      en: "Croatia",
      fr: "Croatie (Croatia)",
      de: "Kroatien (Croatia)",
      es: "Croacia (Croatia)",
      por: "Croácia (Croatia)",
      pt: "Croácia (Croatia)",
      it: "Croazia (Croatia)",
      hr: "Hrvatska (Croatia)",
    },
  },
  {
    value: "Sweden",
    code: "SE",
    names: {
      en: "Sweden",
      fr: "Suède (Sweden)",
      de: "Schweden (Sweden)",
      es: "Suecia (Sweden)",
      por: "Suécia (Sweden)",
      pt: "Suécia (Sweden)",
      it: "Svezia (Sweden)",
      se: "Sverige (Sweden)",
      sv: "Sverige (Sweden)",
    },
  },
];

export const USA_COUNTRY = {
  value: "United States",
  code: "US",
  names: {
    en: "United States (USA)",
    fr: "États-Unis (USA)",
    de: "Vereinigte Staaten (USA)",
    es: "Estados Unidos (USA)",
    por: "Estados Unidos (USA)",
    pt: "Estados Unidos (USA)",
    it: "Stati Uniti (USA)",
  },
};

export const UK_COUNTRY = {
  value: "United Kingdom",
  code: "GB",
  names: {
    en: "United Kingdom (Free Mainland Delivery)",
    fr: "Royaume-Uni (UK)",
    de: "Vereinigtes Königreich (UK)",
    es: "Reino Unido (UK)",
    por: "Reino Unido (UK)",
    pt: "Reino Unido (UK)",
    it: "Regno Unito (UK)",
  },
};

/**
 * Returns available delivery countries:
 * - UK storefront (en / uk): Strictly United Kingdom (isolated)
 * - US storefront (us): Strictly United States (isolated)
 * - European storefronts (de, fr, es, it, por / pt): All permitted EU countries (France, Germany, Italy, Spain, Portugal).
 *   Cross-country delivery is permitted among EU countries, while UK and US are strictly excluded.
 *   The primary country matching the active storefront locale is sorted to the top.
 */
export function getDeliveryCountries(locale) {
  const norm = (locale || "en").toLowerCase();
  const langKey = norm === "pt" ? "por" : norm;

  const getLabel = (c) =>
    c.names[norm] || c.names[langKey] || c.names.en || c.value;

  if (norm === "en" || norm === "uk") {
    return [
      {
        value: UK_COUNTRY.value,
        label: UK_COUNTRY.names.en,
        code: UK_COUNTRY.code,
      },
    ];
  }

  if (norm === "us") {
    return [
      {
        value: USA_COUNTRY.value,
        label: "United States (Nationwide Delivery)",
        code: USA_COUNTRY.code,
      },
    ];
  }

  // European storefronts: de, fr, es, it, por / pt
  // Cross-country selection is permitted across all EU markets (FR, DE, IT, ES, PT).
  // The primary country for the active locale is placed first for customer convenience.
  const primaryCountryValue =
    DEFAULT_COUNTRY_BY_LOCALE[norm] ||
    DEFAULT_COUNTRY_BY_LOCALE[langKey] ||
    "Germany";

  const sortedEuCountries = [...PERMITTED_EU_COUNTRIES].sort((a, b) => {
    if (a.value === primaryCountryValue) return -1;
    if (b.value === primaryCountryValue) return 1;
    if (norm === "fr") {
      if (a.value === "Belgium") return -1;
      if (b.value === "Belgium") return 1;
    }
    if (norm === "de") {
      if (a.value === "Austria") return -1;
      if (b.value === "Austria") return 1;
    }
    return a.value.localeCompare(b.value);
  });

  return sortedEuCountries.map((c) => ({
    value: c.value,
    label: getLabel(c),
    code: c.code,
  }));
}

/**
 * Returns allowed ISO country codes for Stripe / payment gateways
 */
export function getAllowedCountryCodes(locale) {
  return getDeliveryCountries(locale).map((c) => c.code);
}

/**
 * Validates whether a country is allowed for the specific storefront locale.
 * - UK allows strictly United Kingdom
 * - US allows strictly United States
 * - EU storefronts allow any of the 5 EU countries (France, Germany, Italy, Spain, Portugal),
 *   strictly rejecting UK and US.
 */
export function isCountryAllowedForLocale(country, locale) {
  if (!country) return false;
  const allowed = getDeliveryCountries(locale);
  const normCountry = String(country).toLowerCase().trim();
  return allowed.some((c) => {
    if (
      c.value.toLowerCase() === normCountry ||
      c.code.toLowerCase() === normCountry
    ) {
      return true;
    }
    if (
      normCountry.includes(c.value.toLowerCase()) ||
      normCountry.includes(c.code.toLowerCase())
    ) {
      return true;
    }
    const allObjs = [...PERMITTED_EU_COUNTRIES, USA_COUNTRY, UK_COUNTRY];
    const matchObj = allObjs.find((item) => item.value === c.value);
    if (matchObj?.names) {
      return Object.values(matchObj.names).some((name) => {
        const n = name.toLowerCase();
        return n.includes(normCountry) || normCountry.includes(n);
      });
    }
    return false;
  });
}

/**
 * Returns dynamic postal code placeholder depending on selected country or storefront locale
 */
export function getPostcodePlaceholder(locale, country) {
  const c = (country || "").toLowerCase();
  const loc = (locale || "").toLowerCase();

  // If country is specified, prioritize country-specific formatting
  if (c.includes("kingdom") || c.includes("uk") || c.includes("britain")) return "e.g. SW1A 1AA";
  if (c.includes("united states") || c.includes("usa")) return "e.g. 90210";
  if (c.includes("ital")) return "es. 00185 (CAP)";
  if (c.includes("germany") || c.includes("deutschland")) return "z.B. 10115 (PLZ)";
  if (c.includes("france") || c.includes("frankreich") || c.includes("francia")) return "ex. 75001 (Code postal)";
  if (c.includes("belgi")) return "ex. 1000 (Code postal)";
  if (c.includes("austria") || c.includes("österreich")) return "z.B. 1010 (PLZ)";
  if (c.includes("netherland") || c.includes("niederlande") || c.includes("holland")) return "ex. 1012 AB";
  if (c.includes("spain") || c.includes("españa") || c.includes("spanien")) return "ej. 28001 (Código postal)";
  if (c.includes("portugal")) return "ex. 1000-001";
  if (c.includes("ireland") || c.includes("irland") || c.includes("irlande") || c.includes("irlanda")) return "e.g. D02 X285 (Eircode)";
  if (c.includes("croat") || c.includes("kroat") || c.includes("croac") || c.includes("croaz") || c.includes("croác") || c.includes("hrvat")) return "e.g. 10000";
  if (c.includes("swed") || c.includes("schwed") || c.includes("suèd") || c.includes("sued") || c.includes("suec") || c.includes("suéc") || c.includes("svezi") || c.includes("sverig")) return "e.g. 111 22";

  // Fallback to storefront locale
  if (loc === "en" || loc === "uk") return "e.g. SW1A 1AA";
  if (loc === "us") return "e.g. 90210";
  if (loc === "it") return "es. 00185 (CAP)";
  if (loc === "de") return "z.B. 10115 (PLZ)";
  if (loc === "fr") return "ex. 75001 (Code postal)";
  if (loc === "es") return "ej. 28001 (Código postal)";
  if (loc === "por" || loc === "pt") return "ex. 1000-001";
  return "e.g. 00100";
}

/**
 * Returns dynamic city placeholder depending on selected country or storefront locale
 */
export function getCityPlaceholder(locale, country) {
  const c = (country || "").toLowerCase();
  const loc = (locale || "").toLowerCase();

  // If country is specified, prioritize country
  if (c.includes("kingdom") || c.includes("uk") || c.includes("britain")) return "e.g. London";
  if (c.includes("united states") || c.includes("usa")) return "e.g. New York";
  if (c.includes("ital")) return "es. Roma";
  if (c.includes("germany") || c.includes("deutschland")) return "z.B. Berlin";
  if (c.includes("france") || c.includes("frankreich") || c.includes("francia")) return "ex. Paris";
  if (c.includes("belgi")) return "ex. Bruxelles";
  if (c.includes("austria") || c.includes("österreich")) return "z.B. Wien";
  if (c.includes("netherland") || c.includes("niederlande") || c.includes("holland")) return "ex. Amsterdam";
  if (c.includes("spain") || c.includes("españa") || c.includes("spanien")) return "ej. Madrid";
  if (c.includes("portugal")) return "ex. Lisboa";
  if (c.includes("ireland") || c.includes("irland") || c.includes("irlande") || c.includes("irlanda")) return "e.g. Dublin";
  if (c.includes("croat") || c.includes("kroat") || c.includes("croac") || c.includes("croaz") || c.includes("croác") || c.includes("hrvat")) return "e.g. Zagreb";
  if (c.includes("swed") || c.includes("schwed") || c.includes("suèd") || c.includes("sued") || c.includes("suec") || c.includes("suéc") || c.includes("svezi") || c.includes("sverig")) return "e.g. Stockholm";

  // Fallback to storefront locale
  if (loc === "en" || loc === "uk") return "e.g. London";
  if (loc === "us") return "e.g. New York";
  if (loc === "it") return "es. Roma";
  if (loc === "de") return "z.B. Berlin";
  if (loc === "fr") return "ex. Paris";
  if (loc === "es") return "ej. Madrid";
  if (loc === "por" || loc === "pt") return "ex. Lisboa";
  return "City";
}

/**
 * Returns dynamic localized delivery banner text for storefront and destination country
 */
export function getDeliveryBannerTitle(locale, destinationCountry, defaultText) {
  const loc = (locale || "en").toLowerCase();
  const c = (destinationCountry || "").toLowerCase();

  if (loc === "en" || loc === "uk") return "Free UK Mainland Delivery";
  if (loc === "us") return "US Nationwide Delivery";

  if (c.includes("belgi")) {
    if (loc === "fr") return "Livraison Gratuite en Belgique";
    if (loc === "de") return "Kostenloser Versand nach Belgien";
    if (loc === "es") return "Envío Gratuito a Bélgica";
    if (loc === "por" || loc === "pt") return "Envio Gratuito para a Bélgica";
    if (loc === "it") return "Spedizione Gratuita in Belgio";
    return "Free Delivery to Belgium";
  }

  if (c.includes("austria") || c.includes("österreich")) {
    if (loc === "de") return "Kostenlose Lieferung nach Österreich";
    if (loc === "fr") return "Livraison Gratuite en Autriche";
    if (loc === "it") return "Spedizione Gratuita in Austria";
    return "Free Delivery to Austria";
  }

  if (c.includes("netherland") || c.includes("niederlande") || c.includes("holland") || c.includes("pays-bas")) {
    if (loc === "de") return "Kostenloser Versand in die Niederlande";
    if (loc === "fr") return "Livraison Gratuite aux Pays-Bas";
    return "Free Delivery to the Netherlands";
  }

  if (c.includes("france") || c.includes("francia") || c.includes("frankreich")) {
    if (loc === "fr") return "Livraison Gratuite en France";
    if (loc === "de") return "Kostenloser Versand nach Frankreich";
    if (loc === "es") return "Envío Gratuito a Francia";
    if (loc === "por" || loc === "pt") return "Envio Gratuito para França";
    if (loc === "it") return "Spedizione Gratuita in Francia";
    return "Free Delivery to France";
  }

  if (c.includes("german") || c.includes("deutsch")) {
    if (loc === "de") return "Kostenlose Lieferung in Deutschland";
    if (loc === "fr") return "Livraison Gratuite en Allemagne";
    if (loc === "es") return "Envío Gratuito a Alemania";
    if (loc === "por" || loc === "pt") return "Envio Gratuito para a Alemanha";
    if (loc === "it") return "Spedizione Gratuita in Germania";
    return "Free Delivery to Germany";
  }

  if (c.includes("spain") || c.includes("españ") || c.includes("spanien")) {
    if (loc === "es") return "Envío Gratuito a España";
    if (loc === "fr") return "Livraison Gratuite en Espagne";
    if (loc === "de") return "Kostenloser Versand nach Spanien";
    if (loc === "por" || loc === "pt") return "Envio Gratuito para Espanha";
    if (loc === "it") return "Spedizione Gratuita in Spagna";
    return "Free Delivery to Spain";
  }

  if (c.includes("portugal")) {
    if (loc === "por" || loc === "pt") return "Envio Gratuito para Portugal";
    if (loc === "es") return "Envío Gratuito a Portugal";
    if (loc === "fr") return "Livraison Gratuite au Portugal";
    if (loc === "de") return "Kostenloser Versand nach Portugal";
    if (loc === "it") return "Spedizione Gratuita in Portogallo";
    return "Free Delivery to Portugal";
  }

  if (c.includes("ital")) {
    if (loc === "it") return "Spedizione Gratuita in Italia";
    if (loc === "fr") return "Livraison Gratuite en Italie";
    if (loc === "de") return "Kostenloser Versand nach Italien";
    if (loc === "es") return "Envío Gratuito a Italia";
    if (loc === "por" || loc === "pt") return "Envio Gratuito para a Itália";
    return "Free Delivery to Italy";
  }

  if (c.includes("ireland") || c.includes("irland") || c.includes("irlande") || c.includes("irlanda")) {
    if (loc === "fr") return "Livraison Gratuite en Irlande";
    if (loc === "de") return "Kostenloser Versand nach Irland";
    if (loc === "es") return "Envío Gratuito a Irlanda";
    if (loc === "it") return "Spedizione Gratuita in Irlanda";
    return "Free Delivery to Ireland";
  }

  if (c.includes("croat") || c.includes("kroat") || c.includes("croac") || c.includes("croaz") || c.includes("croác") || c.includes("hrvat")) {
    if (loc === "de") return "Kostenlose Lieferung nach Kroatien";
    if (loc === "fr") return "Livraison Gratuite en Croatie";
    if (loc === "es") return "Envío Gratuito a Croacia";
    if (loc === "por" || loc === "pt") return "Envio Gratuito para a Croácia";
    if (loc === "it") return "Spedizione Gratuita in Croazia";
    return "Free Delivery to Croatia";
  }

  if (c.includes("swed") || c.includes("schwed") || c.includes("suèd") || c.includes("sued") || c.includes("suec") || c.includes("suéc") || c.includes("svezi") || c.includes("sverig")) {
    if (loc === "de") return "Kostenlose Lieferung nach Schweden";
    if (loc === "fr") return "Livraison Gratuite en Suède";
    if (loc === "es") return "Envío Gratuito a Suecia";
    if (loc === "por" || loc === "pt") return "Envio Gratuito para a Suécia";
    if (loc === "it") return "Spedizione Gratuita in Svezia";
    return "Free Delivery to Sweden";
  }

  return defaultText || "Free EU Delivery";
}

const COUNTRY_FLAGS_BY_CODE = {
  GB: "🇬🇧",
  UK: "🇬🇧",
  US: "🇺🇸",
  DE: "🇩🇪",
  FR: "🇫🇷",
  IT: "🇮🇹",
  ES: "🇪🇸",
  PT: "🇵🇹",
  IE: "🇮🇪",
  BE: "🇧🇪",
  AT: "🇦🇹",
  NL: "🇳🇱",
  HR: "🇭🇷",
  SE: "🇸🇪",
};

/**
 * Resolves a raw shipping country string or ISO 2-letter code (e.g. "SE", "Sweden", "Schweden (Sweden)")
 * into a canonical destination object: { name, code, flag }.
 * Used across Admin Orders, Order Emails, Stripe/PayPal fulfillment, and Thank-You pages.
 */
export function resolveDestinationCountryMeta(rawCountry, fallbackLocale = "") {
  const allCountries = [...PERMITTED_EU_COUNTRIES, UK_COUNTRY, USA_COUNTRY];
  const raw = String(rawCountry || "").trim();
  const norm = raw.toLowerCase();

  if (norm) {
    // 1. Exact value or ISO code match
    for (const item of allCountries) {
      if (
        item.value.toLowerCase() === norm ||
        item.code.toLowerCase() === norm ||
        (item.code === "GB" && (norm === "uk" || norm === "great britain" || norm === "england")) ||
        (item.code === "US" && (norm === "usa" || norm === "united states of america"))
      ) {
        return {
          name: item.value,
          code: item.code,
          flag: COUNTRY_FLAGS_BY_CODE[item.code] || "🌍",
        };
      }
    }

    // 2. Localized name / substring match
    for (const item of allCountries) {
      const namesList = Object.values(item.names || {}).map((n) => n.toLowerCase());
      if (
        (norm.length >= 3 && norm.includes(item.value.toLowerCase())) ||
        namesList.some((n) => {
          const base = n.split(" (")[0];
          return (
            n === norm ||
            (norm.length >= 3 && n.includes(norm)) ||
            (base.length >= 3 && norm.includes(base))
          );
        })
      ) {
        return {
          name: item.value,
          code: item.code,
          flag: COUNTRY_FLAGS_BY_CODE[item.code] || "🌍",
        };
      }
    }

    // 3. Unknown country string — preserve verbatim
    return {
      name: raw,
      code: raw.length === 2 ? raw.toUpperCase() : "",
      flag: COUNTRY_FLAGS_BY_CODE[raw.toUpperCase()] || "🌍",
    };
  }

  // Fallback to storefront locale only if no shipping country was provided
  if (fallbackLocale) {
    const defName = getDefaultCountry(fallbackLocale);
    const match = allCountries.find((item) => item.value === defName);
    if (match) {
      return {
        name: match.value,
        code: match.code,
        flag: COUNTRY_FLAGS_BY_CODE[match.code] || "🌍",
      };
    }
  }

  return { name: "Unknown", code: "", flag: "🌍" };
}

/**
 * Normalizes a raw country string or ISO code (e.g. "SE" -> "Sweden", "HR" -> "Croatia")
 * while preserving unknown non-empty country names verbatim.
 */
export function normalizeCountryName(rawCountry, fallbackLocale = "") {
  const raw = String(rawCountry || "").trim();
  if (!raw && !fallbackLocale) return "";
  const meta = resolveDestinationCountryMeta(raw, fallbackLocale);
  return meta.name === "Unknown" ? raw : meta.name;
}

