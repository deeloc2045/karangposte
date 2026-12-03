"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Crown,
  Landmark,
  Megaphone,
  Users,
  Phone,
  ShieldCheck,
  Save,
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  LogOut,
  ArrowLeft,
  KeyRound,
  Copy,
  Check,
  Upload,
} from "lucide-react";
import { Emblem } from "@/components/Emblem";
import { PortraitCropModal } from "@/components/admin/PortraitCropModal";
import { createClient } from "@/lib/supabase/client";
import { NEWS_CATEGORY_META } from "@/lib/constants";
import type {
  CouncilMember,
  MunicipalProject,
  NewsAnnouncement,
  NewsCategory,
  Profile,
  ProjectStatus,
  SiteSettingsBundle,
  UserRole,
} from "@/types/database";

interface Props {
  profile: Profile;
  initialSettings: SiteSettingsBundle;
  initialProjects: MunicipalProject[];
  initialNews: NewsAnnouncement[];
  initialProfiles: Profile[];
  settingsTableReady: boolean;
}

type SectionTab =
  | "mayor"
  | "projects"
  | "news"
  | "council"
  | "contact"
  | "users";

export function PortailAdminClient({
  profile,
  initialSettings,
  initialProjects,
  initialNews,
  initialProfiles,
  settingsTableReady,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<SectionTab>("mayor");
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null
  );
  const [saving, setSaving] = useState(false);

  // 1. Mot du Maire & Chiffres Clés
  const [mayor, setMayor] = useState(initialSettings.mayor_message);
  const [figures, setFigures] = useState(initialSettings.key_figures);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);

  // 2. Projets
  const [projects, setProjects] = useState<MunicipalProject[]>(initialProjects);
  const [newProj, setNewProj] = useState({
    title: "",
    sector: "Infrastructures",
    quartier: "Escale / RN5",
    budget_fcfa: 10000000,
    progress_percent: 0,
    status: "planifie" as ProjectStatus,
    description: "",
    fiscal_year: 2026,
  });

  // 3. Actualités
  const [newsList, setNewsList] = useState<NewsAnnouncement[]>(initialNews);
  const [newNews, setNewNews] = useState({
    title: "",
    category: "actualite" as NewsCategory,
    summary: "",
    content: "",
    is_urgent: false,
  });

  // 4. Conseil Municipal
  const [council, setCouncil] = useState<CouncilMember[]>(
    initialSettings.municipal_council
  );

  // 5. Coordonnées
  const [contact, setContact] = useState(initialSettings.contact_info);

  // 6. Utilisateurs & Rôles (Activation Agent + Code généré)
  const [profiles, setProfiles] = useState<Profile[]>(initialProfiles);
  const [agentEmail, setAgentEmail] = useState("");
  const [agentName, setAgentName] = useState("");
  const [agentRole, setAgentRole] = useState<UserRole>("agent_etat_civil");
  const [generatedAccess, setGeneratedAccess] = useState<{
    email: string;
    code: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  function notify(type: "ok" | "err", msg: string) {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  }

  async function handleMayorPhotoUpload(file: File) {
    setUploadingPhoto(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `mayor/portrait-${Date.now()}.${ext}`;
      const { data: upData, error: upError } = await supabase.storage
        .from("municipal-documents")
        .upload(filePath, file, { upsert: true });

      if (upError) throw new Error(upError.message);

      const { data: urlData } = supabase.storage
        .from("municipal-documents")
        .getPublicUrl(upData.path);

      const nextMayor = { ...mayor, photo_url: urlData.publicUrl };
      setMayor(nextMayor);
      await saveSetting("mayor_message", nextMayor);
    } catch (err) {
      notify(
        "err",
        err instanceof Error ? err.message : "Erreur lors de l'envoi de la photo."
      );
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function saveSetting(key: string, value: unknown) {
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("site_settings")
        .upsert({ key, value }, { onConflict: "key" });

      if (error) throw new Error(error.message);
      notify("ok", "Modifications enregistrées et publiées sur le site.");
      router.refresh();
    } catch (err) {
      notify(
        "err",
        err instanceof Error ? err.message : "Erreur lors de la sauvegarde."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("municipal_projects")
        .insert(newProj)
        .select()
        .single();
      if (error) throw new Error(error.message);
      setProjects((prev) => [data as MunicipalProject, ...prev]);
      setNewProj({
        title: "",
        sector: "Infrastructures",
        quartier: "Escale / RN5",
        budget_fcfa: 10000000,
        progress_percent: 0,
        status: "planifie",
        description: "",
        fiscal_year: 2026,
      });
      notify("ok", "Nouveau projet ajouté.");
      router.refresh();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Erreur projet.");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateProject(proj: MunicipalProject) {
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("municipal_projects")
        .update({
          progress_percent: proj.progress_percent,
          status: proj.status,
          budget_fcfa: proj.budget_fcfa,
        })
        .eq("id", proj.id);
      if (error) throw new Error(error.message);
      notify("ok", "Projet mis à jour.");
      router.refresh();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Erreur.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProject(id: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from("municipal_projects")
      .delete()
      .eq("id", id);
    if (!error) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      notify("ok", "Projet supprimé.");
    }
  }

  async function handleCreateNews(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const slug =
        newNews.title
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") +
        "-" +
        Date.now().toString().slice(-4);

      const { data, error } = await supabase
        .from("news_announcements")
        .insert({
          ...newNews,
          slug,
          is_published: true,
          author_id: profile.id,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      setNewsList((prev) => [data as NewsAnnouncement, ...prev]);
      setNewNews({
        title: "",
        category: "actualite",
        summary: "",
        content: "",
        is_urgent: false,
      });
      notify("ok", "Actualité publiée.");
      router.refresh();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Erreur.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleNews(item: NewsAnnouncement) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("news_announcements")
      .update({ is_published: !item.is_published })
      .eq("id", item.id)
      .select()
      .single();
    if (!error && data) {
      setNewsList((prev) =>
        prev.map((n) => (n.id === item.id ? (data as NewsAnnouncement) : n))
      );
    }
  }

  async function handleDeleteNews(id: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from("news_announcements")
      .delete()
      .eq("id", id);
    if (!error) {
      setNewsList((prev) => prev.filter((n) => n.id !== id));
      notify("ok", "Actualité supprimée.");
    }
  }

  async function handleActivateAgent(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setGeneratedAccess(null);
    try {
      const res = await fetch("/api/admin/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: agentEmail,
          full_name: agentName,
          role: agentRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Activation impossible");

      setGeneratedAccess({
        email: data.profile.email,
        code: data.accessCode,
      });
      setProfiles((prev) => {
        const exists = prev.some((p) => p.id === data.profile.id);
        return exists
          ? prev.map((p) => (p.id === data.profile.id ? data.profile : p))
          : [data.profile, ...prev];
      });
      setAgentEmail("");
      setAgentName("");
      notify("ok", "Compte agent activé et code généré !");
    } catch (err) {
      notify(
        "err",
        err instanceof Error ? err.message : "Erreur activation agent."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleRegenerateCode(u: Profile) {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: u.email,
          full_name: u.full_name,
          role: u.role === "citoyen" ? "agent_etat_civil" : u.role,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur régénération");
      setGeneratedAccess({
        email: data.profile.email,
        code: data.accessCode,
      });
      setProfiles((prev) =>
        prev.map((p) => (p.id === data.profile.id ? data.profile : p))
      );
      notify("ok", `Nouveau code généré pour ${u.email}`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Erreur.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRoleChange(userId: string, role: UserRole) {
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({ role })
        .eq("id", userId);
      if (error) throw new Error(error.message);
      setProfiles((prev) =>
        prev.map((p) => (p.id === userId ? { ...p, role } : p))
      );
      notify("ok", "Rôle utilisateur mis à jour.");
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Erreur rôle.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  const MENU: { id: SectionTab; label: string; icon: React.ElementType }[] = [
    { id: "mayor", label: "Mot du Maire & Chiffres", icon: Crown },
    { id: "projects", label: "Projets & Budget", icon: Landmark },
    { id: "news", label: "Actualités & Arrêtés", icon: Megaphone },
    { id: "council", label: "Conseil Municipal", icon: Users },
    { id: "contact", label: "Coordonnées & Horaires", icon: Phone },
    { id: "users", label: "Agents & Permissions", icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Bar Portail Administration */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#1E4D12] p-6 text-white shadow-md border-b-4 border-[#FF77CE]">
        <div className="flex items-center gap-4">
          <Emblem className="h-14 w-14 shrink-0 ring-2 ring-[#FFD15C]" />
          <div>
            <span className="inline-block rounded-full bg-[#FFD15C] px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-[#1E4D12]">
              Portail Administration • CMS Global
            </span>
            <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">
              Gestion Complète du Site — Mairie de Karang Poste
            </h1>
            <p className="text-xs text-emerald-100/80">
              Super Admin : {profile.full_name || profile.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Espace Agent
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-black/25 px-3.5 py-2 text-xs font-bold text-white hover:bg-black/40"
          >
            <LogOut className="h-3.5 w-3.5" />
            Déconnexion
          </button>
        </div>
      </div>

      {!settingsTableReady && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <strong>Action requise dans Supabase :</strong> la table{" "}
            <code>public.site_settings</code> n&apos;est pas encore créée.
            Exécutez la section 11 de <code>supabase/schema.sql</code> dans
            votre SQL Editor Supabase pour activer la sauvegarde du Mot du Maire,
            du Conseil Municipal et des Coordonnées.
          </div>
        </div>
      )}

      {toast && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-sm font-semibold ${
            toast.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-[#2F6F1E]"
              : "border-red-200 bg-red-50 text-[#DC2626]"
          }`}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          {toast.msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar Navigation CMS */}
        <aside className="lg:col-span-3 space-y-1.5">
          {MENU.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold transition-colors ${
                  active
                    ? "bg-[#2F6F1E] text-white shadow-sm"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-[#FFD15C]" : "text-[#2F6F1E]"
                  }`}
                />
                {item.label}
              </button>
            );
          })}
        </aside>

        {/* Contenu CMS */}
        <div className="lg:col-span-9 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          {/* 1. MOT DU MAIRE & CHIFFRES CLÉS */}
          {tab === "mayor" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Mot du Maire (Page d&apos;Accueil)
                </h2>
                <p className="text-xs text-slate-500">
                  Modifiez le discours officiel et les 4 chiffres clés affichés
                  sur la page d&apos;accueil.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={mayor.badge}
                    onChange={(e) =>
                      setMayor({ ...mayor, badge: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Signature / Auteur
                  </label>
                  <input
                    type="text"
                    value={mayor.author}
                    onChange={(e) =>
                      setMayor({ ...mayor, author: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Titre principal
                </label>
                <input
                  type="text"
                  value={mayor.title}
                  onChange={(e) =>
                    setMayor({ ...mayor, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Texte du Mot du Maire
                </label>
                <textarea
                  rows={5}
                  value={mayor.quote}
                  onChange={(e) =>
                    setMayor({ ...mayor, quote: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3">
                <p className="text-xs font-bold text-slate-700">
                  Photo portrait du Maire (affichée sur la page d&apos;accueil)
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  {mayor.photo_url ? (
                    <Image
                      src={mayor.photo_url}
                      alt="Portrait du Maire"
                      width={88}
                      height={88}
                      className="h-22 w-22 rounded-2xl object-cover border-2 border-[#FFD15C] shadow-sm"
                    />
                  ) : (
                    <div className="flex h-22 w-22 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-[11px] text-slate-400 text-center px-2">
                      Aucune photo
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#2F6F1E] bg-white px-4 py-2 text-xs font-bold text-[#2F6F1E] hover:bg-[#2F6F1E]/5">
                      {uploadingPhoto ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      {mayor.photo_url
                        ? "Changer le portrait"
                        : "Importer une photo"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === "string") {
                                setCropImageSrc(reader.result);
                              }
                            };
                            reader.readAsDataURL(f);
                            e.target.value = "";
                          }
                        }}
                      />
                    </label>
                    {mayor.photo_url && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextMayor = { ...mayor, photo_url: null };
                          setMayor(nextMayor);
                          saveSetting("mayor_message", nextMayor);
                        }}
                        className="rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-bold text-[#DC2626] hover:bg-red-50"
                      >
                        Retirer
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => saveSetting("mayor_message", mayor)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2F6F1E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1E4D12]"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Enregistrer le Mot du Maire
              </button>

              <hr className="border-slate-100" />

              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Chiffres Clés de la Commune
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {figures.map((fig, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 space-y-2"
                    >
                      <input
                        type="text"
                        value={fig.value}
                        onChange={(e) => {
                          const next = [...figures];
                          next[i] = { ...next[i], value: e.target.value };
                          setFigures(next);
                        }}
                        placeholder="Valeur (ex: 15 000+)"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-bold"
                      />
                      <input
                        type="text"
                        value={fig.label}
                        onChange={(e) => {
                          const next = [...figures];
                          next[i] = { ...next[i], label: e.target.value };
                          setFigures(next);
                        }}
                        placeholder="Libellé"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveSetting("key_figures", figures)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2F6F1E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1E4D12]"
                >
                  <Save className="h-4 w-4" />
                  Enregistrer les Chiffres Clés
                </button>
              </div>
            </div>
          )}

          {/* 2. PROJETS & BUDGET */}
          {tab === "projects" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-slate-900">
                Projets Municipaux & Transparence
              </h2>

              <form
                onSubmit={handleCreateProject}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3"
              >
                <p className="text-xs font-bold uppercase text-[#2F6F1E]">
                  Ajouter un nouveau projet
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Titre du projet"
                    value={newProj.title}
                    onChange={(e) =>
                      setNewProj({ ...newProj, title: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Secteur (ex: Santé, Éducation)"
                    value={newProj.sector}
                    onChange={(e) =>
                      setNewProj({ ...newProj, sector: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Quartier(s)"
                    value={newProj.quartier}
                    onChange={(e) =>
                      setNewProj({ ...newProj, quartier: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Budget (FCFA)"
                    value={newProj.budget_fcfa}
                    onChange={(e) =>
                      setNewProj({
                        ...newProj,
                        budget_fcfa: Number(e.target.value),
                      })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Description du chantier..."
                  value={newProj.description}
                  onChange={(e) =>
                    setNewProj({ ...newProj, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6F1E] px-4 py-2 text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" /> Ajouter le projet
                </button>
              </form>

              <div className="space-y-3">
                {projects.map((p, idx) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-200 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-[#2F6F1E]">
                          {p.sector} • {p.quartier}
                        </span>
                        <h3 className="font-bold text-slate-900">{p.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(p.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-4 items-center">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">
                          Avancement (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={p.progress_percent}
                          onChange={(e) => {
                            const next = [...projects];
                            next[idx] = {
                              ...next[idx],
                              progress_percent: Number(e.target.value),
                            };
                            setProjects(next);
                          }}
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">
                          Statut
                        </label>
                        <select
                          value={p.status}
                          onChange={(e) => {
                            const next = [...projects];
                            next[idx] = {
                              ...next[idx],
                              status: e.target.value as ProjectStatus,
                            };
                            setProjects(next);
                          }}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm"
                        >
                          <option value="planifie">Planifié</option>
                          <option value="en_cours">En cours</option>
                          <option value="acheve">Achevé</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">
                          Budget (FCFA)
                        </label>
                        <input
                          type="number"
                          value={p.budget_fcfa}
                          onChange={(e) => {
                            const next = [...projects];
                            next[idx] = {
                              ...next[idx],
                              budget_fcfa: Number(e.target.value),
                            };
                            setProjects(next);
                          }}
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleUpdateProject(projects[idx])}
                        className="mt-4 rounded-lg bg-[#2F6F1E]/10 px-3 py-2 text-xs font-bold text-[#2F6F1E] hover:bg-[#2F6F1E]/20"
                      >
                        Mettre à jour
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. ACTUALITÉS & ARRÊTÉS */}
          {tab === "news" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-slate-900">
                Actualités, Arrêtés & Appels d&apos;Offres
              </h2>
              <form
                onSubmit={handleCreateNews}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Titre de l'actualité ou arrêté"
                    value={newNews.title}
                    onChange={(e) =>
                      setNewNews({ ...newNews, title: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                  <select
                    value={newNews.category}
                    onChange={(e) =>
                      setNewNews({
                        ...newNews,
                        category: e.target.value as NewsCategory,
                      })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="actualite">Actualité</option>
                    <option value="arrete">Arrêté Municipal</option>
                    <option value="appel_offres">Appel d&apos;Offres</option>
                    <option value="evenement">Événement</option>
                    <option value="alerte">Alerte Urgente</option>
                  </select>
                </div>
                <input
                  required
                  placeholder="Résumé court"
                  value={newNews.summary}
                  onChange={(e) =>
                    setNewNews({ ...newNews, summary: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Contenu complet..."
                  value={newNews.content}
                  onChange={(e) =>
                    setNewNews({ ...newNews, content: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#DC2626]">
                    <input
                      type="checkbox"
                      checked={newNews.is_urgent}
                      onChange={(e) =>
                        setNewNews({ ...newNews, is_urgent: e.target.checked })
                      }
                    />
                    Marquer Urgent
                  </label>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6F1E] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Plus className="h-4 w-4" /> Publier
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {newsList.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                  >
                    <div>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          NEWS_CATEGORY_META[item.category].badgeClass
                        }`}
                      >
                        {NEWS_CATEGORY_META[item.category].label}
                      </span>
                      <p className="mt-1 font-bold text-slate-900">
                        {item.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleNews(item)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                          item.is_published
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.is_published ? "Publié" : "Brouillon"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteNews(item.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. CONSEIL MUNICIPAL */}
          {tab === "council" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Équipe & Conseil Municipal (/commune)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Gérez les noms, fonctions et commissions affichés sur la
                    page La Commune.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCouncil([
                      ...council,
                      { role: "Conseiller", name: "", commission: "" },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-[#2F6F1E] px-3 py-1.5 text-xs font-bold text-[#2F6F1E]"
                >
                  <Plus className="h-3.5 w-3.5" /> Ajouter un membre
                </button>
              </div>

              <div className="space-y-3">
                {council.map((m, idx) => (
                  <div
                    key={idx}
                    className="grid gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 sm:grid-cols-12 items-center"
                  >
                    <input
                      value={m.role}
                      onChange={(e) => {
                        const next = [...council];
                        next[idx] = { ...next[idx], role: e.target.value };
                        setCouncil(next);
                      }}
                      placeholder="Fonction"
                      className="sm:col-span-3 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold"
                    />
                    <input
                      value={m.name}
                      onChange={(e) => {
                        const next = [...council];
                        next[idx] = { ...next[idx], name: e.target.value };
                        setCouncil(next);
                      }}
                      placeholder="Nom complet"
                      className="sm:col-span-4 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                    />
                    <input
                      value={m.commission}
                      onChange={(e) => {
                        const next = [...council];
                        next[idx] = {
                          ...next[idx],
                          commission: e.target.value,
                        };
                        setCouncil(next);
                      }}
                      placeholder="Commission"
                      className="sm:col-span-4 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setCouncil(council.filter((_, i) => i !== idx))
                      }
                      className="sm:col-span-1 flex justify-center text-slate-400 hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => saveSetting("municipal_council", council)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2F6F1E] px-5 py-2.5 text-sm font-bold text-white"
              >
                <Save className="h-4 w-4" /> Enregistrer le Conseil
              </button>
            </div>
          )}

          {/* 5. COORDONNÉES & HORAIRES */}
          {tab === "contact" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">
                Coordonnées & Informations Pratiques (/contact)
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Téléphone
                  </label>
                  <input
                    value={contact.phone}
                    onChange={(e) =>
                      setContact({ ...contact, phone: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Numéro WhatsApp
                  </label>
                  <input
                    value={contact.whatsapp}
                    onChange={(e) =>
                      setContact({ ...contact, whatsapp: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email officiel
                  </label>
                  <input
                    value={contact.email}
                    onChange={(e) =>
                      setContact({ ...contact, email: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Horaires d&apos;ouverture
                  </label>
                  <input
                    value={contact.hours}
                    onChange={(e) =>
                      setContact({ ...contact, hours: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Adresse de la Mairie
                </label>
                <input
                  value={contact.address}
                  onChange={(e) =>
                    setContact({ ...contact, address: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveSetting("contact_info", contact)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2F6F1E] px-5 py-2.5 text-sm font-bold text-white"
              >
                <Save className="h-4 w-4" /> Enregistrer les Coordonnées
              </button>
            </div>
          )}

          {/* 6. AGENTS & RÔLES */}
          {tab === "users" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Activation des Agents & Codes d&apos;Accès
                </h2>
                <p className="text-xs text-slate-500">
                  Seul l&apos;administrateur peut activer un email agent. Un
                  code d&apos;accès unique (mot de passe) est généré
                  automatiquement pour sa connexion à l&apos;Espace Agent.
                </p>
              </div>

              <form
                onSubmit={handleActivateAgent}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3"
              >
                <p className="text-xs font-bold uppercase text-[#2F6F1E] flex items-center gap-1.5">
                  <KeyRound className="h-4 w-4" />
                  Activer un nouvel agent et générer son code
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="email"
                    required
                    value={agentEmail}
                    onChange={(e) => setAgentEmail(e.target.value)}
                    placeholder="Email de l'agent *"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    placeholder="Nom complet"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                  <select
                    value={agentRole}
                    onChange={(e) => setAgentRole(e.target.value as UserRole)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold"
                  >
                    <option value="agent_etat_civil">
                      Agent d&apos;État Civil
                    </option>
                    <option value="moderateur">Modérateur Dioytou</option>
                    <option value="admin_mairie">Super Admin</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2F6F1E] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E4D12]"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <KeyRound className="h-4 w-4 text-[#FFD15C]" />
                  )}
                  Activer l&apos;email & Générer le code
                </button>
              </form>

              {generatedAccess && (
                <div className="rounded-2xl border-2 border-[#2F6F1E] bg-emerald-50 p-5 space-y-2">
                  <p className="text-xs font-bold uppercase text-[#2F6F1E]">
                    Code d&apos;accès généré (à transmettre à l&apos;agent)
                  </p>
                  <p className="text-sm text-slate-700">
                    Email : <strong>{generatedAccess.email}</strong>
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <code className="rounded-xl bg-white px-4 py-2 text-lg font-extrabold tracking-widest text-[#1E4D12] border border-emerald-200">
                      {generatedAccess.code}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedAccess.code);
                        setCopiedCode(true);
                        setTimeout(() => setCopiedCode(false), 2000);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6F1E] px-3 py-2 text-xs font-bold text-white"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Copié
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copier le code
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {profiles.map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <p className="font-bold text-slate-900 text-sm">
                        {u.full_name || "Utilisateur"}
                      </p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={u.role}
                        disabled={saving || u.id === profile.id}
                        onChange={(e) =>
                          handleRoleChange(u.id, e.target.value as UserRole)
                        }
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800"
                      >
                        <option value="citoyen">Désactivé (Citoyen)</option>
                        <option value="agent_etat_civil">
                          Agent d&apos;État Civil
                        </option>
                        <option value="moderateur">Modérateur Dioytou</option>
                        <option value="admin_mairie">
                          Super Admin (admin_mairie)
                        </option>
                      </select>
                      {u.id !== profile.id && u.email && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleRegenerateCode(u)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#2F6F1E]/30 bg-[#2F6F1E]/5 px-3 py-2 text-xs font-bold text-[#2F6F1E] hover:bg-[#2F6F1E]/15"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          Régénérer code
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {cropImageSrc && (
        <PortraitCropModal
          imageSrc={cropImageSrc}
          onCancel={() => setCropImageSrc(null)}
          onConfirm={(croppedFile) => {
            setCropImageSrc(null);
            handleMayorPhotoUpload(croppedFile);
          }}
        />
      )}
    </div>
  );
}
