import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DOCUMENT_CATALOG } from "@/lib/constants";
import { sendCitizenStatusNotification } from "@/lib/notifications";
import type { RequestStatus } from "@/types/database";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (
      !profile ||
      !["agent_etat_civil", "admin_mairie"].includes(profile.role)
    ) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }

    const body = await request.json();
    const { status, admin_notes } = body as {
      status: RequestStatus;
      admin_notes?: string;
    };

    const { data: updated, error } = await supabase
      .from("civil_status_requests")
      .update({
        status,
        admin_notes: admin_notes ?? null,
        assigned_to: user.id,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { error: error?.message || "Mise à jour impossible" },
        { status: 500 }
      );
    }

    const docLabel =
      DOCUMENT_CATALOG.find((d) => d.type === updated.document_type)?.label ??
      updated.document_type;

    const notificationResult = await sendCitizenStatusNotification({
      phone: updated.citizen_phone,
      citizenName: updated.citizen_name,
      trackingCode: updated.tracking_code,
      documentLabel: docLabel,
      status: updated.status,
      adminNotes: updated.admin_notes,
    });

    return NextResponse.json({
      success: true,
      request: updated,
      notification: notificationResult,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur serveur" },
      { status: 500 }
    );
  }
}
