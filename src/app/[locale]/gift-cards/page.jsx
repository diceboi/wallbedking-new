"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  IconGift,
  IconMail,
  IconUser,
  IconCheck,
  IconSparkles,
  IconInfinity,
  IconTag,
  IconWallet,
  IconLock,
  IconArrowRight,
  IconSearch,
  IconAlertCircle,
  IconLoader2,
  IconShieldLock,
} from "@tabler/icons-react";
import { Container } from "@/components/ui/Container";
import { useLocale } from "@/context/LocaleContext";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import {
  GIFT_CARD_DENOMINATIONS,
  getCurrencyForLocale,
  getCurrencySymbol,
  formatGiftCardMoney,
  buildGiftCardCartItem,
} from "@/lib/gift-cards";

const GIFT_PAGE_I18N = {
  en: {
    eyebrow: "WALL BED KING DIGITAL GIFT CARD",
    title: "Give the Gift of More Space",
    subtitle:
      "The effortless way to gift precision space-saving furniture. Delivered digitally by email, never expires, and works alongside all sales and promo codes.",
    selectAmount: "1. Select Value",
    deliveryModeTitle: "2. Delivery Method",
    sendToRecipient: "Send directly to recipient",
    sendToRecipientDesc: "We email the digital gift card straight to their inbox after checkout.",
    sendToSelf: "Send to my email",
    sendToSelfDesc: "Receive the digital card yourself to forward or print.",
    detailsTitle: "3. Personalise Your Gift",
    recipientName: "Recipient Name",
    recipientNamePh: "e.g. Sarah Jenkins",
    recipientEmail: "Recipient Email",
    recipientEmailPh: "sarah@example.com",
    senderName: "Your Name (From)",
    senderNamePh: "e.g. David",
    messageLabel: "Personal Message (Optional)",
    messagePh: "Wishing you a wonderful new home...",
    quantity: "Quantity",
    addToCart: "Add Gift Card to Cart",
    addedFeedback: "Added to cart",
    neverExpires: "Never Expires",
    neverExpiresDesc: "No expiration date and no hidden fees.",
    stackable: "Stackable with Sales & Coupons",
    stackableDesc: "Works together with seasonal offers and discount codes.",
    partialBalance: "Balance Stays on Card",
    partialBalanceDesc: "Unused credit remains on the same code for future orders.",
    instantEmail: "Instant Digital Delivery",
    instantEmailDesc: "Free email delivery right after payment confirmation.",
    currencyNote: "Issued in GBP (£) for use on wallbedking.co.uk.",
    balanceTitle: "Already Have a Gift Card?",
    balanceSubtitle: "Enter your code below to check your remaining balance or apply it to your cart.",
    balancePlaceholder: "WBK-XXXX-XXXX-XXXX",
    checkBalance: "Check Balance",
    applyToCart: "Apply to Cart",
    remainingBalance: "Remaining Balance",
    originalValue: "Original Value",
    statusActive: "Active • Never Expires",
    emailRequiredError: "Please enter a valid recipient email address.",
    recipientNameError: "Please enter the recipient's name.",
  },
  us: {
    eyebrow: "WALL BED KING DIGITAL GIFT CARD",
    title: "Give the Gift of More Space",
    subtitle:
      "The effortless way to gift precision space-saving Murphy beds. Delivered digitally by email, never expires, and stacks with all sales and promo codes.",
    selectAmount: "1. Select Value",
    deliveryModeTitle: "2. Delivery Method",
    sendToRecipient: "Send directly to recipient",
    sendToRecipientDesc: "We email the digital gift card straight to their inbox after checkout.",
    sendToSelf: "Send to my email",
    sendToSelfDesc: "Receive the digital card yourself to forward or print.",
    detailsTitle: "3. Personalize Your Gift",
    recipientName: "Recipient Name",
    recipientNamePh: "e.g. Sarah Jenkins",
    recipientEmail: "Recipient Email",
    recipientEmailPh: "sarah@example.com",
    senderName: "Your Name (From)",
    senderNamePh: "e.g. David",
    messageLabel: "Personal Message (Optional)",
    messagePh: "Wishing you a wonderful new home...",
    quantity: "Quantity",
    addToCart: "Add Gift Card to Cart",
    addedFeedback: "Added to cart",
    neverExpires: "Never Expires",
    neverExpiresDesc: "No expiration date and no hidden fees.",
    stackable: "Stackable with Sales & Coupons",
    stackableDesc: "Combines with seasonal offers and promo codes.",
    partialBalance: "Balance Stays on Card",
    partialBalanceDesc: "Unused credit stays on the code for future orders.",
    instantEmail: "Instant Digital Delivery",
    instantEmailDesc: "Free email delivery right after payment confirmation.",
    currencyNote: "Issued in USD ($) for use on our US store.",
    balanceTitle: "Already Have a Gift Card?",
    balanceSubtitle: "Enter your code below to check your remaining balance or apply it to your cart.",
    balancePlaceholder: "WBK-XXXX-XXXX-XXXX",
    checkBalance: "Check Balance",
    applyToCart: "Apply to Cart",
    remainingBalance: "Remaining Balance",
    originalValue: "Original Value",
    statusActive: "Active • Never Expires",
    emailRequiredError: "Please enter a valid recipient email address.",
    recipientNameError: "Please enter the recipient's name.",
  },
  de: {
    eyebrow: "WALL BED KING DIGITALER GESCHENKGUTSCHEIN",
    title: "Schenken Sie mehr Raum zum Leben",
    subtitle:
      "Das ideale Geschenk für stilvolle, platzsparende Schrankbetten. Sofort per E-Mail geliefert, ohne Ablaufdatum und kombinierbar mit allen Aktionen und Gutscheincodes.",
    selectAmount: "1. Wert auswählen",
    deliveryModeTitle: "2. Versandart",
    sendToRecipient: "Direkt an den Empfänger senden",
    sendToRecipientDesc: "Wir senden den digitalen Gutschein nach Zahlung direkt per E-Mail.",
    sendToSelf: "An meine E-Mail senden",
    sendToSelfDesc: "Erhalten Sie den Gutschein selbst zum Weiterleiten oder Ausdrucken.",
    detailsTitle: "3. Persönliche Nachricht",
    recipientName: "Name des Empfängers",
    recipientNamePh: "z. B. Anna Müller",
    recipientEmail: "E-Mail des Empfängers",
    recipientEmailPh: "anna@beispiel.de",
    senderName: "Ihr Name (Von)",
    senderNamePh: "z. B. Lukas",
    messageLabel: "Persönliche Nachricht (Optional)",
    messagePh: "Alles Gute im neuen Zuhause...",
    quantity: "Menge",
    addToCart: "In den Warenkorb legen",
    addedFeedback: "Im Warenkorb hinzugefügt",
    neverExpires: "Kein Ablaufdatum",
    neverExpiresDesc: "Unbegrenzt gültig, ohne versteckte Gebühren.",
    stackable: "Kombinierbar mit Rabatten",
    stackableDesc: "Einlösbar zusammen mit Aktionen und Gutscheincodes.",
    partialBalance: "Restguthaben bleibt erhalten",
    partialBalanceDesc: "Nicht genutztes Guthaben bleibt für weitere Bestellungen aktiv.",
    instantEmail: "Sofortiger E-Mail-Versand",
    instantEmailDesc: "Kostenlose digitale Zustellung direkt nach der Zahlung.",
    currencyNote: "Ausgestellt in EUR (€) für unseren EU-Shop.",
    balanceTitle: "Sie haben bereits einen Geschenkgutschein?",
    balanceSubtitle: "Prüfen Sie hier Ihr Restguthaben oder wenden Sie den Code direkt im Warenkorb an.",
    balancePlaceholder: "WBK-XXXX-XXXX-XXXX",
    checkBalance: "Guthaben prüfen",
    applyToCart: "Im Warenkorb anwenden",
    remainingBalance: "Restguthaben",
    originalValue: "Ursprünglicher Wert",
    statusActive: "Aktiv • Kein Ablaufdatum",
    emailRequiredError: "Bitte geben Sie eine gültige Empfänger-E-Mail-Adresse ein.",
    recipientNameError: "Bitte geben Sie den Namen des Empfängers ein.",
  },
  fr: {
    eyebrow: "CARTE CADEAU DIGITALE WALL BED KING",
    title: "Offrez le Luxe de l'Espace",
    subtitle:
      "Le cadeau idéal pour un mobilier gain de place d'exception. Envoyée par e-mail, sans date d'expiration et cumulable avec nos promotions et codes promo.",
    selectAmount: "1. Choisir le montant",
    deliveryModeTitle: "2. Mode d'envoi",
    sendToRecipient: "Envoyer directement au destinataire",
    sendToRecipientDesc: "Nous envoyons la carte cadeau digitale directement dans sa boîte mail.",
    sendToSelf: "Envoyer à mon adresse e-mail",
    sendToSelfDesc: "Recevez la carte cadeau pour la transférer ou l'imprimer.",
    detailsTitle: "3. Personnaliser votre cadeau",
    recipientName: "Nom du destinataire",
    recipientNamePh: "ex. Claire Martin",
    recipientEmail: "E-mail du destinataire",
    recipientEmailPh: "claire@exemple.fr",
    senderName: "Votre nom (De la part de)",
    senderNamePh: "ex. Thomas",
    messageLabel: "Message personnel (Facultatif)",
    messagePh: "Félicitations pour votre nouvel intérieur...",
    quantity: "Quantité",
    addToCart: "Ajouter au panier",
    addedFeedback: "Ajoutée au panier",
    neverExpires: "N'expire jamais",
    neverExpiresDesc: "Aucune date limite d'utilisation.",
    stackable: "Cumulable avec les offres",
    stackableDesc: "Valable avec les promotions et codes de réduction.",
    partialBalance: "Solde conservé",
    partialBalanceDesc: "Le solde restant reste disponible pour vos futures commandes.",
    instantEmail: "Envoi digital immédiat",
    instantEmailDesc: "Livraison gratuite par e-mail dès confirmation du paiement.",
    currencyNote: "Émise en EUR (€) pour la boutique UE.",
    balanceTitle: "Vous possédez déjà une carte cadeau ?",
    balanceSubtitle: "Saisissez votre code ci-dessous pour vérifier votre solde ou l'appliquer au panier.",
    balancePlaceholder: "WBK-XXXX-XXXX-XXXX",
    checkBalance: "Vérifier le solde",
    applyToCart: "Appliquer au panier",
    remainingBalance: "Solde disponible",
    originalValue: "Valeur initiale",
    statusActive: "Active • Sans expiration",
    emailRequiredError: "Veuillez saisir une adresse e-mail valide pour le destinataire.",
    recipientNameError: "Veuillez saisir le nom du destinataire.",
  },
  es: {
    eyebrow: "TARJETA REGALO DIGITAL WALL BED KING",
    title: "Regala Más Espacio",
    subtitle:
      "La forma más elegante de regalar camas abatibles de diseño. Envío digital por correo electrónico, sin fecha de caducidad y acumulable con ofertas y cupones.",
    selectAmount: "1. Selecciona el importe",
    deliveryModeTitle: "2. Método de envío",
    sendToRecipient: "Enviar directamente al destinatario",
    sendToRecipientDesc: "Enviamos la tarjeta regalo digital directamente a su correo tras el pago.",
    sendToSelf: "Enviar a mi correo",
    sendToSelfDesc: "Recibe la tarjeta tú mismo para reenviarla o imprimirla.",
    detailsTitle: "3. Personaliza tu regalo",
    recipientName: "Nombre del destinatario",
    recipientNamePh: "ej. Laura García",
    recipientEmail: "Correo del destinatario",
    recipientEmailPh: "laura@ejemplo.es",
    senderName: "Tu nombre (De)",
    senderNamePh: "ej. Carlos",
    messageLabel: "Mensaje personal (Opcional)",
    messagePh: "Disfruta mucho de tu nuevo hogar...",
    quantity: "Cantidad",
    addToCart: "Añadir al carrito",
    addedFeedback: "Añadida al carrito",
    neverExpires: "Sin caducidad",
    neverExpiresDesc: "Nunca caduca y sin comisiones ocultas.",
    stackable: "Acumulable con ofertas",
    stackableDesc: "Compatible con rebajas y códigos de descuento.",
    partialBalance: "Saldo conservado",
    partialBalanceDesc: "El saldo no usado permanece disponible en el mismo código.",
    instantEmail: "Entrega digital instantánea",
    instantEmailDesc: "Envío gratuito por correo electrónico tras confirmar el pago.",
    currencyNote: "Emitida en EUR (€) para la tienda de la UE.",
    balanceTitle: "¿Ya tienes una tarjeta regalo?",
    balanceSubtitle: "Introduce tu código para consultar el saldo disponible o aplicarla al carrito.",
    balancePlaceholder: "WBK-XXXX-XXXX-XXXX",
    checkBalance: "Consultar saldo",
    applyToCart: "Aplicar al carrito",
    remainingBalance: "Saldo disponible",
    originalValue: "Valor original",
    statusActive: "Activa • Sin caducidad",
    emailRequiredError: "Por favor, introduce un correo electrónico válido.",
    recipientNameError: "Por favor, introduce el nombre del destinatario.",
  },
  it: {
    eyebrow: "GIFT CARD DIGITALE WALL BED KING",
    title: "Regala Più Spazio",
    subtitle:
      "Il modo perfetto per regalare mobili salvaspazio di design. Consegna digitale via e-mail, senza scadenza e cumulabile con sconti e codici promozionali.",
    selectAmount: "1. Scegli l'importo",
    deliveryModeTitle: "2. Modalità di invio",
    sendToRecipient: "Invia direttamente al destinatario",
    sendToRecipientDesc: "Inviamo la Gift Card digitale via e-mail subito dopo il pagamento.",
    sendToSelf: "Invia alla mia e-mail",
    sendToSelfDesc: "Ricevi la Gift Card per inoltrarla o stamparla.",
    detailsTitle: "3. Personalizza il regalo",
    recipientName: "Nome destinatario",
    recipientNamePh: "es. Giulia Rossi",
    recipientEmail: "E-mail destinatario",
    recipientEmailPh: "giulia@esempio.it",
    senderName: "Il tuo nome (Da)",
    senderNamePh: "es. Marco",
    messageLabel: "Messaggio personale (Opzionale)",
    messagePh: "Tanti auguri per la nuova casa...",
    quantity: "Quantità",
    addToCart: "Aggiungi al carrello",
    addedFeedback: "Aggiunta al carrello",
    neverExpires: "Senza scadenza",
    neverExpiresDesc: "Nessuna data di scadenza né costi nascosti.",
    stackable: "Cumulabile con promozioni",
    stackableDesc: "Utilizzabile insieme a saldi e codici sconto.",
    partialBalance: "Saldo residuo conservato",
    partialBalanceDesc: "Il credito non utilizzato rimane valido per ordini futuri.",
    instantEmail: "Invio digitale immediato",
    instantEmailDesc: "Consegna gratuita via e-mail dopo la conferma del pagamento.",
    currencyNote: "Emessa in EUR (€) per lo store UE.",
    balanceTitle: "Hai già una Gift Card?",
    balanceSubtitle: "Inserisci il codice per verificare il saldo residuo o applicarlo al carrello.",
    balancePlaceholder: "WBK-XXXX-XXXX-XXXX",
    checkBalance: "Verifica saldo",
    applyToCart: "Applica al carrello",
    remainingBalance: "Saldo residuo",
    originalValue: "Valore iniziale",
    statusActive: "Attiva • Senza scadenza",
    emailRequiredError: "Inserisci un indirizzo e-mail valido per il destinatario.",
    recipientNameError: "Inserisci il nome del destinatario.",
  },
  por: {
    eyebrow: "CARTÃO PRESENTE DIGITAL WALL BED KING",
    title: "Ofereça Mais Espaço",
    subtitle:
      "A forma mais elegante de oferecer mobiliário inteligente. Entrega digital por e-mail, sem validade e acumulável com promoções e cupões.",
    selectAmount: "1. Selecione o valor",
    deliveryModeTitle: "2. Método de entrega",
    sendToRecipient: "Enviar diretamente ao destinatário",
    sendToRecipientDesc: "Enviamos o cartão presente digital diretamente por e-mail após o pagamento.",
    sendToSelf: "Enviar para o meu e-mail",
    sendToSelfDesc: "Receba o cartão para reencaminhar ou imprimir.",
    detailsTitle: "3. Personalize o presente",
    recipientName: "Nome do destinatário",
    recipientNamePh: "ex. Sofia Silva",
    recipientEmail: "E-mail do destinatário",
    recipientEmailPh: "sofia@exemplo.pt",
    senderName: "O seu nome (De)",
    senderNamePh: "ex. João",
    messageLabel: "Mensagem pessoal (Opcional)",
    messagePh: "Muitas felicidades na nova casa...",
    quantity: "Quantidade",
    addToCart: "Adicionar ao carrinho",
    addedFeedback: "Adicionado ao carrinho",
    neverExpires: "Sem validade",
    neverExpiresDesc: "Nunca expira e sem taxas ocultas.",
    stackable: "Acumulável com promoções",
    stackableDesc: "Válido em conjunto com campanhas e códigos promocionais.",
    partialBalance: "Saldo mantido no cartão",
    partialBalanceDesc: "O saldo não utilizado mantém-se no código para encomendas futuras.",
    instantEmail: "Entrega digital imediata",
    instantEmailDesc: "Envio gratuito por e-mail logo após a confirmação do pagamento.",
    currencyNote: "Emitido em EUR (€) para a loja da UE.",
    balanceTitle: "Já tem um Cartão Presente?",
    balanceSubtitle: "Introduza o código abaixo para consultar o saldo ou aplicá-lo ao carrinho.",
    balancePlaceholder: "WBK-XXXX-XXXX-XXXX",
    checkBalance: "Consultar saldo",
    applyToCart: "Aplicar ao carrinho",
    remainingBalance: "Saldo disponível",
    originalValue: "Valor original",
    statusActive: "Ativo • Sem validade",
    emailRequiredError: "Por favor, introduza um endereço de e-mail válido.",
    recipientNameError: "Por favor, introduza o nome do destinatário.",
  },
};

export default function GiftCardsPage() {
  const { locale, localizedHref } = useLocale();
  const { isAdmin, loading: authLoading } = useAuth();
  const { addItem, applyGiftCard, openCart, giftCardsConfig } = useCart();

  const normLocale = String(locale || "en").toLowerCase();
  const copy = GIFT_PAGE_I18N[normLocale] || GIFT_PAGE_I18N.en;
  const currency = getCurrencyForLocale(normLocale);
  const symbol = getCurrencySymbol(currency);

  const [configState, setConfigState] = useState({
    loaded: false,
    storefront_mode: giftCardsConfig?.storefront_mode || "admin_only",
    denominations: giftCardsConfig?.denominations || GIFT_CARD_DENOMINATIONS,
  });

  useEffect(() => {
    let active = true;
    fetch(`/api/gift-cards/config?_t=${Date.now()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setConfigState({
          loaded: true,
          storefront_mode: data?.config?.storefront_mode || "admin_only",
          denominations:
            Array.isArray(data?.config?.denominations) && data.config.denominations.length > 0
              ? data.config.denominations
              : GIFT_CARD_DENOMINATIONS,
        });
      })
      .catch(() => {
        if (active) setConfigState((prev) => ({ ...prev, loaded: true }));
      });
    return () => {
      active = false;
    };
  }, []);

  const denominations = useMemo(
    () =>
      configState.denominations?.length > 0
        ? configState.denominations
        : GIFT_CARD_DENOMINATIONS,
    [configState.denominations]
  );

  // Builder state
  const [selectedAmount, setSelectedAmount] = useState(200);
  const [deliveryMode, setDeliveryMode] = useState("recipient"); // "recipient" | "self"
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [formError, setFormError] = useState("");
  const [justAdded, setJustAdded] = useState(false);

  // Balance checker state
  const [lookupCode, setLookupCode] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [lookupResult, setLookupResult] = useState(null);
  const [appliedToCartMsg, setAppliedToCartMsg] = useState("");

  const isLive = configState.storefront_mode === "live";
  const isAllowed = isLive || Boolean(isAdmin);

  // Loading gate while verifying visibility & admin status
  if (!configState.loaded || authLoading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-wbk-white font-poppins">
        <IconLoader2 size={24} className="animate-spin text-wbk-gold" />
      </div>
    );
  }

  // STRICT ADMIN-ONLY GATE: public visitors see standard 404 until published live
  if (!isAllowed) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-wbk-white font-poppins px-6 py-24">
        <div className="max-w-md text-center space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-wbk-brown">
            404
          </p>
          <h1 className="font-new-york text-3xl sm:text-4xl text-wbk-black">
            Page Not Found
          </h1>
          <p className="text-xs text-wbk-brown leading-relaxed">
            The page you are looking for is currently unavailable or has moved.
          </p>
          <div className="pt-3">
            <Link
              href={localizedHref("/products")}
              className="inline-flex items-center gap-2 px-7 py-3 bg-wbk-black text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-wbk-green hover:text-wbk-black transition-colors"
            >
              <span>Explore Our Collection</span>
              <IconArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleAddToCart = (e) => {
    e.preventDefault();
    setFormError("");

    if (deliveryMode === "recipient") {
      if (!recipientName.trim()) {
        setFormError(copy.recipientNameError);
        return;
      }
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail.trim());
      if (!emailOk) {
        setFormError(copy.emailRequiredError);
        return;
      }
    }

    const cartItem = buildGiftCardCartItem({
      amount: selectedAmount,
      currency,
      locale: normLocale,
      deliveryMode,
      recipientName: deliveryMode === "recipient" ? recipientName : "",
      recipientEmail: deliveryMode === "recipient" ? recipientEmail : "",
      senderName,
      message,
      quantity,
    });

    addItem(cartItem, quantity, true);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2500);
  };

  const handleCheckBalance = async (e) => {
    e.preventDefault();
    setLookupError("");
    setLookupResult(null);
    setAppliedToCartMsg("");

    if (!lookupCode.trim()) return;
    setLookupLoading(true);
    try {
      const res = await fetch("/api/gift-cards/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: lookupCode.trim(),
          currency,
          locale: normLocale,
        }),
      });
      const data = await res.json();
      if (data?.valid && data?.giftCard) {
        setLookupResult(data.giftCard);
      } else {
        setLookupError(data?.error || "Gift card not found.");
      }
    } catch {
      setLookupError("Could not check gift card balance. Please try again.");
    } finally {
      setLookupLoading(false);
    }
  };

  const handleApplyLookupToCart = async () => {
    if (!lookupResult?.code) return;
    const ok = await applyGiftCard(lookupResult.code);
    if (ok) {
      setAppliedToCartMsg("Gift card applied to your cart!");
      openCart();
    }
  };

  return (
    <div className="bg-wbk-white min-h-screen font-poppins pb-24">
      {/* Admin-Only Preview Banner */}
      {!isLive && isAdmin && (
        <div className="bg-amber-50 border-b border-amber-300 text-amber-950 px-4 py-3">
          <Container className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <IconShieldLock size={16} className="text-amber-700 shrink-0" />
              <span className="font-semibold uppercase tracking-wider">
                Admin Preview Only
              </span>
              <span className="text-amber-900/80">
                — This page and gift card checkout fields are completely hidden from regular visitors until you switch to Live in Admin.
              </span>
            </div>
            <Link
              href="/admin/gift-cards"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-amber-900 text-white text-[11px] font-semibold uppercase tracking-wider rounded-full hover:bg-black transition-colors"
            >
              <span>Manage in Admin</span>
              <IconArrowRight size={13} />
            </Link>
          </Container>
        </div>
      )}

      {/* Editorial Header */}
      <section className="bg-[#FAF8F5] border-b border-wbk-lightgrey/60 py-12 sm:py-16">
        <Container>
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-gold mb-3">
              <IconGift size={15} />
              <span>{copy.eyebrow}</span>
            </span>
            <h1 className="font-new-york text-3xl sm:text-5xl text-wbk-black leading-tight">
              {copy.title}
            </h1>
            <p className="mt-4 text-sm text-wbk-brown leading-relaxed">
              {copy.subtitle}
            </p>
          </div>
        </Container>
      </section>

      {/* Main Configurator Split */}
      <Container className="pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT: Live Luxury Black & Gold Card Visual (Sticky) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <div className="relative bg-gradient-to-br from-[#111111] via-[#211E19] to-[#0D0D0D] text-white p-7 sm:p-9 border border-[#C5A059]/70 shadow-2xl overflow-hidden">
              {/* Subtle gold corner framing */}
              <div className="absolute top-3 left-3 w-5 h-5 border-t border-l border-[#C5A059]/60 pointer-events-none" />
              <div className="absolute bottom-3 right-3 w-5 h-5 border-b border-r border-[#C5A059]/60 pointer-events-none" />

              <div className="flex items-center justify-between text-[10px] tracking-[0.25em] uppercase text-[#C5A059] font-semibold">
                <span>WALL BED KING</span>
                <span>DIGITAL GIFT CARD • {currency}</span>
              </div>

              <div className="mt-10 mb-8">
                <div className="text-[10px] uppercase tracking-[0.2em] text-white/50 mb-1">
                  Gift Value
                </div>
                <div className="font-new-york text-5xl sm:text-6xl text-white tracking-tight">
                  {formatGiftCardMoney(selectedAmount, currency)}
                </div>
              </div>

              {/* Dynamic Personalization Preview */}
              <div className="border-t border-white/15 pt-5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white/50 uppercase tracking-wider text-[10px]">
                    {deliveryMode === "recipient" ? "To" : "Delivery"}
                  </span>
                  <span className="font-medium text-white truncate max-w-[220px]">
                    {deliveryMode === "recipient"
                      ? recipientName.trim() || "Recipient Name"
                      : "Sent to Your Email"}
                  </span>
                </div>
                {senderName.trim() && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/50 uppercase tracking-wider text-[10px]">
                      From
                    </span>
                    <span className="font-medium text-[#E5C98B] truncate max-w-[220px]">
                      {senderName.trim()}
                    </span>
                  </div>
                )}
                {message.trim() && (
                  <p className="pt-2 text-[11px] italic text-white/75 leading-relaxed line-clamp-3 border-t border-white/10">
                    “{message.trim()}”
                  </p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[10px] text-white/60 uppercase tracking-[0.16em]">
                <span className="inline-flex items-center gap-1.5 text-[#C5A059]">
                  <IconInfinity size={13} />
                  {copy.neverExpires}
                </span>
                <span className="font-mono">WBK-••••-••••-••••</span>
              </div>
            </div>

            {/* Key Guarantees Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  icon: IconInfinity,
                  title: copy.neverExpires,
                  desc: copy.neverExpiresDesc,
                },
                {
                  icon: IconTag,
                  title: copy.stackable,
                  desc: copy.stackableDesc,
                },
                {
                  icon: IconWallet,
                  title: copy.partialBalance,
                  desc: copy.partialBalanceDesc,
                },
                {
                  icon: IconMail,
                  title: copy.instantEmail,
                  desc: copy.instantEmailDesc,
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="p-4 bg-[#FAF8F5] border border-wbk-lightgrey/60 space-y-1"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-wbk-black">
                      <Icon size={15} className="text-wbk-gold shrink-0" />
                      <span>{feat.title}</span>
                    </div>
                    <p className="text-[11px] text-wbk-brown leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Interactive Gift Card Purchase Form */}
          <form onSubmit={handleAddToCart} className="lg:col-span-7 space-y-8">
            {/* Step 1: Denomination */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-poppins text-xs font-semibold uppercase tracking-[0.16em] text-wbk-black">
                  {copy.selectAmount}
                </h2>
                <span className="text-[11px] text-wbk-brown">
                  {copy.currencyNote}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {denominations.map((val) => {
                  const active = selectedAmount === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSelectedAmount(val)}
                      className={`py-5 px-4 border text-center transition-all cursor-pointer ${
                        active
                          ? "border-wbk-black bg-wbk-black text-white shadow-md"
                          : "border-wbk-lightgrey bg-white text-wbk-black hover:border-wbk-black"
                      }`}
                    >
                      <span className="block font-new-york text-2xl sm:text-3xl">
                        {symbol}
                        {val}
                      </span>
                      <span
                        className={`block text-[10px] uppercase tracking-widest mt-1 ${
                          active ? "text-[#C5A059]" : "text-wbk-brown"
                        }`}
                      >
                        {currency}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Delivery Mode */}
            <div className="space-y-3">
              <h2 className="font-poppins text-xs font-semibold uppercase tracking-[0.16em] text-wbk-black">
                {copy.deliveryModeTitle}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMode("recipient")}
                  className={`p-4 border text-left transition-all cursor-pointer ${
                    deliveryMode === "recipient"
                      ? "border-wbk-black bg-[#FAF8F5]"
                      : "border-wbk-lightgrey bg-white hover:border-wbk-brown"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-wbk-black flex items-center gap-2">
                      <IconMail size={15} className="text-wbk-gold" />
                      {copy.sendToRecipient}
                    </span>
                    {deliveryMode === "recipient" && (
                      <IconCheck size={15} className="text-wbk-green shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-wbk-brown leading-relaxed">
                    {copy.sendToRecipientDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMode("self")}
                  className={`p-4 border text-left transition-all cursor-pointer ${
                    deliveryMode === "self"
                      ? "border-wbk-black bg-[#FAF8F5]"
                      : "border-wbk-lightgrey bg-white hover:border-wbk-brown"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-wbk-black flex items-center gap-2">
                      <IconUser size={15} className="text-wbk-gold" />
                      {copy.sendToSelf}
                    </span>
                    {deliveryMode === "self" && (
                      <IconCheck size={15} className="text-wbk-green shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-wbk-brown leading-relaxed">
                    {copy.sendToSelfDesc}
                  </p>
                </button>
              </div>
            </div>

            {/* Step 3: Recipient & Personalization Details */}
            <div className="space-y-4 p-6 bg-[#FAF8F5] border border-wbk-lightgrey/70">
              <h2 className="font-poppins text-xs font-semibold uppercase tracking-[0.16em] text-wbk-black">
                {copy.detailsTitle}
              </h2>

              {deliveryMode === "recipient" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="gc-recipient-name"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-wbk-black"
                    >
                      {copy.recipientName} *
                    </label>
                    <input
                      id="gc-recipient-name"
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder={copy.recipientNamePh}
                      required
                      className="w-full px-3.5 py-2.5 text-xs bg-white border border-wbk-lightgrey focus:outline-none focus:border-wbk-black"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="gc-recipient-email"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-wbk-black"
                    >
                      {copy.recipientEmail} *
                    </label>
                    <input
                      id="gc-recipient-email"
                      type="email"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      placeholder={copy.recipientEmailPh}
                      required
                      className="w-full px-3.5 py-2.5 text-xs bg-white border border-wbk-lightgrey focus:outline-none focus:border-wbk-black"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="gc-sender-name"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-wbk-black"
                >
                  {copy.senderName}
                </label>
                <input
                  id="gc-sender-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder={copy.senderNamePh}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-wbk-lightgrey focus:outline-none focus:border-wbk-black"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="gc-message"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-wbk-black"
                  >
                    {copy.messageLabel}
                  </label>
                  <span className="text-[10px] text-wbk-brown">
                    {message.length}/400
                  </span>
                </div>
                <textarea
                  id="gc-message"
                  rows={3}
                  maxLength={400}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={copy.messagePh}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-wbk-lightgrey focus:outline-none focus:border-wbk-black resize-none"
                />
              </div>
            </div>

            {formError && (
              <div className="flex items-center gap-2 p-3.5 bg-red-50 border border-red-200 text-xs text-red-700">
                <IconAlertCircle size={16} className="shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Quantity & Add to Cart CTA */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <div className="inline-flex items-center justify-between border border-wbk-lightgrey bg-white px-2 h-12 sm:w-32 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 flex items-center justify-center text-wbk-brown hover:text-wbk-black cursor-pointer font-semibold"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="text-xs font-semibold text-wbk-black">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="w-8 h-8 flex items-center justify-center text-wbk-brown hover:text-wbk-black cursor-pointer font-semibold"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="submit"
                className="flex-1 h-12 px-8 bg-wbk-black text-white hover:bg-wbk-green hover:text-wbk-black text-xs font-semibold uppercase tracking-[0.16em] transition-colors rounded-full flex items-center justify-center gap-2.5 shadow-md cursor-pointer"
              >
                {justAdded ? (
                  <>
                    <IconCheck size={16} />
                    <span>{copy.addedFeedback}</span>
                  </>
                ) : (
                  <>
                    <IconGift size={16} />
                    <span>
                      {copy.addToCart} —{" "}
                      {formatGiftCardMoney(selectedAmount * quantity, currency)}
                    </span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-wbk-brown pt-1">
              <IconLock size={13} className="text-wbk-green shrink-0" />
              <span>
                Gift cards are not eligible for promo code discounts at purchase, and are redeemed at full face value on any future order.
              </span>
            </div>
          </form>
        </div>

        {/* Balance Lookup Section */}
        <section className="mt-20 pt-14 border-t border-wbk-lightgrey">
          <div className="max-w-2xl mx-auto bg-[#FAF8F5] border border-wbk-lightgrey p-7 sm:p-10 space-y-6">
            <div className="text-center space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-wbk-gold">
                <IconSparkles size={14} />
                <span>Balance Check</span>
              </span>
              <h2 className="font-new-york text-2xl sm:text-3xl text-wbk-black">
                {copy.balanceTitle}
              </h2>
              <p className="text-xs text-wbk-brown">{copy.balanceSubtitle}</p>
            </div>

            <form
              onSubmit={handleCheckBalance}
              className="flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder={copy.balancePlaceholder}
                className="flex-1 px-4 py-3 text-xs font-mono uppercase bg-white border border-wbk-lightgrey focus:outline-none focus:border-wbk-black"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="px-7 py-3 bg-wbk-black text-white hover:bg-wbk-green hover:text-wbk-black text-xs font-semibold uppercase tracking-[0.14em] rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {lookupLoading ? (
                  <IconLoader2 size={15} className="animate-spin" />
                ) : (
                  <IconSearch size={15} />
                )}
                <span>{copy.checkBalance}</span>
              </button>
            </form>

            {lookupError && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <IconAlertCircle size={15} className="shrink-0" />
                <span>{lookupError}</span>
              </div>
            )}

            {lookupResult && (
              <div className="p-5 bg-white border border-wbk-gold/60 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-wbk-brown">
                      {copy.remainingBalance}
                    </div>
                    <div className="font-new-york text-3xl text-wbk-black">
                      {formatGiftCardMoney(
                        lookupResult.remaining_balance,
                        lookupResult.currency
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-xs font-bold text-wbk-black">
                      {lookupResult.code}
                    </div>
                    <div className="text-[11px] text-wbk-green font-medium">
                      {copy.statusActive}
                    </div>
                    <div className="text-[10px] text-wbk-brown mt-0.5">
                      {copy.originalValue}:{" "}
                      {formatGiftCardMoney(
                        lookupResult.initial_balance,
                        lookupResult.currency
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-wbk-lightgrey/60">
                  {appliedToCartMsg ? (
                    <span className="text-xs font-semibold text-wbk-green flex items-center gap-1.5">
                      <IconCheck size={15} />
                      {appliedToCartMsg}
                    </span>
                  ) : (
                    <span className="text-[11px] text-wbk-brown">
                      Ready to redeem on any order in {lookupResult.currency}.
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleApplyLookupToCart}
                    className="px-5 py-2 bg-wbk-black text-white hover:bg-wbk-green hover:text-wbk-black text-[11px] font-semibold uppercase tracking-wider rounded-full transition-colors cursor-pointer"
                  >
                    {copy.applyToCart}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </Container>
    </div>
  );
}
