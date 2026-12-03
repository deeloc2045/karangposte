import { NextResponse } from "next/server";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code")?.trim().toUpperCase();

  if (!code) {
    return NextResponse.json(
      { error: "Veuillez fournir un code de suivi (ex: KP-2026-XXXX)." },
      { status: 400 }
    );
  }

  if (!isServerSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Base de données Supabase non configurée." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("track_civil_status_request", {
    p_tracking_code: code,
  });

  if (error) {
    return NextResponse.json(
      { error: "Impossible de consulter ce dossier : " + error.message },
      { status: 500 }
    );
  }

  const record = Array.isArray(data) ? data[0] : data;
  if (!record) {
    return NextResponse.json(
      { error: `Aucune demande trouvée avec le code ${code}.` },
      { status: 404 }
    );
  }

  return NextResponse.json({ request: record });
}
