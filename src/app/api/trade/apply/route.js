import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { verifyFormProtection } from "@/lib/turnstile";
import { sendContactFormEmail } from "@/lib/email";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const STORE_DIR = path.join(process.cwd(), "src", "data");
const STORE_FILE = path.join(STORE_DIR, "trade_applications_store.json");

function readLocalApplications() {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, "utf-8"));
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (err) {
    console.warn("[Trade Apply Fallback] Read notice:", err.message);
  }
  return [];
}

function writeLocalApplications(list) {
  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(list, null, 2), "utf-8");
  } catch (err) {
    console.warn("[Trade Apply Fallback] Write notice:", err.message);
  }
}

const PARTNER_TYPE_LABELS = {
  fitter_installer: "Fitter / Installer",
  furniture_maker: "Furniture Maker / Joiner",
  retailer: "Furniture Retailer",
  interior_designer: "Interior Designer & Architect",
  influencer: "Creator / Influencer",
  commercial: "Commercial / Developer",
  other: "Other",
};

export async function POST(request) {
  try {
    const body = await request.json();

    const protection = await verifyFormProtection({
      request,
      body,
      formType: "trade_apply",
      maxRequests: 6,
      windowMs: 10 * 60 * 1000,
      minFillMs: 600,
    });

    if (protection.silentDrop) {
      return NextResponse.json({
        success: true,
        message: "Application submitted successfully.",
      });
    }

    if (!protection.ok) {
      return NextResponse.json(
        { success: false, error: protection.error || "Security verification failed." },
        { status: protection.status || 400 }
      );
    }

    const {
      name = "",
      company = "",
      email = "",
      phone = "",
      partnerType = "fitter_installer",
      location = "",
      sector = "",
      units = "",
      message = "",
      socialLinks = "",
      contentInfo = "",
      fitReason = "",
      roomTransformation = "",
      locale = "en",
    } = body || {};

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanCompany = String(company).trim();
    const cleanPhone = String(phone).trim();
    const cleanLocation = String(location).trim();
    const cleanMessage = String(message).trim();
    const cleanType = PARTNER_TYPE_LABELS[partnerType] ? partnerType : "other";
    const typeLabel = PARTNER_TYPE_LABELS[cleanType] || "Trade Partner";

    if (!cleanName || !cleanEmail || !cleanEmail.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Full name and a valid email address are required." },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const extraDetails = {
      sector: String(sector || "").trim(),
      units: String(units || "").trim(),
      social_links: String(socialLinks || "").trim(),
      content_info: String(contentInfo || "").trim(),
      fit_reason: String(fitReason || "").trim(),
      room_transformation: String(roomTransformation || "").trim(),
    };

    const dbPayload = {
      full_name: cleanName,
      company_name: cleanCompany || (cleanType === "influencer" ? "Influencer / Creator" : ""),
      email: cleanEmail,
      phone: cleanPhone,
      partner_type: cleanType,
      location: cleanLocation,
      message: cleanMessage,
      details: extraDetails,
      locale: String(locale || "en").toLowerCase(),
      status: "pending",
      admin_notes: "",
      created_at: nowIso,
      updated_at: nowIso,
    };

    let savedRecord = {
      id: `ta_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      ...dbPayload,
    };
    let savedToSupabase = false;

    // 1. Try saving into Supabase `trade_applications`
    if (supabaseAdmin) {
      try {
        const { data, error } = await supabaseAdmin
          .from("trade_applications")
          .insert([dbPayload])
          .select()
          .single();

        if (!error && data) {
          savedRecord = data;
          savedToSupabase = true;
        } else if (error) {
          console.warn("[Trade Apply] Supabase insert notice:", error.message);
        }
      } catch (dbErr) {
        console.warn("[Trade Apply] Supabase insert exception:", dbErr.message);
      }
    }

    // 2. Always mirror in local fallback store (ensures dev/immediate admin visibility)
    const localList = readLocalApplications();
    localList.unshift(savedRecord);
    writeLocalApplications(localList);

    // 3. Send email notification to trade desk via Resend
    const emailLines = [
      `Partner Type: ${typeLabel}`,
      `Company: ${dbPayload.company_name || "—"}`,
      `Location / Region: ${cleanLocation || "—"}`,
      `Phone: ${cleanPhone || "—"}`,
      `Locale: ${dbPayload.locale.toUpperCase()}`,
    ];

    if (extraDetails.sector) emailLines.push(`Sector: ${extraDetails.sector}`);
    if (extraDetails.units) emailLines.push(`Estimated Units: ${extraDetails.units}`);
    if (extraDetails.social_links) emailLines.push(`Social Links: ${extraDetails.social_links}`);
    if (extraDetails.content_info) emailLines.push(`Audience & Content: ${extraDetails.content_info}`);
    if (extraDetails.room_transformation) {
      emailLines.push(`Room Transformation Idea: ${extraDetails.room_transformation}`);
    }
    if (extraDetails.fit_reason) emailLines.push(`Why Wall Bed King: ${extraDetails.fit_reason}`);
    if (cleanMessage) emailLines.push(`\nMessage / Requirements:\n${cleanMessage}`);

    try {
      await sendContactFormEmail({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        subject: `Trade Partner Application [${typeLabel}]: ${dbPayload.company_name || cleanName}`,
        message: emailLines.join("\n"),
      });
    } catch (mailErr) {
      console.warn("[Trade Apply] Email dispatch notice:", mailErr.message);
    }

    return NextResponse.json({
      success: true,
      savedToSupabase,
      application: savedRecord,
      message: "Your trade application has been received. We review every application within 24 hours.",
    });
  } catch (err) {
    console.error("[Trade Apply POST Error]", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to submit trade application." },
      { status: 500 }
    );
  }
}
