"use client";

import { useState, useRef } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import {
  IconMail,
  IconSend,
  IconCheck,
  IconAlertCircle,
  IconArrowUpRight,
} from "@tabler/icons-react";
import { Container } from "@/components/ui/Container";
import { useLocale } from "@/context/LocaleContext";
import {
  FormSecurityFields,
  useFormSecurity,
} from "@/components/ui/FormSecurityFields";
import { WHO_WE_LOOK_FOR, PLATFORMS } from "./creatorsData";

const COLLAB_MODELS = [
  "Free product",
  "Commission & codes",
  "Fixed fee",
  "A mix",
];

export function AudienceAndClosing() {
  const { locale } = useLocale();
  const security = useFormSecurity();

  // Chapter 11: One-way latched scroll reveal (NEVER fades out!) + dwell delay
  const creatorsRef = useRef(null);
  const { scrollYProgress: creatorsProgress } = useScroll({
    target: creatorsRef,
    offset: ["start 0.75", "end end"],
  });
  const [lookingStep, setLookingStep] = useState(0);

  useMotionValueEvent(creatorsProgress, "change", (latest) => {
    // 1..4 = text rows, 5 = platforms strip (finish by 0.60; 0.60..1.00 = dwell delay)
    let step = 0;
    if (latest >= 0.04) step = 1;
    if (latest >= 0.16) step = 2;
    if (latest >= 0.28) step = 3;
    if (latest >= 0.42) step = 4;
    if (latest >= 0.56) step = 5;
    setLookingStep((prev) => Math.max(prev, step));
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    location: "",
    socialLinks: "",
    model: "A mix",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!form.name.trim() || !form.email.trim()) {
      setErrorMsg("Please enter your name and email address.");
      return;
    }

    if (!security.isTurnstileReady) {
      setErrorMsg(
        "Please complete the security check below before submitting."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/trade/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          location: form.location.trim(),
          partnerType: "influencer",
          socialLinks: form.socialLinks.trim(),
          contentInfo: `Preferred model: ${form.model}`,
          message: form.message.trim(),
          locale,
          ...security.getSecurityPayload(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.error || "Something went wrong. Please try again.");
        security.resetTurnstileOnly();
      } else {
        setSubmitted(true);
        security.resetSecurity();
      }
    } catch {
      setErrorMsg(
        "Network error. You can also email social@wallbedking.com directly."
      );
      security.resetTurnstileOnly();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 11 (PDF Page 12) — WHO WE'RE LOOKING FOR
          Seamless #FBF9F8 · default NewYork weight · latched reveal (NEVER fades)
      ═══════════════════════════════════════════════════════════════ */}
      <section
        id="creators"
        ref={creatorsRef}
        className="relative h-[300vh] bg-[#FBF9F8]"
      >
        <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden px-4">
          <Container className="flex flex-col items-center justify-center text-center">
            <span className="font-poppins text-[11px] font-semibold tracking-[0.26em] text-[#A5988E] uppercase">
              Who we&apos;re looking for
            </span>

            <div className="mt-10 w-full max-w-5xl space-y-6 sm:space-y-8">
              {WHO_WE_LOOK_FOR.map((row, idx) => {
                const visible = lookingStep >= idx + 1;
                return (
                  <motion.div
                    key={row.emphasis}
                    initial={{ opacity: 0, y: 36 }}
                    animate={
                      visible
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 36 }
                    }
                    transition={{
                      duration: 0.72,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-col items-center justify-center text-center sm:flex-row sm:items-baseline sm:gap-5"
                  >
                    <span className="font-poppins text-base font-light tracking-[0.05em] text-[#090A0A]/55 sm:text-xl md:text-2xl">
                      {row.prefix}
                    </span>
                    <span
                      className={`font-new-york text-4xl leading-[0.98] font-normal tracking-tight sm:text-5xl md:text-6xl lg:text-[4.4rem] ${
                        row.accent ? "text-[#D2AA7C]" : "text-[#090A0A]"
                      }`}
                    >
                      {row.emphasis}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            {/* Centered Platforms Strip (latched: stays solid once revealed!) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={
                lookingStep >= 5
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 24 }
              }
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mt-12 flex flex-wrap items-center justify-center gap-2.5"
            >
              {PLATFORMS.map((platform) => (
                <span
                  key={platform}
                  className={`rounded-full px-4 py-1.5 font-poppins text-xs font-medium ${
                    platform === "and more"
                      ? "border border-dashed border-[#D2AA7C] text-[#A5988E] italic"
                      : "border border-[#E4E0DE] bg-white text-[#090A0A]"
                  }`}
                >
                  {platform}
                </span>
              ))}
            </motion.div>
          </Container>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CHAPTER 12 (PDF Page 13) — LET'S CREATE TOGETHER (SEAMLESS #FBF9F8)
      ═══════════════════════════════════════════════════════════════ */}
      <section
        id="apply"
        className="relative overflow-hidden bg-[#FBF9F8] py-24 text-[#090A0A] sm:py-32"
      >
        <Container className="relative z-10">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D2AA7C]/50 bg-[#FAF5EA] px-4 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D2AA7C]" />
                <span className="font-poppins text-[10px] font-semibold tracking-[0.24em] text-[#090A0A] uppercase">
                  Wall Bed King Creator Team
                </span>
              </div>

              <h2 className="mt-6 font-new-york text-5xl leading-[1.03] font-normal tracking-tight text-[#090A0A] sm:text-6xl">
                Let&apos;s create{" "}
                <span className="block italic text-[#A5988E]">together.</span>
              </h2>

              <p className="mt-6 font-poppins text-sm leading-relaxed text-[#090A0A]/70 sm:text-base">
                Tell us about your channel, your space, or the product
                you&apos;d love to feature. Whether you&apos;re filming a full
                room makeover or testing a smart table in a compact studio,
                we&apos;d love to hear your idea.
              </p>

              <a
                href="mailto:social@wallbedking.com?subject=Creator%20Partnership%20Enquiry"
                className="group mt-8 flex items-center justify-between gap-4 rounded-2xl border border-[#E4E0DE] bg-white p-5 shadow-[0_12px_34px_rgba(9,10,10,0.04)] transition-all duration-300 hover:border-[#D2AA7C]"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FAF5EA] text-[#D2AA7C]">
                    <IconMail size={22} stroke={1.6} />
                  </span>
                  <div>
                    <p className="font-poppins text-[10px] font-semibold tracking-[0.2em] text-[#A5988E] uppercase">
                      Direct Email
                    </p>
                    <p className="mt-0.5 font-new-york text-xl font-normal text-[#090A0A] sm:text-2xl">
                      social@wallbedking.com
                    </p>
                  </div>
                </div>
                <IconArrowUpRight
                  size={20}
                  className="shrink-0 text-[#D2AA7C] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-[#E4E0DE] bg-white p-6 shadow-[0_22px_60px_rgba(9,10,10,0.05)] sm:p-9">
                {submitted ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#A3A48C]/20 text-[#8C9074]">
                      <IconCheck size={28} stroke={2} />
                    </div>
                    <h3 className="mt-5 font-new-york text-3xl font-normal text-[#090A0A]">
                      Application received
                    </h3>
                    <p className="mx-auto mt-3 max-w-md font-poppins text-sm leading-relaxed text-[#090A0A]/70">
                      Thank you for reaching out. Our Wall Bed King creator team
                      will review your channels and get back to you soon.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setForm({
                          name: "",
                          email: "",
                          location: "",
                          socialLinks: "",
                          model: "A mix",
                          message: "",
                        });
                      }}
                      className="mt-7 rounded-full border border-[#E4E0DE] px-6 py-2.5 font-poppins text-xs font-medium tracking-[0.16em] text-[#090A0A] uppercase transition-colors hover:border-[#D2AA7C]"
                    >
                      Submit another enquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <h3 className="font-new-york text-2xl font-normal text-[#090A0A] sm:text-3xl">
                        Apply to partner
                      </h3>
                      <p className="mt-1 font-poppins text-xs text-[#A5988E]">
                        Join 1,100+ creators who have already applied.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block font-poppins text-[11px] font-medium tracking-[0.14em] text-[#090A0A]/70 uppercase">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, name: e.target.value }))
                          }
                          placeholder="Anna Smith"
                          className="w-full rounded-xl border border-[#E4E0DE] bg-[#FBF9F8] px-4 py-3 font-poppins text-sm text-[#090A0A] placeholder-[#A5988E]/60 outline-none transition-colors focus:border-[#D2AA7C] focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block font-poppins text-[11px] font-medium tracking-[0.14em] text-[#090A0A]/70 uppercase">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, email: e.target.value }))
                          }
                          placeholder="anna@studio.com"
                          className="w-full rounded-xl border border-[#E4E0DE] bg-[#FBF9F8] px-4 py-3 font-poppins text-sm text-[#090A0A] placeholder-[#A5988E]/60 outline-none transition-colors focus:border-[#D2AA7C] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block font-poppins text-[11px] font-medium tracking-[0.14em] text-[#090A0A]/70 uppercase">
                          Country / Market
                        </label>
                        <input
                          type="text"
                          value={form.location}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, location: e.target.value }))
                          }
                          placeholder="UK, Germany, USA..."
                          className="w-full rounded-xl border border-[#E4E0DE] bg-[#FBF9F8] px-4 py-3 font-poppins text-sm text-[#090A0A] placeholder-[#A5988E]/60 outline-none transition-colors focus:border-[#D2AA7C] focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block font-poppins text-[11px] font-medium tracking-[0.14em] text-[#090A0A]/70 uppercase">
                          Channels / Handles
                        </label>
                        <input
                          type="text"
                          value={form.socialLinks}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              socialLinks: e.target.value,
                            }))
                          }
                          placeholder="@handle · Instagram, TikTok, YouTube..."
                          className="w-full rounded-xl border border-[#E4E0DE] bg-[#FBF9F8] px-4 py-3 font-poppins text-sm text-[#090A0A] placeholder-[#A5988E]/60 outline-none transition-colors focus:border-[#D2AA7C] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block font-poppins text-[11px] font-medium tracking-[0.14em] text-[#090A0A]/70 uppercase">
                        Preferred Partnership Model
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {COLLAB_MODELS.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, model: m }))}
                            className={`rounded-full px-4 py-1.5 font-poppins text-xs font-medium transition-all ${
                              form.model === m
                                ? "border border-[#D2AA7C] bg-[#FAF5EA] text-[#090A0A]"
                                : "border border-[#E4E0DE] bg-[#FBF9F8] text-[#090A0A]/70 hover:border-[#D2AA7C]/60"
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block font-poppins text-[11px] font-medium tracking-[0.14em] text-[#090A0A]/70 uppercase">
                        Content Idea or Space Details
                      </label>
                      <textarea
                        rows={3}
                        value={form.message}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, message: e.target.value }))
                        }
                        placeholder="Which product catches your eye — Morphy, Smart Tables, Sileopod or Moonchair?"
                        className="w-full resize-none rounded-xl border border-[#E4E0DE] bg-[#FBF9F8] px-4 py-3 font-poppins text-sm text-[#090A0A] placeholder-[#A5988E]/60 outline-none transition-colors focus:border-[#D2AA7C] focus:bg-white"
                      />
                    </div>

                    <FormSecurityFields
                      security={security}
                      action="creator_apply"
                      theme="light"
                    />

                    {errorMsg && (
                      <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-poppins text-xs text-red-700">
                        <IconAlertCircle size={16} className="shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#090A0A] px-7 py-4 font-poppins text-xs font-semibold tracking-[0.2em] text-white uppercase transition-all duration-300 hover:bg-[#D2AA7C] hover:text-[#090A0A] disabled:opacity-60"
                    >
                      <IconSend size={15} stroke={2} />
                      {submitting
                        ? "Sending Application..."
                        : "Send Creator Application"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
