import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const LOCALES = ["en", "us", "de", "fr", "es", "por", "it"];
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

function getDictionariesPath() {
  return path.join(process.cwd(), "src/data/dictionaries");
}

function loadLocalDictionaries() {
  const dir = getDictionariesPath();
  const result = {};
  for (const loc of LOCALES) {
    const filePath = path.join(dir, `${loc}.json`);
    if (fs.existsSync(filePath)) {
      result[loc] = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    } else {
      result[loc] = {};
    }
  }
  return result;
}

// Flatten nested JSON object into dot-notated keys (e.g. "nav.beds": "Murphy Beds")
function flattenObject(obj, prefix = "") {
  let flattened = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(flattened, flattenObject(value, fullKey));
    } else {
      flattened[fullKey] = String(value);
    }
  }
  return flattened;
}

// Rebuild nested JSON object from dot-notated keys
function unflattenObject(flattened) {
  const result = {};
  for (const [key, value] of Object.entries(flattened)) {
    const parts = key.split(".");
    let current = result;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      if (!current[p] || typeof current[p] !== "object") {
        current[p] = {};
      }
      current = current[p];
    }
    current[parts[parts.length - 1]] = value;
  }
  return result;
}

function buildAllRows() {
  const dicts = loadLocalDictionaries();
  const flattenedByLocale = {};
  const allKeysSet = new Set();

  for (const loc of LOCALES) {
    flattenedByLocale[loc] = flattenObject(dicts[loc] || {});
    Object.keys(flattenedByLocale[loc]).forEach((k) => allKeysSet.add(k));
  }

  const rows = Array.from(allKeysSet).map((key) => {
    const category = key.includes(".") ? key.split(".")[0] : "common";
    return {
      key,
      category,
      en: flattenedByLocale.en?.[key] || "",
      us: flattenedByLocale.us?.[key] || "",
      de: flattenedByLocale.de?.[key] || "",
      fr: flattenedByLocale.fr?.[key] || "",
      es: flattenedByLocale.es?.[key] || "",
      por: flattenedByLocale.por?.[key] || "",
      it: flattenedByLocale.it?.[key] || "",
    };
  });

  return { rows, flattenedByLocale };
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const returnAll =
      searchParams.get("all") === "1" || searchParams.get("all") === "true";
    const category = (searchParams.get("category") || "all").trim();
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const missingOnly =
      searchParams.get("missingOnly") === "1" ||
      searchParams.get("missingOnly") === "true";

    const pageParam = parseInt(searchParams.get("page") || "1", 10);
    const pageSizeParam = parseInt(
      searchParams.get("pageSize") || String(DEFAULT_PAGE_SIZE),
      10
    );
    const pageSize = Math.min(
      MAX_PAGE_SIZE,
      Math.max(1, Number.isNaN(pageSizeParam) ? DEFAULT_PAGE_SIZE : pageSizeParam)
    );

    const { rows: allRows } = buildAllRows();

    // Collect dynamic category list preserving natural order
    const categorySet = new Set();
    for (const r of allRows) {
      if (r.category) categorySet.add(r.category);
    }
    const categories = Array.from(categorySet);

    // Filter rows server-side
    const filteredRows = allRows.filter((r) => {
      if (category && category !== "all" && r.category !== category) {
        return false;
      }
      if (missingOnly) {
        const hasMissing = LOCALES.some((loc) => !(r[loc] || "").trim());
        if (!hasMissing) return false;
      }
      if (search) {
        const matchesKey = r.key.toLowerCase().includes(search);
        const matchesVal = LOCALES.some((loc) =>
          (r[loc] || "").toLowerCase().includes(search)
        );
        if (!matchesKey && !matchesVal) return false;
      }
      return true;
    });

    if (returnAll) {
      return NextResponse.json({
        success: true,
        locales: LOCALES,
        count: filteredRows.length,
        totalKeys: allRows.length,
        categories,
        pagination: {
          page: 1,
          pageSize: filteredRows.length || pageSize,
          total: filteredRows.length,
          totalPages: 1,
        },
        rows: filteredRows,
      });
    }

    const total = filteredRows.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(
      totalPages,
      Math.max(1, Number.isNaN(pageParam) ? 1 : pageParam)
    );
    const startIdx = (page - 1) * pageSize;
    const pagedRows = filteredRows.slice(startIdx, startIdx + pageSize);

    return NextResponse.json({
      success: true,
      locales: LOCALES,
      count: total,
      totalKeys: allRows.length,
      categories,
      pagination: {
        page,
        pageSize,
        total,
        totalPages,
      },
      rows: pagedRows,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { rows, upserts, deletes } = body || {};

    const isDeltaMode = Array.isArray(upserts) || Array.isArray(deletes);

    if (!isDeltaMode && !Array.isArray(rows)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid payload format: provide upserts/deletes or rows array",
        },
        { status: 400 }
      );
    }

    const dir = getDictionariesPath();
    let rowsToSyncSupabase = [];
    const keysToDeleteSupabase = Array.isArray(deletes)
      ? deletes.filter((k) => typeof k === "string" && k.trim())
      : [];

    if (isDeltaMode) {
      const { flattenedByLocale } = buildAllRows();
      const safeUpserts = Array.isArray(upserts) ? upserts : [];

      for (const delKey of keysToDeleteSupabase) {
        for (const loc of LOCALES) {
          delete flattenedByLocale[loc][delKey];
        }
      }

      for (const row of safeUpserts) {
        if (!row?.key) continue;
        for (const loc of LOCALES) {
          if (row[loc] !== undefined) {
            flattenedByLocale[loc][row.key] = String(row[loc]);
          }
        }
      }

      for (const loc of LOCALES) {
        const unflattened = unflattenObject(flattenedByLocale[loc]);
        const filePath = path.join(dir, `${loc}.json`);
        try {
          fs.writeFileSync(
            filePath,
            JSON.stringify(unflattened, null, 2) + "\n",
            "utf-8"
          );
        } catch (fsErr) {
          console.warn(
            `[Translations API] Could not write ${loc}.json (read-only filesystem):`,
            fsErr.message
          );
        }
      }

      rowsToSyncSupabase = safeUpserts;
    } else {
      // Legacy full-array overwrite mode
      for (const loc of LOCALES) {
        const flatDict = {};
        for (const row of rows) {
          if (row.key && row[loc] !== undefined) {
            flatDict[row.key] = row[loc];
          }
        }

        const unflattened = unflattenObject(flatDict);
        const filePath = path.join(dir, `${loc}.json`);
        try {
          fs.writeFileSync(
            filePath,
            JSON.stringify(unflattened, null, 2) + "\n",
            "utf-8"
          );
        } catch (fsErr) {
          console.warn(
            `[Translations API] Could not write ${loc}.json (read-only filesystem):`,
            fsErr.message
          );
        }
      }

      rowsToSyncSupabase = rows;
    }

    // Also attempt to sync changes to Supabase translations table if service role key is configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    let supabaseUpdated = false;
    if (supabaseUrl && serviceKey) {
      try {
        if (rowsToSyncSupabase.length > 0) {
          const patchRes = await fetch(`${supabaseUrl}/rest/v1/translations`, {
            method: "POST",
            headers: {
              apikey: serviceKey,
              Authorization: `Bearer ${serviceKey}`,
              "Content-Type": "application/json",
              Prefer: "resolution=merge-duplicates",
            },
            body: JSON.stringify(rowsToSyncSupabase),
          });
          if (patchRes.ok) supabaseUpdated = true;
        } else if (keysToDeleteSupabase.length > 0) {
          supabaseUpdated = true;
        }

        for (const delKey of keysToDeleteSupabase) {
          await fetch(
            `${supabaseUrl}/rest/v1/translations?key=eq.${encodeURIComponent(delKey)}`,
            {
              method: "DELETE",
              headers: {
                apikey: serviceKey,
                Authorization: `Bearer ${serviceKey}`,
              },
            }
          ).catch(() => {});
        }
      } catch (sbErr) {
        // Fallback gracefully if table not created yet
      }
    }

    return NextResponse.json({
      success: true,
      message: "Translations saved successfully to local dictionaries.",
      supabaseSynced: supabaseUpdated,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
