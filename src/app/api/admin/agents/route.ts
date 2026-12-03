import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import type { UserRole } from "@/types/database";

function generateAgentAccessCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(8);
  let part1 = "";
  let part2 = "";
  for (let i = 0; i < 4; i++) {
    part1 += chars[bytes[i] % chars.length];
    part2 += chars[bytes[i + 4] % chars.length];
  }
  return `KRP-${part1}-${part2}`;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const { data: callerProfile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!callerProfile || callerProfile.role !== "admin_mairie") {
      return NextResponse.json(
        { error: "Réservé au Super Administrateur (admin_mairie)." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { email, full_name, role } = body as {
      email?: string;
      full_name?: string;
      role?: UserRole;
    };

    const cleanEmail = email?.trim().toLowerCase();
    const targetRole: UserRole = role ?? "agent_etat_civil";

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return NextResponse.json(
        { error: "Veuillez saisir une adresse email valide." },
        { status: 400 }
      );
    }

    if (
      !["agent_etat_civil", "moderateur", "admin_mairie", "citoyen"].includes(
        targetRole
      )
    ) {
      return NextResponse.json({ error: "Rôle invalide." }, { status: 400 });
    }

    const supabaseAdmin = createAdminClient();
    const accessCode = generateAgentAccessCode();

    // Vérifier si l'utilisateur existe déjà dans Supabase Auth
    const { data: usersPage, error: listErr } =
      await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });

    if (listErr) {
      return NextResponse.json({ error: listErr.message }, { status: 500 });
    }

    const existingUser = usersPage.users.find(
      (u) => u.email?.toLowerCase() === cleanEmail
    );

    let targetUserId: string;

    if (existingUser) {
      const { error: updateErr } =
        await supabaseAdmin.auth.admin.updateUserById(existingUser.id, {
          password: accessCode,
          email_confirm: true,
          user_metadata: {
            full_name: full_name?.trim() || existingUser.user_metadata?.full_name,
            role: targetRole,
          },
        });
      if (updateErr) {
        return NextResponse.json({ error: updateErr.message }, { status: 500 });
      }
      targetUserId = existingUser.id;
    } else {
      const { data: created, error: createErr } =
        await supabaseAdmin.auth.admin.createUser({
          email: cleanEmail,
          password: accessCode,
          email_confirm: true,
          user_metadata: {
            full_name: full_name?.trim() || cleanEmail,
            role: targetRole,
          },
        });
      if (createErr || !created.user) {
        return NextResponse.json(
          { error: createErr?.message || "Création impossible" },
          { status: 500 }
        );
      }
      targetUserId = created.user.id;
    }

    const { data: upsertedProfile, error: profileErr } = await supabaseAdmin
      .from("profiles")
      .upsert(
        {
          id: targetUserId,
          email: cleanEmail,
          full_name: full_name?.trim() || cleanEmail,
          role: targetRole,
        },
        { onConflict: "id" }
      )
      .select("*")
      .single();

    if (profileErr) {
      return NextResponse.json({ error: profileErr.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      profile: upsertedProfile,
      accessCode,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur serveur" },
      { status: 500 }
    );
  }
}
