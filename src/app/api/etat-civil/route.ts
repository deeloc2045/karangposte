import { NextResponse } from "next/server";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";
import { DOCUMENT_CATALOG } from "@/lib/constants";
import { generateTrackingCode, sendCitizenStatusNotification } from "@/lib/notifications";
import type { DocumentType } from "@/types/database";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      document_type,
      citizen_name,
      citizen_phone,
      citizen_email,
      quartier,
      metadata,
      attachment_url,
    } = body as {
      document_type: DocumentType;
      citizen_name: string;
      citizen_phone: string;
      citizen_email?: string;
      quartier: string;
      metadata?: Record<string, string>;
      attachment_url?: string | null;
    };

    if (!document_type || !citizen_name?.trim() || !citizen_phone?.trim() || !quartier?.trim()) {
      return NextResponse.json(
        { error: "Veuillez renseigner tous les champs obligatoires." },
        { status: 400 }
      );
    }

    const catalogItem = DOCUMENT_CATALOG.find((item) => item.type === document_type);
    if (!catalogItem) {
      return NextResponse.json(
        { error: "Type de document invalide." },
        { status: 400 }
      );
    }

    const trackingCode = generateTrackingCode();

    if (!isServerSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase n'est pas configuré sur cet environnement. Veuillez définir NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.",
        },
        { status: 503 }
      );
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("civil_status_requests")
      .insert({
        tracking_code: trackingCode,
        document_type,
        citizen_name: citizen_name.trim(),
        citizen_phone: citizen_phone.trim(),
        citizen_email: citizen_email?.trim() || null,
        quartier: quartier.trim(),
        metadata: metadata ?? {},
        attachment_url: attachment_url ?? null,
        status: "pending",
        fee_fcfa: catalogItem.feeFcfa,
      })
      .select("id, tracking_code, status, fee_fcfa, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Erreur lors de l'enregistrement de la demande : " + error.message },
        { status: 500 }
      );
    }

    // Notification SMS / WhatsApp non bloquante
    await sendCitizenStatusNotification({
      phone: citizen_phone.trim(),
      citizenName: citizen_name.trim(),
      trackingCode: data.tracking_code,
      documentLabel: catalogItem.label,
      status: "pending",
    });

    return NextResponse.json({
      success: true,
      request: data,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur serveur inattendue" },
      { status: 500 }
    );
  }
}
