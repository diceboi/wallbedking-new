import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/users
 * Lists registered users from Supabase Auth & public.profiles with true full-DB stats
 * and server-side pagination (default 20/page). Pass ?all=1 to retrieve the full unpaginated list.
 */
export async function GET(request) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: "Supabase Admin client unavailable" },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const returnAll = searchParams.get("all") === "1";
    const roleFilter = (searchParams.get("role") || "all").toLowerCase();
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const pageParam = parseInt(searchParams.get("page") || "1", 10);
    const pageSizeParam = parseInt(searchParams.get("pageSize") || "20", 10);
    const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
    const pageSize =
      Number.isFinite(pageSizeParam) && pageSizeParam > 0
        ? Math.min(pageSizeParam, 100)
        : 20;

    // 1. Fetch ALL users from Supabase Auth (looping past the default 50-user page cap)
    const authUsers = [];
    let authPage = 1;
    const AUTH_PER_PAGE = 1000;
    while (true) {
      const { data: authData, error: authError } =
        await supabaseAdmin.auth.admin.listUsers({
          page: authPage,
          perPage: AUTH_PER_PAGE,
        });
      if (authError) {
        console.error("[Admin Users] Auth listUsers error:", authError);
        return NextResponse.json(
          { success: false, error: authError.message },
          { status: 500 }
        );
      }
      const batch = authData?.users || [];
      authUsers.push(...batch);
      if (batch.length < AUTH_PER_PAGE) break;
      authPage++;
    }

    // 2. Fetch ALL rows from public.profiles in chunks of 1,000 if table exists
    const profilesMap = {};
    let hasProfilesTable = false;

    try {
      let from = 0;
      const CHUNK = 1000;
      while (true) {
        const { data: profiles, error: pError } = await supabaseAdmin
          .from("profiles")
          .select("*")
          .range(from, from + CHUNK - 1);

        if (pError || !Array.isArray(profiles)) break;
        hasProfilesTable = true;
        for (const p of profiles) {
          if (p.id) profilesMap[p.id] = p;
        }
        if (profiles.length < CHUNK) break;
        from += CHUNK;
      }
    } catch {
      hasProfilesTable = false;
    }

    // 3. Build unified lightweight list & compute TRUE full-DB stats before slicing page
    const allFormatted = authUsers.map((u) => {
      const profile = profilesMap[u.id];
      const isPredefinedAdmin = u.email?.toLowerCase() === "diceboii13@gmail.com";
      const rawRole =
        profile?.role ||
        u.user_metadata?.role ||
        (isPredefinedAdmin ? "admin" : "customer");
      const meta = u.user_metadata || {};
      const wholesaleTier = profile?.wholesale_tier || meta.wholesale_tier || null;
      const wholesaleMarket = profile?.wholesale_market || meta.wholesale_market || null;
      const wholesaleDiscountOverride =
        profile?.wholesale_discount_override ?? meta.wholesale_discount_override ?? null;
      const companyName = profile?.company_name || meta.company_name || "";
      const vatNumber = profile?.vat_number || meta.vat_number || "";

      const normalizedRole =
        rawRole.toLowerCase() === "admin"
          ? "admin"
          : rawRole.toLowerCase() === "wholesale" || wholesaleTier
          ? "wholesale"
          : "customer";

      const fullName =
        profile?.full_name ||
        meta.full_name ||
        u.email?.split("@")[0] ||
        "User";

      const rawAddresses = Array.isArray(meta.addresses)
        ? meta.addresses
        : Array.isArray(profile?.addresses)
        ? profile.addresses
        : [];

      const savedConfigs = meta.saved_configs || profile?.saved_configs || [];

      return {
        id: u.id,
        email: u.email,
        fullName,
        role: normalizedRole,
        wholesaleTier,
        wholesaleMarket,
        wholesaleDiscountOverride,
        companyName,
        vatNumber,
        phone: profile?.phone || meta.phone || "",
        addresses: rawAddresses,
        savedConfigs,
        emailConfirmed: !!u.email_confirmed_at,
        createdAt: u.created_at,
        lastSignInAt: u.last_sign_in_at,
        metadata: meta,
      };
    });

    // True full-database KPI stats
    const stats = {
      totalCount: allFormatted.length,
      adminCount: allFormatted.filter((u) => u.role === "admin").length,
      wholesaleCount: allFormatted.filter(
        (u) => u.role === "wholesale" || Boolean(u.wholesaleTier)
      ).length,
      customerCount: allFormatted.filter(
        (u) => u.role === "customer" && !u.wholesaleTier
      ).length,
      verifiedCount: allFormatted.filter((u) => u.emailConfirmed).length,
    };

    // Sort users: admins first, then newest registered first
    allFormatted.sort((a, b) => {
      if (a.role === "admin" && b.role !== "admin") return -1;
      if (b.role === "admin" && a.role !== "admin") return 1;
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    // Apply role & search filters across ALL users
    const filteredUsers = allFormatted.filter((u) => {
      const matchesSearch =
        !search ||
        (u.email && u.email.toLowerCase().includes(search)) ||
        (u.fullName && u.fullName.toLowerCase().includes(search)) ||
        (u.companyName && u.companyName.toLowerCase().includes(search)) ||
        (u.id && u.id.toLowerCase().includes(search));

      const matchesRole =
        roleFilter === "all" ||
        (roleFilter === "admin" && u.role === "admin") ||
        (roleFilter === "wholesale" &&
          (u.role === "wholesale" || Boolean(u.wholesaleTier))) ||
        (roleFilter === "customer" && u.role === "customer" && !u.wholesaleTier);

      return matchesSearch && matchesRole;
    });

    const filteredTotal = filteredUsers.length;
    const totalPages = returnAll
      ? 1
      : Math.max(1, Math.ceil(filteredTotal / pageSize));
    const safePage = Math.min(page, totalPages);
    const pageUsers = returnAll
      ? filteredUsers
      : filteredUsers.slice((safePage - 1) * pageSize, safePage * pageSize);

    // 4. Fetch order delivery addresses ONLY for the emails on this page (fast & lightweight!)
    const pageEmails = Array.from(
      new Set(
        pageUsers
          .map((u) => u.email?.toLowerCase())
          .filter(Boolean)
      )
    );

    const ordersByEmail = {};
    if (pageEmails.length > 0) {
      try {
        const { data: ordersData } = await supabaseAdmin
          .from("orders")
          .select("customer_email, customer_name, customer_phone, shipping_address, created_at")
          .in("customer_email", pageEmails);

        if (Array.isArray(ordersData)) {
          for (const ord of ordersData) {
            const email = ord.customer_email?.toLowerCase();
            if (email && ord.shipping_address) {
              if (!ordersByEmail[email]) ordersByEmail[email] = [];
              ordersByEmail[email].push(ord);
            }
          }
        }
      } catch {
        // orders table not queried or empty
      }
    }

    // Merge order phones & deduplicated delivery addresses into pageUsers
    const hydratedUsers = pageUsers.map((u) => {
      const userOrders = ordersByEmail[u.email?.toLowerCase()] || [];
      const orderPhone =
        userOrders.find((o) => o.customer_phone)?.customer_phone || "";
      const phone = u.phone || orderPhone || "";

      const addresses = [...(u.addresses || [])];
      userOrders.forEach((ord, i) => {
        const addr = ord.shipping_address;
        if (addr && (addr.address || addr.street || addr.city)) {
          const ordAddr = {
            id: `order-shipping-${i}`,
            name: `Order Delivery Address`,
            recipient: addr.name || ord.customer_name || u.fullName,
            street: addr.address || addr.street || "",
            apartment: addr.apartment || "",
            city: addr.city || "",
            postcode: addr.postal_code || addr.postcode || "",
            country: addr.country || "United Kingdom",
            phone: addr.phone || ord.customer_phone || phone,
            isDefault: addresses.length === 0 && i === 0,
            source: "order",
          };
          const ordStreet = (ordAddr.street || "").toLowerCase().trim();
          const exists = addresses.some((a) => {
            const aStreet = (a.street || a.address || "").toLowerCase().trim();
            return aStreet && ordStreet && aStreet === ordStreet;
          });
          if (!exists) addresses.push(ordAddr);
        }
      });

      return { ...u, phone, addresses };
    });

    return NextResponse.json({
      success: true,
      count: filteredTotal,
      users: hydratedUsers,
      hasProfilesTable,
      stats,
      pagination: {
        page: safePage,
        pageSize: returnAll ? filteredTotal : pageSize,
        total: filteredTotal,
        totalPages,
      },
    });
  } catch (err) {
    console.error("[Admin Users] Exception:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch users" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/users
 * Updates a user's role (admin | customer) and/or addresses
 */
export async function PATCH(request) {
  try {
    const body = await request.json();
    const {
      userId,
      role,
      addresses,
      wholesaleTier,
      wholesaleMarket,
      wholesaleDiscountOverride,
      companyName,
      vatNumber,
    } = body || {};

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Missing userId" },
        { status: 400 }
      );
    }

    // Fetch existing user to preserve existing user_metadata
    const { data: userCurrent, error: fetchUserError } = await supabaseAdmin.auth.admin.getUserById(userId);
    if (fetchUserError || !userCurrent?.user) {
      return NextResponse.json(
        { success: false, error: fetchUserError?.message || "User not found" },
        { status: 404 }
      );
    }

    const currentMeta = userCurrent.user.user_metadata || {};
    const updatedMeta = { ...currentMeta };
    const profileUpdates = {
      id: userId,
      email: userCurrent.user.email,
      full_name: currentMeta.full_name || userCurrent.user.email?.split("@")[0] || "User",
      updated_at: new Date().toISOString(),
    };

    // 1. If role is being updated
    if (role !== undefined) {
      const normalizedRole = (role || "").toLowerCase();
      if (!["admin", "customer", "wholesale"].includes(normalizedRole)) {
        return NextResponse.json(
          { success: false, error: "Role must be 'admin', 'wholesale', or 'customer'" },
          { status: 400 }
        );
      }
      updatedMeta.role = normalizedRole;
      profileUpdates.role = normalizedRole === "wholesale" ? "customer" : normalizedRole;
    }

    // 2. If wholesale partner fields are being updated
    const extraProfileFields = {};
    if (wholesaleTier !== undefined) {
      updatedMeta.wholesale_tier = wholesaleTier || null;
      extraProfileFields.wholesale_tier = wholesaleTier || null;
      if (!wholesaleTier && updatedMeta.role === "wholesale") {
        updatedMeta.role = "customer";
        profileUpdates.role = "customer";
      } else if (wholesaleTier && updatedMeta.role !== "admin") {
        updatedMeta.role = "wholesale";
      }
    }
    if (wholesaleMarket !== undefined) {
      updatedMeta.wholesale_market = wholesaleMarket || null;
      extraProfileFields.wholesale_market = wholesaleMarket || null;
    }
    if (wholesaleDiscountOverride !== undefined) {
      const parsed =
        wholesaleDiscountOverride === "" || wholesaleDiscountOverride === null
          ? null
          : Number(wholesaleDiscountOverride);
      updatedMeta.wholesale_discount_override = Number.isFinite(parsed) ? parsed : null;
      extraProfileFields.wholesale_discount_override = updatedMeta.wholesale_discount_override;
    }
    if (companyName !== undefined) {
      updatedMeta.company_name = String(companyName || "").trim();
      extraProfileFields.company_name = updatedMeta.company_name;
    }
    if (vatNumber !== undefined) {
      updatedMeta.vat_number = String(vatNumber || "").trim();
      extraProfileFields.vat_number = updatedMeta.vat_number;
    }

    // 3. If addresses are being updated
    if (addresses !== undefined) {
      if (!Array.isArray(addresses)) {
        return NextResponse.json(
          { success: false, error: "Addresses must be an array" },
          { status: 400 }
        );
      }
      updatedMeta.addresses = addresses;
      profileUpdates.addresses = addresses;
    }

    // Update Auth User user_metadata
    const { data: userData, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      userId,
      {
        user_metadata: updatedMeta,
      }
    );

    if (updateError) {
      console.error("[Admin Users] Update error:", updateError);
      return NextResponse.json(
        { success: false, error: updateError.message },
        { status: 500 }
      );
    }

    // Also try updating profiles table (fallback cleanly if wholesale columns aren't migrated yet)
    try {
      const { error: richErr } = await supabaseAdmin
        .from("profiles")
        .upsert({
          ...profileUpdates,
          ...extraProfileFields,
          ...(updatedMeta.role === "wholesale" ? { role: "wholesale" } : {}),
        });
      if (richErr) {
        await supabaseAdmin.from("profiles").upsert(profileUpdates);
      }
    } catch {
      // Ignored if table doesn't exist
    }

    return NextResponse.json({
      success: true,
      message: "User updated successfully",
      user: {
        id: userId,
        role: updatedMeta.role,
        wholesaleTier: updatedMeta.wholesale_tier || null,
        wholesaleMarket: updatedMeta.wholesale_market || null,
        wholesaleDiscountOverride: updatedMeta.wholesale_discount_override ?? null,
        companyName: updatedMeta.company_name || "",
        vatNumber: updatedMeta.vat_number || "",
        addresses: updatedMeta.addresses,
      },
    });
  } catch (err) {
    console.error("[Admin Users] PATCH Exception:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update user" },
      { status: 500 }
    );
  }
}
