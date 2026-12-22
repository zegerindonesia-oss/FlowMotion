import { NextRequest, NextResponse } from "next/server";
import { DEMO_LICENSE_CODES } from "@/lib/credits";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const { code, userId, email } = (await req.json()) as {
      code: string;
      userId?: string;
      email?: string;
    };

    const normalized = String(code || "").trim().toUpperCase();
    if (!normalized) {
      return NextResponse.json(
        { error: "Masukkan kode lisensi terlebih dahulu." },
        { status: 400 }
      );
    }

    const admin = getSupabaseAdmin();

    // Production path: Supabase license_keys table
    if (admin && userId) {
      const { data: license, error } = await admin
        .from("license_keys")
        .select("*")
        .eq("code", normalized)
        .eq("is_active", true)
        .is("redeemed_by", null)
        .single();

      if (error || !license) {
        return NextResponse.json(
          { error: "Kode lisensi tidak valid atau sudah digunakan." },
          { status: 404 }
        );
      }

      const { error: updateLicenseErr } = await admin
        .from("license_keys")
        .update({
          redeemed_by: userId,
          redeemed_at: new Date().toISOString(),
          buyer_email: email || null,
        })
        .eq("id", license.id);

      if (updateLicenseErr) {
        return NextResponse.json(
          { error: "Gagal mengaktifkan lisensi." },
          { status: 500 }
        );
      }

      const { data: profile } = await admin
        .from("profiles")
        .select("credits")
        .eq("id", userId)
        .single();

      const nextCredits = (profile?.credits || 0) + license.credits_granted;

      await admin
        .from("profiles")
        .update({
          plan: license.plan,
          credits: nextCredits,
          updated_at: new Date().toISOString(),
        })
        .eq("id", userId);

      await admin.from("credit_transactions").insert({
        user_id: userId,
        amount: license.credits_granted,
        action: "redeem",
        metadata: { code: normalized },
      });

      return NextResponse.json({
        success: true,
        plan: license.plan,
        creditsGranted: license.credits_granted,
        totalCredits: nextCredits,
        message: `Lisensi ${license.plan.toUpperCase()} aktif! +${license.credits_granted} kredit AI ditambahkan.`,
      });
    }

    // Local / Demo fallback path
    const demoLicense = DEMO_LICENSE_CODES[normalized];
    if (!demoLicense) {
      return NextResponse.json(
        {
          error:
            "Kode tidak ditemukan. Coba kode demo: FLOW-PRO-2026-DEMO atau FLOW-AGENCY-2026",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      demoMode: true,
      plan: demoLicense.plan,
      creditsGranted: demoLicense.credits,
      message: `${demoLicense.label} berhasil diaktifkan!`,
    });
  } catch (error) {
    console.error("[/api/redeem] error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memverifikasi kode lisensi." },
      { status: 500 }
    );
  }
}
