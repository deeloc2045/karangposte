import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/data";
import { PortailAdminClient } from "@/components/admin/PortailAdminClient";
import type {
  MunicipalProject,
  NewsAnnouncement,
  Profile,
} from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Portail Administration | CMS Mairie de Karang Poste",
};

export default async function PortailAdminPage() {
  if (!isServerSupabaseConfigured()) {
    redirect("/admin/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login?redirect=/portail-admin");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const typedProfile = profile as Profile | null;

  if (!typedProfile || typedProfile.role !== "admin_mairie") {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#DC2626]">
          Accès réservé au Super Administrateur
        </h1>
        <p className="text-sm text-slate-600">
          Le Portail Administration (CMS global du site) est réservé uniquement
          au Super Administrateur (<code>admin_mairie</code>). Les agents
          doivent utiliser l&apos;Espace Agent.
        </p>
        <Link
          href="/admin"
          className="inline-flex items-center rounded-xl bg-[#2F6F1E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1E4D12]"
        >
          Aller à l&apos;Espace Agent
        </Link>
      </div>
    );
  }

  const [settings, settingsCheck, projectsRes, newsRes, profilesRes] =
    await Promise.all([
      getSiteSettings(),
      supabase.from("site_settings").select("key").limit(1),
      supabase
        .from("municipal_projects")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("news_announcements")
        .select("*")
        .order("published_at", { ascending: false }),
      supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

  return (
    <PortailAdminClient
      profile={typedProfile}
      initialSettings={settings}
      initialProjects={(projectsRes.data as MunicipalProject[]) ?? []}
      initialNews={(newsRes.data as NewsAnnouncement[]) ?? []}
      initialProfiles={(profilesRes.data as Profile[]) ?? []}
      settingsTableReady={!settingsCheck.error}
    />
  );
}
