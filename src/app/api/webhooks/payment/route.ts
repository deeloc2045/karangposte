import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * Webhook pour confirmer le paiement des taxes / frais d'actes
 * via Wave Sénégal ou Orange Money.
 */
export async function POST(request: Request) {
  try {
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;
    const signature = request.headers.get("x-webhook-secret");

    if (secret && signature !== secret) {
      return NextResponse.json({ error: "Signature invalide" }, { status: 401 });
    }

    const body = await request.json();
    const { tracking_code, payment_reference, provider, status } = body as {
      tracking_code?: string;
      payment_reference?: string;
      provider?: "wave" | "orange_money";
      status?: "succeeded" | "failed";
    };

    if (!tracking_code || !payment_reference) {
      return NextResponse.json(
        { error: "tracking_code et payment_reference requis" },
        { status: 400 }
      );
    }

    if (status !== "succeeded") {
      return NextResponse.json({ received: true, updated: false });
    }

    const supabaseAdmin = createAdminClient();
    const { error } = await supabaseAdmin
      .from("civil_status_requests")
      .update({
        payment_status: "paid",
        payment_reference: `${provider ?? "mobile_money"}:${payment_reference}`,
      })
      .eq("tracking_code", tracking_code.trim().toUpperCase());

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ received: true, updated: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur webhook" },
      { status: 500 }
    );
  }
}
