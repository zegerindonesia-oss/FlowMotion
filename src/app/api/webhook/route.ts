import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabaseAdmin } from "@/lib/supabase";

function generateLicenseCode(prefix = "FLOW-PRO"): string {
  const seg1 = crypto.randomBytes(2).toString("hex").toUpperCase();
  const seg2 = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}-${seg1}-${seg2}`;
}

/**
 * Webhook siap sambung ke Mayar / Midtrans / Lynk.id.
 * Kirim header `x-webhook-secret` sesuai PAYMENT_WEBHOOK_SECRET di .env.local.
 */
export async function POST(req: NextRequest) {
  try {
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;
    const incomingSecret = req.headers.get("x-webhook-secret");

    if (secret && incomingSecret !== secret) {
      return NextResponse.json({ error: "Unauthorized webhook" }, { status: 401 });
    }

    const payload = await req.json();
    const provider = String(payload.provider || "mayar");
    const externalId = String(payload.order_id || payload.id || `ord-${Date.now()}`);
    const buyerEmail = String(payload.email || payload.customer_email || "");
    const amountIdr = Number(payload.amount || 199000);
    const plan = amountIdr >= 450000 ? "agency" : "pro";
    const creditsGranted = plan === "agency" ? 500 : 150;

    if (!buyerEmail) {
      return NextResponse.json({ error: "Email pembeli tidak ditemukan." }, { status: 400 });
    }

    const code = generateLicenseCode(plan === "agency" ? "FLOW-AGY" : "FLOW-PRO");
    const admin = getSupabaseAdmin();

    if (admin) {
      const { data: keyRow, error: keyErr } = await admin
        .from("license_keys")
        .insert({
          code,
          plan,
          credits_granted: creditsGranted,
          buyer_email: buyerEmail,
          order_ref: externalId,
        })
        .select("id")
        .single();

      if (keyErr) {
        return NextResponse.json({ error: keyErr.message }, { status: 500 });
      }

      await admin.from("orders").insert({
        provider,
        external_id: externalId,
        buyer_email: buyerEmail,
        amount_idr: amountIdr,
        status: "paid",
        license_key_id: keyRow.id,
        raw_payload: payload,
      });
    }

    return NextResponse.json({
      ok: true,
      licenseCode: code,
      plan,
      creditsGranted,
      buyerEmail,
    });
  } catch (error) {
    console.error("[/api/webhook] error:", error);
    return NextResponse.json({ error: "Webhook gagal diproses." }, { status: 500 });
  }
}
