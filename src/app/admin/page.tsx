import React from "react";
import { redirect } from "next/navigation";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type {
  CivilStatusRequest,
  DioytouPost,
  NewsAnnouncement,
  Profile,
} from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard Administrateur",
};

export default async function AdminPage() {
  if (!isServerSupabaseConfigured()) {
    redirect("/admin/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const typedProfile = profile as Profile | null;
  const allowedRoles = ["agent_etat_civil", "moderateur", "admin_mairie"];

  if (!typedProfile || !allowedRoles.includes(typedProfile.role)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#DC2626]">Accès non autorisé</h1>
        <p className="text-sm text-slate-600">
          Votre compte ({user.email}) ne dispose pas des privilèges d&apos;agent
          ou d&apos;administrateur de la Mairie de Karang Poste.
        </p>
      </div>
    );
  }

  const [requestsRes, dioytouRes, newsRes] = await Promise.all([
    supabase
      .from("civil_status_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("dioytou_posts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("news_announcements")
      .select("*")
      .order("published_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <AdminDashboardClient
      profile={typedProfile}
      initialRequests={(requestsRes.data as CivilStatusRequest[]) ?? []}
      initialDioytou={(dioytouRes.data as DioytouPost[]) ?? []}
      initialNews={(newsRes.data as NewsAnnouncement[]) ?? []}
    />
  );
}
