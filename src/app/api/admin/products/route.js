import { NextResponse } from "next/server";
import { revalidateProductsCache } from "@/lib/products-db";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const headers = {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
  "Content-Type": "application/json",
};

const ALLOWED_SUPABASE_COLUMNS = new Set([
  "id", "ean", "name", "slug", "width", "length", "height", "frame_width",
  "folded_up_height", "folded_up_projection", "folded_down_projection",
  "frame_distance_from_ground", "mounting_frame_height", "maximum_mattress_depth",
  "orientation", "type", "color", "weight", "stock", "package_dimensions",
  "price_gbp", "price_euro", "price_usd", "sale_percent", "sale_fix_gbp",
  "sale_fix_euro", "sale_fix_usd", "sale_price_gbp", "sale_price_euro", "sale_price_usd",
  "category", "parent_category", "sub_category", "backorder", "visibility",
  "warranty", "description", "image", "hover_image", "product_images",
  "product_image_alt", "meta_title", "meta_description", "has_3d",
  "sku", "ean_uk", "ean_us", "ean_de", "ean_fr", "ean_es", "ean_it", "ean_pt",
  "pack_1", "pack_2", "pack_3", "pack_4", "tags", "available_locales",
  "name_en", "name_us", "name_de", "name_fr", "name_es", "name_por", "name_pt", "name_it",
  "gtin_en", "gtin_us", "gtin_de", "gtin_fr", "gtin_es", "gtin_por", "gtin_pt", "gtin_it",
  "description_en", "description_us", "description_de", "description_fr", "description_es", "description_por", "description_pt", "description_it",
  "short_description", "short_description_en", "short_description_us", "short_description_de", "short_description_fr", "short_description_es", "short_description_por", "short_description_pt", "short_description_it",
  "extended_description_en", "extended_description_us", "extended_description_de", "extended_description_fr", "extended_description_es", "extended_description_por", "extended_description_pt", "extended_description_it",
  "installation_manual", "installation_video",
  "width_us", "length_us", "size_us",
  "is_unlisted"
]);

const NUMERIC_COLUMNS = new Set([
  "width", "length", "height", "frame_width", "folded_up_height",
  "folded_up_projection", "folded_down_projection", "frame_distance_from_ground",
  "mounting_frame_height", "maximum_mattress_depth", "weight", "stock",
  "width_us", "length_us",
  "price_gbp", "price_euro", "price_usd", "sale_percent",
  "sale_fix_gbp", "sale_fix_euro", "sale_fix_usd",
  "sale_price_gbp", "sale_price_euro", "sale_price_usd",
]);

/**
 * Fetch ALL products from Supabase in chunks of 1,000 so PostgREST's 1,000-row cap never truncates the catalog.
 */
async function fetchAllProductsFromSupabase() {
  const allRows = [];
  const CHUNK = 1000;
  let offset = 0;

  while (true) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/products?select=*&order=id.asc&limit=${CHUNK}&offset=${offset}`,
      { headers, cache: "no-store" }
    );

    if (!res.ok) {
      const err = await res.text();
      throw new Error(err || `Supabase products query failed (${res.status})`);
    }

    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    allRows.push(...batch);
    if (batch.length < CHUNK) break;
    offset += CHUNK;
  }

  return allRows.map((item) => ({
    ...item,
    hoverImage: item.hoverImage || item.hover_image,
    available_locales:
      Array.isArray(item.available_locales) && item.available_locales.length > 0
        ? item.available_locales
        : ["en", "us", "de", "fr", "es", "por", "it"],
    tags: Array.isArray(item.tags) ? item.tags : [],
  }));
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "all";
    const orientation = searchParams.get("orientation") || "all";
    const tag = searchParams.get("tag") || "all";
    const market = searchParams.get("market") || "all";
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const sortKey = searchParams.get("sortKey") || "";
    const sortDir = searchParams.get("sortDir") === "desc" ? "desc" : "asc";
    const returnAll = searchParams.get("all") === "1";

    const hasPageParam = searchParams.has("page") || searchParams.has("pageSize");
    const pageParam = parseInt(searchParams.get("page") || "1", 10);
    const pageSizeParam = parseInt(searchParams.get("pageSize") || "20", 10);
    const legacyLimit = parseInt(searchParams.get("limit") || "1000", 10);
    const legacyOffset = parseInt(searchParams.get("offset") || "0", 10);

    const allProducts = await fetchAllProductsFromSupabase();
    const totalProducts = allProducts.length;

    // 1. Apply rich multi-field filters
    const filtered = allProducts.filter((p) => {
      const matchesCategory =
        category === "all" ||
        p.parent_category === category ||
        (p.parent_category &&
          p.parent_category.toLowerCase() === category.toLowerCase()) ||
        (category === "beds" &&
          (p.parent_category === "beds" ||
            p.parent_category === "morphy-beds" ||
            p.parent_category === "traditional-beds")) ||
        (p.category && p.category.toLowerCase().includes(category.toLowerCase()));

      const matchesOrientation =
        orientation === "all" || p.orientation === orientation;

      const matchesTag =
        tag === "all" || (Array.isArray(p.tags) && p.tags.includes(tag));

      const matchesMarket =
        market === "all" ||
        (Array.isArray(p.available_locales) && p.available_locales.length > 0
          ? p.available_locales.includes(market)
          : true);

      if (!matchesCategory || !matchesOrientation || !matchesTag || !matchesMarket) {
        return false;
      }

      if (!search) return true;

      return (
        String(p.id).includes(search) ||
        (p.sku && p.sku.toLowerCase().includes(search)) ||
        (p.name && p.name.toLowerCase().includes(search)) ||
        (p.name_en && p.name_en.toLowerCase().includes(search)) ||
        (p.name_us && p.name_us.toLowerCase().includes(search)) ||
        (p.name_de && p.name_de.toLowerCase().includes(search)) ||
        (p.name_fr && p.name_fr.toLowerCase().includes(search)) ||
        (p.name_es && p.name_es.toLowerCase().includes(search)) ||
        (p.name_por && p.name_por.toLowerCase().includes(search)) ||
        (p.name_it && p.name_it.toLowerCase().includes(search)) ||
        (p.slug && p.slug.toLowerCase().includes(search)) ||
        (p.gtin_en && p.gtin_en.toLowerCase().includes(search)) ||
        (p.gtin_us && p.gtin_us.toLowerCase().includes(search)) ||
        (p.gtin_de && p.gtin_de.toLowerCase().includes(search)) ||
        (p.gtin_fr && p.gtin_fr.toLowerCase().includes(search)) ||
        (p.gtin_es && p.gtin_es.toLowerCase().includes(search)) ||
        (p.gtin_por && p.gtin_por.toLowerCase().includes(search)) ||
        (p.gtin_it && p.gtin_it.toLowerCase().includes(search)) ||
        (p.ean && p.ean.toLowerCase().includes(search)) ||
        (p.ean_uk && p.ean_uk.toLowerCase().includes(search)) ||
        (p.ean_us && p.ean_us.toLowerCase().includes(search)) ||
        (p.ean_de && p.ean_de.toLowerCase().includes(search)) ||
        (p.ean_fr && p.ean_fr.toLowerCase().includes(search)) ||
        (p.ean_es && p.ean_es.toLowerCase().includes(search)) ||
        (p.ean_it && p.ean_it.toLowerCase().includes(search)) ||
        (p.ean_pt && p.ean_pt.toLowerCase().includes(search)) ||
        (Array.isArray(p.tags) && p.tags.some((t) => t.toLowerCase().includes(search)))
      );
    });

    // 2. Apply column sorting
    if (sortKey) {
      const mult = sortDir === "asc" ? 1 : -1;
      filtered.sort((a, b) => {
        if (sortKey === "id") {
          return ((Number(a.id) || 0) - (Number(b.id) || 0)) * mult;
        }
        if (sortKey === "name") {
          const cmp = (a.name || "").localeCompare(b.name || "", undefined, {
            sensitivity: "base",
          });
          return (cmp !== 0 ? cmp : (Number(a.id) || 0) - (Number(b.id) || 0)) * mult;
        }
        if (sortKey === "category") {
          const catA =
            category !== "all"
              ? a.sub_category || a.category || a.name || ""
              : a.parent_category || "";
          const catB =
            category !== "all"
              ? b.sub_category || b.category || b.name || ""
              : b.parent_category || "";
          const cmp = catA.localeCompare(catB, undefined, { sensitivity: "base" });
          return (cmp !== 0 ? cmp : (Number(a.id) || 0) - (Number(b.id) || 0)) * mult;
        }
        if (sortKey === "size") {
          const areaA = (Number(a.width) || 0) * (Number(a.length) || 0);
          const areaB = (Number(b.width) || 0) * (Number(b.length) || 0);
          if (areaA !== areaB) return (areaA - areaB) * mult;
          if ((Number(a.width) || 0) !== (Number(b.width) || 0)) {
            return ((Number(a.width) || 0) - (Number(b.width) || 0)) * mult;
          }
          return ((Number(a.id) || 0) - (Number(b.id) || 0)) * mult;
        }
        if (sortKey === "price_gbp") {
          const pA = Number(a.sale_price_gbp || a.price_gbp || 0);
          const pB = Number(b.sale_price_gbp || b.price_gbp || 0);
          if (pA !== pB) return (pA - pB) * mult;
          return ((Number(a.id) || 0) - (Number(b.id) || 0)) * mult;
        }
        if (sortKey === "price_euro") {
          const pA = Number(a.sale_price_euro || a.price_euro || 0);
          const pB = Number(b.sale_price_euro || b.price_euro || 0);
          if (pA !== pB) return (pA - pB) * mult;
          return ((Number(a.id) || 0) - (Number(b.id) || 0)) * mult;
        }
        if (sortKey === "price_usd") {
          const pA = Number(a.sale_price_usd || a.price_usd || 0);
          const pB = Number(b.sale_price_usd || b.price_usd || 0);
          if (pA !== pB) return (pA - pB) * mult;
          return ((Number(a.id) || 0) - (Number(b.id) || 0)) * mult;
        }
        if (sortKey === "stock") {
          const sA = a.stock != null ? Number(a.stock) : 100;
          const sB = b.stock != null ? Number(b.stock) : 100;
          if (sA !== sB) return (sA - sB) * mult;
          return ((Number(a.id) || 0) - (Number(b.id) || 0)) * mult;
        }
        if (sortKey === "visibility") {
          const vA = a.visibility || "Visible";
          const vB = b.visibility || "Visible";
          const cmp = vA.localeCompare(vB);
          return (cmp !== 0 ? cmp : (Number(a.id) || 0) - (Number(b.id) || 0)) * mult;
        }
        return 0;
      });
    }

    const filteredTotal = filtered.length;

    // 3. Slice requested page (default 20/page when paginated; backwards-compatible when legacy limit or all=1)
    if (returnAll) {
      return NextResponse.json({
        success: true,
        count: filteredTotal,
        totalProducts,
        products: filtered,
        pagination: { page: 1, pageSize: filteredTotal, total: filteredTotal, totalPages: 1 },
      });
    }

    if (hasPageParam) {
      const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
      const pageSize =
        Number.isFinite(pageSizeParam) && pageSizeParam > 0
          ? Math.min(pageSizeParam, 100)
          : 20;
      const totalPages = Math.max(1, Math.ceil(filteredTotal / pageSize));
      const safePage = Math.min(page, totalPages);
      const sliced = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

      return NextResponse.json({
        success: true,
        count: sliced.length,
        totalProducts,
        products: sliced,
        pagination: {
          page: safePage,
          pageSize,
          total: filteredTotal,
          totalPages,
        },
      });
    }

    // Backwards-compatible legacy limit/offset slice
    const safeOffset = Number.isFinite(legacyOffset) && legacyOffset >= 0 ? legacyOffset : 0;
    const safeLimit = Number.isFinite(legacyLimit) && legacyLimit > 0 ? legacyLimit : 1000;
    const sliced = filtered.slice(safeOffset, safeOffset + safeLimit);

    return NextResponse.json({
      success: true,
      count: sliced.length,
      totalProducts,
      products: sliced,
      pagination: {
        page: 1,
        pageSize: safeLimit,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / safeLimit)),
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    // Ensure id is provided or automatically generated from max id in database
    if (!body.id) {
      try {
        const maxRes = await fetch(
          `${SUPABASE_URL}/rest/v1/products?select=id&order=id.desc&limit=1`,
          { headers, cache: "no-store" }
        );
        if (maxRes.ok) {
          const rows = await maxRes.json();
          const maxId = rows?.[0]?.id ? Number(rows[0].id) : 0;
          body.id = maxId + 1;
        } else {
          body.id = Math.floor(Date.now() / 1000);
        }
      } catch (idErr) {
        console.warn("[Admin Products POST] ID query warning:", idErr.message);
        body.id = Math.floor(Date.now() / 1000);
      }
    }

    // Ensure slug is clean
    if (!body.slug && body.name) {
      body.slug = body.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    }

    // Sanitize payload against Supabase schema columns
    const payload = {};
    for (const [key, val] of Object.entries(body)) {
      if (ALLOWED_SUPABASE_COLUMNS.has(key) && val !== undefined) {
        if (NUMERIC_COLUMNS.has(key)) {
          payload[key] = (val === "" || val === null) ? null : Number(val);
        } else {
          payload[key] = val;
        }
      }
    }
    if (body.hoverImage && !payload.hover_image) {
      payload.hover_image = body.hoverImage;
    }
    if (body.visibility !== undefined && payload.is_unlisted === undefined) {
      payload.is_unlisted = body.visibility === "Unlisted";
    }

    let res = await fetch(`${SUPABASE_URL}/rest/v1/products`, {
      method: "POST",
      headers: {
        ...headers,
        Prefer: "return=representation",
      },
      body: JSON.stringify(payload),
    });

    let retries = 0;
    while (!res.ok && retries < 15) {
      retries++;
      const errText = await res.text();
      let modified = false;

      const match = errText.match(/Could not find the '([^']+)' column of 'products' in the schema cache/i);
      if (match && match[1]) {
        const missingCol = match[1];
        if (payload[missingCol] !== undefined) {
          console.warn(`[Admin Products POST] Supabase missing column '${missingCol}'. Removing and retrying...`);
          delete payload[missingCol];
          modified = true;
        }
        if (missingCol.startsWith("short_description")) {
          [
            "short_description", "short_description_en", "short_description_us",
            "short_description_de", "short_description_fr", "short_description_es",
            "short_description_por", "short_description_pt", "short_description_it"
          ].forEach(k => delete payload[k]);
          modified = true;
        }
      }

      if (errText.includes("short_description")) {
        console.warn("[Admin Products POST] short_description columns not in Supabase yet. Retrying without them...");
        [
          "short_description", "short_description_en", "short_description_us",
          "short_description_de", "short_description_fr", "short_description_es",
          "short_description_por", "short_description_pt", "short_description_it"
        ].forEach(k => delete payload[k]);
        modified = true;
      }

      if (errText.includes("is_unlisted") && payload.is_unlisted !== undefined) {
        console.warn("[Admin Products POST] is_unlisted column not in Supabase yet. Retrying without it...");
        delete payload.is_unlisted;
        modified = true;
      }

      if (!modified) {
        let errMsg = errText;
        try {
          const errObj = JSON.parse(errText);
          errMsg = errObj.message || errObj.details || errText;
        } catch (_) {}
        return NextResponse.json({ success: false, error: errMsg }, { status: res.status });
      }

      res = await fetch(`${SUPABASE_URL}/rest/v1/products`, {
        method: "POST",
        headers: {
          ...headers,
          Prefer: "return=representation",
        },
        body: JSON.stringify(payload),
      });
    }

    if (!res.ok) {
      const finalErrText = await res.text();
      let errMsg = finalErrText;
      try {
        const errObj = JSON.parse(finalErrText);
        errMsg = errObj.message || errObj.details || finalErrText;
      } catch (_) {}
      return NextResponse.json({ success: false, error: errMsg }, { status: res.status });
    }

    const created = await res.json();
    const newProductRecord = created[0] || created;

    // Invalidate storefront cache so new product appears immediately
    revalidateProductsCache();

    return NextResponse.json({
      success: true,
      product: newProductRecord,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
