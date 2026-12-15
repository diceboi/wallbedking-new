"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  IconCopy,
  IconCheck,
  IconLink,
  IconSparkles,
  IconArrowRight,
  IconEdit,
  IconClick,
  IconShoppingBag,
  IconPercentage,
  IconCoin,
} from "@tabler/icons-react";
import { Container } from "@/components/ui/Container";
import { DEMO_CURRENCIES, AUDIENCE_STEPS } from "./creatorsData";

const CURRENCY_META = {
  GBP: {
    domain: "https://wallbedking.co.uk/en?ref=CREATOR10",
    sales: "GBP 24,000",
    sym: "GBP ",
    orders: [
      { id: "WBK-4821", date: "14 Dec 2026", status: "return_window", net: "1,850", comm: "92.50" },
      { id: "WBK-4796", date: "08 Dec 2026", status: "payable", net: "2,400", comm: "120.00" },
      { id: "WBK-4712", date: "22 Nov 2026", status: "paid", net: "1,950", comm: "97.50" },
    ],
  },
  EUR: {
    domain: "https://wallbedking.com/de?ref=CREATOR10",
    sales: "EUR 28,000",
    sym: "EUR ",
    orders: [
      { id: "WBK-4821", date: "14 Dec 2026", status: "return_window", net: "2,150", comm: "107.50" },
      { id: "WBK-4796", date: "08 Dec 2026", status: "payable", net: "2,800", comm: "140.00" },
      { id: "WBK-4712", date: "22 Nov 2026", status: "paid", net: "2,280", comm: "114.00" },
    ],
  },
  USD: {
    domain: "https://wallbedking.com/us?ref=CREATOR10",
    sales: "USD 30,400",
    sym: "USD ",
    orders: [
      { id: "WBK-4821", date: "14 Dec 2026", status: "return_window", net: "2,340", comm: "117.00" },
      { id: "WBK-4796", date: "08 Dec 2026", status: "payable", net: "3,040", comm: "152.00" },
      { id: "WBK-4712", date: "22 Nov 2026", status: "paid", net: "2,480", comm: "124.00" },
    ],
  },
};

export function InteractiveDemos() {
  const [currency, setCurrency] = useState("GBP");
  const [copiedKey, setCopiedKey] = useState(null);
  const demo = DEMO_CURRENCIES[currency];
  const meta = CURRENCY_META[currency];

  const handleCopy = (key, text) => {
    try {
      navigator.clipboard?.writeText(text);
    } catch {}
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const [activeStep, setActiveStep] = useState(1);
  const [previewName, setPreviewName] = useState("Anna Smith");
  const [previewHandle, setPreviewHandle] = useState("@annasmith");

  const safeName = previewName.trim() || "Anna Smith";
  const safeHandle = previewHandle.trim()
    ? previewHandle.trim().startsWith("@")
      ? previewHandle.trim()
      : `@${previewHandle.trim()}`
    : "@annasmith";
  const refSlug =
    safeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "anna-smith";

  return (
    <>
      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 9 (PDF Page 10) — YOUR CONTENT. YOUR BUSINESS.
          Matches the real Wall Bed King Influencer Portal UI
      ═══════════════════════════════════════════════════════════════ */}
      <section id="dashboard" className="relative bg-[#FBF9F8] py-24 sm:py-32">
        <Container>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7 }}
              className="max-w-2xl"
            >
              <span className="font-poppins text-[11px] font-semibold tracking-[0.24em] text-[#A5988E] uppercase">
                Creator Portal
              </span>
              <h2 className="mt-4 font-new-york text-4xl leading-[1.06] font-normal tracking-tight text-[#090A0A] sm:text-5xl lg:text-6xl">
                Your content.{" "}
                <span className="italic text-[#A5988E]">Your business.</span>
              </h2>
              <p className="mt-4 font-poppins text-base text-[#090A0A]/70">
                A dedicated creator view for links, performance and commission
                status.
              </p>
            </motion.div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#D2AA7C]/50 bg-[#FAF5EA] px-4 py-1.5 font-poppins text-[10px] font-semibold tracking-[0.2em] text-[#090A0A] uppercase">
                Illustrative Demo
              </span>
              <span className="rounded-full border border-[#E4E0DE] bg-white px-4 py-1.5 font-poppins text-[10px] font-semibold tracking-[0.2em] text-[#090A0A]/70 uppercase">
                Default 30-Day Attribution
              </span>

              {/* Currency Switcher */}
              <div className="inline-flex items-center gap-0.5 rounded-full border border-[#E4E0DE] bg-white p-0.5">
                {Object.keys(DEMO_CURRENCIES).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setCurrency(curr)}
                    className={`rounded-full px-3 py-1 font-poppins text-[10px] font-semibold tracking-[0.12em] transition-all cursor-pointer ${
                      currency === curr
                        ? "bg-[#090A0A] text-white"
                        : "text-[#090A0A]/60 hover:text-[#090A0A]"
                    }`}
                  >
                    {curr}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Authentic Wall Bed King Influencer Portal Card */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.75 }}
            className="mt-10 overflow-hidden rounded-xl border border-[#E4E0DE] bg-white shadow-[0_20px_60px_rgba(9,10,10,0.05)]"
          >
            {/* 1. Campaign Header & Share Bar (exact InfluencerPortalTab layout) */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#E4E0DE] bg-[#FBF9F8] p-5 md:flex-row md:items-center sm:px-6">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#D2AA7C] bg-[#FAF5EA] font-new-york text-lg text-[#090A0A]">
                  A
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-base font-bold text-[#090A0A]">
                      CREATOR10
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-poppins text-[10px] font-bold text-emerald-800 uppercase">
                      Active
                    </span>
                    <span className="bg-[#090A0A] px-2 py-0.5 font-poppins text-[10px] font-bold text-[#D2AA7C] uppercase">
                      Customer: 10% OFF
                    </span>
                    <span className="bg-amber-100 px-2 py-0.5 font-poppins text-[10px] font-bold text-amber-900 uppercase">
                      Commission: 5%
                    </span>
                  </div>
                  <div className="mt-1 font-poppins text-xs text-[#A5988E]">
                    Anna Smith (@annasmith)
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy("code", "CREATOR10")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E4E0DE] bg-white px-4 py-2 font-poppins text-xs font-semibold text-[#090A0A] transition-colors hover:border-[#090A0A]"
                >
                  {copiedKey === "code" ? (
                    <IconCheck size={14} className="text-emerald-600" />
                  ) : (
                    <IconCopy size={14} />
                  )}
                  <span>{copiedKey === "code" ? "Code Copied" : "Copy Code"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy("link", meta.domain)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#090A0A] px-4 py-2 font-poppins text-xs font-semibold text-white transition-colors hover:bg-[#A3A48C]"
                >
                  {copiedKey === "link" ? (
                    <IconCheck size={14} />
                  ) : (
                    <IconLink size={14} />
                  )}
                  <span>
                    {copiedKey === "link"
                      ? "Affiliate Link Copied!"
                      : "Copy Affiliate Link"}
                  </span>
                </button>
              </div>
            </div>

            {/* 2. Shareable URL Strip */}
            <div className="flex items-center justify-between gap-2 border-b border-[#E4E0DE]/60 bg-[#F4F2F0]/60 px-5 py-2.5 text-[11px] sm:px-6">
              <span className="truncate font-mono text-[#090A0A]">
                {meta.domain}
              </span>
              <span className="hidden shrink-0 font-poppins text-[#A5988E] sm:inline">
                30-day attribution
              </span>
            </div>

            {/* 3. 4-Column Divided KPI Strip */}
            <div className="grid grid-cols-2 divide-y divide-[#E4E0DE]/70 border-b border-[#E4E0DE] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="p-5">
                <div className="flex items-center gap-1.5 font-poppins text-[11px] text-[#A5988E]">
                  <IconClick size={14} className="text-[#D2AA7C]" />
                  <span>Link Clicks</span>
                </div>
                <div className="mt-1.5 font-poppins text-2xl font-bold text-[#090A0A]">
                  2,840
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-1.5 font-poppins text-[11px] text-[#A5988E]">
                  <IconShoppingBag size={14} className="text-[#D2AA7C]" />
                  <span>Orders</span>
                </div>
                <div className="mt-1.5 font-poppins text-2xl font-bold text-[#090A0A]">
                  24
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-1.5 font-poppins text-[11px] text-[#A5988E]">
                  <IconPercentage size={14} className="text-[#D2AA7C]" />
                  <span>Conversion Rate</span>
                </div>
                <div className="mt-1.5 font-poppins text-2xl font-bold text-[#090A0A]">
                  0.85%
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-1.5 font-poppins text-[11px] text-[#A5988E]">
                  <IconCoin size={14} className="text-emerald-700" />
                  <span>Total Commission</span>
                </div>
                <motion.div
                  key={demo.totalCommission}
                  initial={{ opacity: 0.4, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-1.5 font-poppins text-xl font-bold text-emerald-800"
                >
                  {demo.totalCommission}
                </motion.div>
                <div className="mt-0.5 font-poppins text-[10px] text-[#A5988E]">
                  Sales: {meta.sales}
                </div>
              </div>
            </div>

            {/* 4. Commission Breakdown Bar (In 30-day return window / Cleared / Paid Out) */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 border-b border-[#E4E0DE] bg-[#FAF8F5] px-5 py-3.5 font-poppins text-xs sm:px-6">
              <span className="text-[#A5988E]">
                In 30-day return window:{" "}
                <strong className="font-semibold text-amber-800">
                  {demo.pending}
                </strong>
              </span>
              <span className="text-[#A5988E]">
                Cleared / Payable:{" "}
                <strong className="font-semibold text-emerald-800">
                  {demo.payable}
                </strong>
              </span>
              <span className="text-[#A5988E]">
                Paid Out:{" "}
                <strong className="font-semibold text-[#090A0A]">
                  {demo.paid}
                </strong>
              </span>
            </div>

            {/* 5. Recent Attributed Orders Table (matching InfluencerPortalTab) */}
            <div className="p-5 sm:p-6">
              <h3 className="mb-3 font-new-york text-xs font-normal tracking-wider text-[#090A0A] uppercase">
                Recent Attributed Orders (24)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-poppins text-xs">
                  <thead className="border-b border-[#E4E0DE] text-[10px] tracking-wider text-[#A5988E] uppercase">
                    <tr>
                      <th className="py-2 pr-3 font-medium">Order</th>
                      <th className="px-3 py-2 font-medium">Date</th>
                      <th className="px-3 py-2 font-medium">Status</th>
                      <th className="px-3 py-2 text-right font-medium">
                        Net Sale
                      </th>
                      <th className="py-2 pl-3 text-right font-medium">
                        Commission
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E0DE]/50">
                    {meta.orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="py-2.5 pr-3 font-mono font-semibold text-[#090A0A]">
                          #{ord.id}
                        </td>
                        <td className="px-3 py-2.5 text-[#A5988E]">
                          {ord.date}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              ord.status === "payable"
                                ? "bg-emerald-100 text-emerald-800"
                                : ord.status === "return_window"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-[#F4F2F0] text-[#090A0A]"
                            }`}
                          >
                            {ord.status === "payable"
                              ? "Payable"
                              : ord.status === "return_window"
                                ? "Return Window"
                                : "Paid"}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right text-[#090A0A]">
                          {meta.sym}
                          {ord.net}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-semibold text-emerald-800">
                          {meta.sym}
                          {ord.comm}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>

          <p className="mt-4 font-poppins text-xs text-[#A5988E]">
            Illustrative demo data. Campaign terms, eligibility and payout
            timing are agreed separately. Default attribution window: 30 days.
          </p>
        </Container>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 10 (PDF Page 11) — YOUR AUDIENCE. THEIR EXCLUSIVE OFFER.
      ═══════════════════════════════════════════════════════════════ */}
      <section id="audience" className="relative bg-[#FBF9F8] py-24 sm:py-32">
        <Container>
          <div className="max-w-2xl">
            <span className="font-poppins text-[11px] font-semibold tracking-[0.24em] text-[#A5988E] uppercase">
              Follower Arrival Experience
            </span>
            <h2 className="mt-4 font-new-york text-4xl leading-[1.06] font-normal tracking-tight text-[#090A0A] sm:text-5xl lg:text-6xl">
              Your audience.{" "}
              <span className="italic text-[#A5988E]">
                Their exclusive offer.
              </span>
            </h2>
            <p className="mt-4 font-poppins text-base text-[#090A0A]/70">
              A personalised arrival experience that connects your
              recommendation to the shop.
            </p>
          </div>

          <div className="mt-12 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: 4 Interactive Steps */}
            <div className="space-y-3 lg:col-span-5">
              {AUDIENCE_STEPS.map((step, idx) => {
                const active = activeStep === idx;
                return (
                  <button
                    key={step.number}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-300 ${
                      active
                        ? "border-[#D2AA7C] bg-white shadow-[0_14px_38px_rgba(9,10,10,0.05)]"
                        : "border-[#E4E0DE] bg-white/55 hover:bg-white"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-new-york text-base transition-colors ${
                        active
                          ? "bg-[#FAF5EA] text-[#090A0A] ring-1 ring-[#D2AA7C]"
                          : "bg-[#F4F2F0] text-[#A5988E]"
                      }`}
                    >
                      {step.number}
                    </span>
                    <div>
                      <h3 className="font-new-york text-xl font-normal text-[#090A0A]">
                        {step.title}
                      </h3>
                      <p className="mt-1 font-poppins text-xs leading-relaxed text-[#090A0A]/70 sm:text-sm">
                        {step.description}
                      </p>
                    </div>
                  </button>
                );
              })}

              <div className="pt-4">
                <p className="font-new-york text-2xl italic text-[#A5988E]">
                  Create. Share. Earn. Grow.
                </p>
                <p className="mt-2 font-poppins text-xs text-[#A5988E]">
                  Eligibility, discount and commission terms vary by campaign,
                  product and market.
                </p>
              </div>
            </div>

            {/* Right: Live Interactive Light Browser Mockup */}
            <div className="lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[#E4E0DE] bg-white px-4 py-3">
                <span className="inline-flex items-center gap-1.5 font-poppins text-[10px] font-semibold tracking-[0.18em] text-[#A5988E] uppercase">
                  <IconEdit size={14} className="text-[#D2AA7C]" />
                  Preview your own welcome:
                </span>
                <input
                  type="text"
                  value={previewName}
                  onChange={(e) => setPreviewName(e.target.value)}
                  placeholder="Your name"
                  aria-label="Preview creator name"
                  className="w-36 rounded-lg border border-[#E4E0DE] bg-[#FBF9F8] px-3 py-1.5 font-poppins text-xs text-[#090A0A] outline-none focus:border-[#D2AA7C]"
                />
                <input
                  type="text"
                  value={previewHandle}
                  onChange={(e) => setPreviewHandle(e.target.value)}
                  placeholder="@yourhandle"
                  aria-label="Preview creator handle"
                  className="w-36 rounded-lg border border-[#E4E0DE] bg-[#FBF9F8] px-3 py-1.5 font-poppins text-xs text-[#090A0A] outline-none focus:border-[#D2AA7C]"
                />
              </div>

              <div className="overflow-hidden rounded-3xl border border-[#E4E0DE] bg-white shadow-[0_24px_70px_rgba(9,10,10,0.07)]">
                {/* Browser Chrome */}
                <div className="flex items-center gap-3 border-b border-[#E4E0DE] bg-[#F4F2F0] px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D5CFC9]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D5CFC9]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D5CFC9]" />
                  </div>
                  <div
                    className={`flex-1 truncate rounded-full border px-4 py-1.5 font-poppins text-xs transition-all ${
                      activeStep === 0
                        ? "border-[#D2AA7C] bg-white font-semibold text-[#090A0A] ring-2 ring-[#D2AA7C]/25"
                        : "border-[#E4E0DE] bg-white/85 text-[#090A0A]/75"
                    }`}
                  >
                    wallbedking.com/?ref={refSlug}
                  </div>
                </div>

                {/* Bright Airy Storefront Canvas */}
                <div className="relative min-h-[380px] overflow-hidden bg-[#F4F2F0] p-6 sm:p-8">
                  <Image
                    src="/images/trade-pro/14.webp"
                    alt="Wall Bed King storefront background"
                    fill
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    className="object-cover object-center opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#FBF9F8]/92 via-[#FBF9F8]/65 to-[#FBF9F8]/55" />

                  <div className="relative z-10 grid items-center gap-6 md:grid-cols-12">
                    <div className="text-[#090A0A] md:col-span-6">
                      <span className="font-poppins text-[10px] font-semibold tracking-[0.24em] text-[#A5988E] uppercase">
                        Wall Bed King
                      </span>
                      <h4 className="mt-2 font-new-york text-3xl leading-tight font-normal sm:text-4xl">
                        Transform your space
                      </h4>
                      <p className="mt-2 font-poppins text-xs leading-relaxed text-[#090A0A]/75">
                        Multifunctional furniture for modern living.
                      </p>
                    </div>

                    <motion.div
                      animate={{
                        scale: activeStep === 1 || activeStep === 2 ? 1.02 : 1,
                      }}
                      transition={{ duration: 0.3 }}
                      className="rounded-2xl border border-[#D2AA7C]/60 bg-white/95 p-5 text-[#090A0A] shadow-xl backdrop-blur-md md:col-span-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="rounded-full bg-[#FAF5EA] px-2.5 py-0.5 font-poppins text-[9px] font-semibold tracking-[0.18em] text-[#090A0A] uppercase ring-1 ring-[#D2AA7C]/40">
                          Illustrative Welcome
                        </span>
                        <span className="font-poppins text-[9px] font-semibold tracking-[0.16em] text-[#8C9074] uppercase">
                          Partner Link Recognised
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FAF5EA] font-new-york text-lg text-[#D2AA7C] ring-1 ring-[#D2AA7C]/50">
                          {safeName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-new-york text-lg leading-tight font-normal text-[#090A0A]">
                            Welcome from {safeName}
                          </p>
                          <p className="truncate font-poppins text-xs text-[#A5988E]">
                            {safeHandle}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`mt-4 rounded-xl border p-3 transition-all ${
                          activeStep === 2
                            ? "border-[#D2AA7C] bg-[#FAF5EA] ring-2 ring-[#D2AA7C]/25"
                            : "border-[#E4E0DE] bg-[#FBF9F8]"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <IconSparkles size={13} className="text-[#D2AA7C]" />
                          <span className="font-poppins text-[9px] font-bold tracking-[0.18em] text-[#090A0A] uppercase">
                            Eligible Partner Discount
                          </span>
                        </div>
                        <p className="mt-1 font-poppins text-xs font-medium text-[#090A0A]/80">
                          Activated automatically*
                        </p>
                      </div>

                      <div className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#090A0A] px-4 py-2.5 font-poppins text-[10px] font-semibold tracking-[0.18em] text-white uppercase">
                        Explore Eligible Products
                        <IconArrowRight size={13} className="text-[#D2AA7C]" />
                      </div>

                      {activeStep === 3 && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-3 rounded-lg bg-[#A3A48C]/15 px-3 py-2 text-center font-poppins text-[10px] font-medium text-[#090A0A]"
                        >
                          Attributed order synced automatically to your creator
                          dashboard
                        </motion.div>
                      )}
                    </motion.div>
                  </div>
                </div>

                <div className="border-t border-[#E4E0DE] bg-[#FBF9F8] px-5 py-3">
                  <p className="font-poppins text-[11px] text-[#A5988E]">
                    *Illustrative mockup. Actual offer and eligibility depend on
                    agreed campaign terms.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
