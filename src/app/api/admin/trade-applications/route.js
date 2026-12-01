import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

const STORE_DIR = path.join(process.cwd(), "src", "data");
const STORE_FILE = path.join(STORE_DIR, "trade_applications_store.json");

function readLocalApplications() {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, "utf-8"));
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // ignore
  }
  return [];
}

function writeLocalApplications(list) {
  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(list, null, 2), "utf-8");
  } catch {
    // ignore
  }
}

/**
 * GET /api/admin/trade-applications
 * Lists all Trade Partner applications from Supabase (merged with local fallback store)
 */
export async function GET() {
  try {
    let dbRows = [];
    let hasTable = false;

    if (supabaseAdmin) {
      try {
        const { data, error } = await supabaseAdmin
          .from("trade_applications")
          .select("*")
          .order("created_at", { ascending: false });

        if (!error && Array.isArray(data)) {
          dbRows = data;
          hasTable = true;
        }
      } catch (dbErr) {
        console.warn("[Admin Trade Apps GET] Supabase notice:", dbErr.message);
      }
    }

    const localRows = readLocalApplications();
    const seenIds = new Set();
    const seenComposite = new Set();
    const applications = [];

    for (const row of [...dbRows, ...localRows]) {
      const idKey = row.id ? String(row.id) : null;
      const compKey = `${String(row.email || "").toLowerCase()}::${row.created_at || ""}`;
      if (idKey && seenIds.has(idKey)) continue;
      if (seenComposite.has(compKey)) continue;
      if (idKey) seenIds.add(idKey);
      seenComposite.add(compKey);
      applications.push(row);
    }

    applications.sort(
      (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    );

    const stats = {
      total: applications.length,
      pending: applications.filter((a) => !a.status || a.status === "pending").length,
      contacted: applications.filter((a) => a.status === "contacted").length,
      approved: applications.filter((a) => a.status === "approved").length,
      rejected: applications.filter((a) => a.status === "rejected").length,
      influencers: applications.filter((a) => a.partner_type === "influencer").length,
    };

    return NextResponse.json(
      {
        success: true,
        hasTable,
        applications,
        stats,
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (err) {
    console.error("[Admin Trade Apps GET Error]", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load trade applications" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

/**
 * PATCH /api/admin/trade-applications
 * Update application status or admin notes
 */
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { id, status, admin_notes } = body || {};

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Application id is required" },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const validStatuses = ["pending", "contacted", "approved", "rejected"];
    const updates = { updated_at: new Date().toISOString() };
    if (status && validStatuses.includes(status)) updates.status = status;
    if (admin_notes !== undefined) updates.admin_notes = String(admin_notes);

    if (supabaseAdmin && !String(id).startsWith("ta_")) {
      try {
        await supabaseAdmin
          .from("trade_applications")
          .update(updates)
          .eq("id", id);
      } catch (dbErr) {
        console.warn("[Admin Trade Apps PATCH] Supabase notice:", dbErr.message);
      }
    }

    const local = readLocalApplications();
    const updatedLocal = local.map((row) =>
      String(row.id) === String(id) ? { ...row, ...updates } : row
    );
    writeLocalApplications(updatedLocal);

    return NextResponse.json(
      { success: true, id, updates },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update application" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

/**
 * DELETE /api/admin/trade-applications
 * Permanently delete a trade application
 */
export async function DELETE(request) {
  try {
    let id = null;
    try {
      const body = await request.json();
      id = body?.id;
    } catch {
      // ignore
    }
    if (!id) {
      const { searchParams } = new URL(request.url);
      id = searchParams.get("id");
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Application id is required" },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    if (supabaseAdmin && !String(id).startsWith("ta_")) {
      try {
        await supabaseAdmin.from("trade_applications").delete().eq("id", id);
      } catch (dbErr) {
        console.warn("[Admin Trade Apps DELETE] Supabase notice:", dbErr.message);
      }
    }

    const local = readLocalApplications();
    writeLocalApplications(local.filter((row) => String(row.id) !== String(id)));

    return NextResponse.json(
      { success: true, message: "Application deleted." },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to delete application" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
