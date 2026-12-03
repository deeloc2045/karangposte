"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  MessageSquare,
  Megaphone,
  LogOut,
  Eye,
  CheckCircle2,
  Loader2,
  X,
  PlusCircle,
  ExternalLink,
} from "lucide-react";
import {
  DOCUMENT_CATALOG,
  DIOYTOU_CATEGORY_META,
  DIOYTOU_STATUS_META,
  NEWS_CATEGORY_META,
  REQUEST_STATUS_META,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { Emblem } from "@/components/Emblem";
import type {
  CivilStatusRequest,
  DioytouPost,
  DioytouStatus,
  NewsAnnouncement,
  NewsCategory,
  Profile,
  RequestStatus,
} from "@/types/database";

interface Props {
  profile: Profile;
  initialRequests: CivilStatusRequest[];
  initialDioytou: DioytouPost[];
  initialNews: NewsAnnouncement[];
}

export function AdminDashboardClient({
  profile,
  initialRequests,
  initialDioytou,
  initialNews,
}: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"etat-civil" | "dioytou" | "news">(
    "etat-civil"
  );

  // État civil
  const [requests, setRequests] =
    useState<CivilStatusRequest[]>(initialRequests);
  const [selectedRequest, setSelectedRequest] =
    useState<CivilStatusRequest | null>(null);
  const [editStatus, setEditStatus] = useState<RequestStatus>("pending");
  const [editNotes, setEditNotes] = useState("");
  const [signedAttachmentUrl, setSignedAttachmentUrl] = useState<string | null>(
    null
  );
  const [savingRequest, setSavingRequest] = useState(false);

  // Dioytou
  const [dioytouPosts, setDioytouPosts] =
    useState<DioytouPost[]>(initialDioytou);
  const [responseDrafts, setResponseDrafts] = useState<Record<string, string>>(
    {}
  );
  const [savingPostId, setSavingPostId] = useState<string | null>(null);

  // Actualités
  const [newsList, setNewsList] = useState<NewsAnnouncement[]>(initialNews);
  const [newsTitle, setNewsTitle] = useState("");
  const [newsCategory, setNewsCategory] = useState<NewsCategory>("actualite");
  const [newsSummary, setNewsSummary] = useState("");
  const [newsContent, setNewsContent] = useState("");
  const [newsUrgent, setNewsUrgent] = useState(false);
  const [publishingNews, setPublishingNews] = useState(false);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  async function openRequestModal(req: CivilStatusRequest) {
    setSelectedRequest(req);
    setEditStatus(req.status);
    setEditNotes(req.admin_notes ?? "");
    setSignedAttachmentUrl(null);

    if (req.attachment_url) {
      const supabase = createClient();
      const { data } = await supabase.storage
        .from("civil-status-attachments")
        .createSignedUrl(req.attachment_url, 300);
      if (data?.signedUrl) {
        setSignedAttachmentUrl(data.signedUrl);
      }
    }
  }

  async function saveRequestUpdate() {
    if (!selectedRequest) return;
    setSavingRequest(true);
    try {
      const res = await fetch(`/api/admin/requests/${selectedRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          admin_notes: editNotes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.request) {
        setRequests((prev) =>
          prev.map((r) => (r.id === data.request.id ? data.request : r))
        );
        setSelectedRequest(null);
      }
    } finally {
      setSavingRequest(false);
    }
  }

  async function updateDioytouPost(
    post: DioytouPost,
    updates: { status?: DioytouStatus; is_visible?: boolean; official_response?: string }
  ) {
    setSavingPostId(post.id);
    try {
      const supabase = createClient();
      const payload: Record<string, unknown> = { ...updates };
      if (updates.official_response !== undefined) {
        payload.responded_at = new Date().toISOString();
      }
      const { data, error } = await supabase
        .from("dioytou_posts")
        .update(payload)
        .eq("id", post.id)
        .select()
        .single();

      if (!error && data) {
        setDioytouPosts((prev) =>
          prev.map((p) => (p.id === post.id ? (data as DioytouPost) : p))
        );
      }
    } finally {
      setSavingPostId(null);
    }
  }

  async function publishNews(e: React.FormEvent) {
    e.preventDefault();
    setPublishingNews(true);
    try {
      const supabase = createClient();
      const slug =
        newsTitle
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
          title: newsTitle.trim(),
          slug,
          category: newsCategory,
          summary: newsSummary.trim(),
          content: newsContent.trim(),
          is_urgent: newsUrgent,
          is_published: true,
          author_id: profile.id,
        })
        .select()
        .single();

      if (!error && data) {
        setNewsList((prev) => [data as NewsAnnouncement, ...prev]);
        setNewsTitle("");
        setNewsSummary("");
        setNewsContent("");
        setNewsUrgent(false);
      }
    } finally {
      setPublishingNews(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Admin */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <Emblem className="h-12 w-12 shrink-0" />
          <div>
            <span className="inline-block rounded-full bg-[#2F6F1E]/10 px-2.5 py-0.5 text-xs font-bold uppercase text-[#2F6F1E]">
              Rôle : {profile.role}
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
              Tableau de Bord Administrateur
            </h1>
            <p className="text-xs text-slate-500">
              Connecté en tant que {profile.full_name || profile.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {profile.role === "admin_mairie" && (
            <Link
              href="/portail-admin"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2F6F1E] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E4D12]"
            >
              Portail Administration (CMS)
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </button>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("etat-civil")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
            activeTab === "etat-civil"
              ? "bg-[#0B5D3B] text-white"
              : "bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          <FileText className="h-4 w-4" />
          État Civil ({requests.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("dioytou")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
            activeTab === "dioytou"
              ? "bg-[#0B5D3B] text-white"
              : "bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          Modération Dioytou ({dioytouPosts.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("news")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
            activeTab === "news"
              ? "bg-[#0B5D3B] text-white"
              : "bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          <Megaphone className="h-4 w-4" />
          Actualités & Alertes ({newsList.length})
        </button>
      </div>

      {/* TAB 1 : GESTION ÉTAT CIVIL */}
      {activeTab === "etat-civil" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs font-bold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Code Suivi</th>
                  <th className="px-4 py-3">Acte</th>
                  <th className="px-4 py-3">Citoyen</th>
                  <th className="px-4 py-3">Quartier</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-slate-500"
                    >
                      Aucune demande enregistrée pour le moment.
                    </td>
                  </tr>
                ) : (
                  requests.map((req) => {
                    const docLabel =
                      DOCUMENT_CATALOG.find((d) => d.type === req.document_type)
                        ?.label ?? req.document_type;
                    return (
                      <tr key={req.id} className="hover:bg-slate-50/60">
                        <td className="px-4 py-3 font-mono font-bold text-[#0B5D3B]">
                          {req.tracking_code}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {docLabel}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">
                            {req.citizen_name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {req.citizen_phone}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {req.quartier}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                              REQUEST_STATUS_META[req.status].color
                            }`}
                          >
                            {REQUEST_STATUS_META[req.status].label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {new Date(req.created_at).toLocaleDateString("fr-FR")}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openRequestModal(req)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#0B5D3B]/10 px-3 py-1.5 text-xs font-bold text-[#0B5D3B] hover:bg-[#0B5D3B]/20"
                          >
                            <Eye className="h-3.5 w-3.5" /> Traiter
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2 : MODÉRATION DIOYTOU */}
      {activeTab === "dioytou" && (
        <div className="space-y-4">
          {dioytouPosts.map((post) => {
            const catMeta = DIOYTOU_CATEGORY_META[post.category];
            const statusMeta = DIOYTOU_STATUS_META[post.status];
            const draft =
              responseDrafts[post.id] ?? post.official_response ?? "";

            return (
              <div
                key={post.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${catMeta.badgeClass}`}
                    >
                      {catMeta.label}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      {post.quartier} • Par {post.author_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDioytouPost(post, { is_visible: !post.is_visible })
                      }
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold border ${
                        post.is_visible
                          ? "border-slate-200 text-slate-600"
                          : "border-red-200 bg-red-50 text-[#DC2626]"
                      }`}
                    >
                      {post.is_visible ? "Masquer" : "Masqué (Réactiver)"}
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-800">{post.content}</p>

                <div className="grid gap-3 sm:grid-cols-12 items-end">
                  <div className="sm:col-span-8">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Réponse officielle de la Mairie
                    </label>
                    <textarea
                      rows={2}
                      value={draft}
                      onChange={(e) =>
                        setResponseDrafts((prev) => ({
                          ...prev,
                          [post.id]: e.target.value,
                        }))
                      }
                      placeholder="Rédigez la réponse publique de la Mairie..."
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0B5D3B] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-4 flex flex-wrap gap-2">
                    <select
                      value={post.status}
                      onChange={(e) =>
                        updateDioytouPost(post, {
                          status: e.target.value as DioytouStatus,
                        })
                      }
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
                    >
                      <option value="submitted">Soumis</option>
                      <option value="under_review">À l&apos;étude</option>
                      <option value="resolved">Résolu</option>
                    </select>
                    <button
                      type="button"
                      disabled={savingPostId === post.id}
                      onClick={() =>
                        updateDioytouPost(post, {
                          official_response: draft,
                          status:
                            post.status === "submitted"
                              ? "under_review"
                              : post.status,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-[#0B5D3B] px-4 py-2 text-xs font-bold text-white hover:bg-[#07422A]"
                    >
                      {savingPostId === post.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      Publier réponse
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3 : ACTUALITÉS & ALERTES */}
      {activeTab === "news" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <form
              onSubmit={publishNews}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
            >
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <PlusCircle className="h-5 w-5 text-[#0B5D3B]" />
                Publier une Actualité / Alerte
              </h2>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Titre *
                </label>
                <input
                  type="text"
                  required
                  value={newsTitle}
                  onChange={(e) => setNewsTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Catégorie
                  </label>
                  <select
                    value={newsCategory}
                    onChange={(e) =>
                      setNewsCategory(e.target.value as NewsCategory)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="actualite">Actualité</option>
                    <option value="arrete">Arrêté Municipal</option>
                    <option value="appel_offres">Appel d&apos;Offres</option>
                    <option value="evenement">Événement</option>
                    <option value="alerte">Alerte Urgente</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 pt-5 text-xs font-bold text-[#DC2626] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newsUrgent}
                    onChange={(e) => setNewsUrgent(e.target.checked)}
                  />
                  Marquer comme Urgent
                </label>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Résumé *
                </label>
                <textarea
                  rows={2}
                  required
                  value={newsSummary}
                  onChange={(e) => setNewsSummary(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contenu complet *
                </label>
                <textarea
                  rows={4}
                  required
                  value={newsContent}
                  onChange={(e) => setNewsContent(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={publishingNews}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B5D3B] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#07422A]"
              >
                {publishingNews && <Loader2 className="h-4 w-4 animate-spin" />}
                Publier sur le portail
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {newsList.map((item) => {
              const cat = NEWS_CATEGORY_META[item.category];
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex items-start justify-between gap-4"
                >
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${cat.badgeClass}`}
                    >
                      {cat.label}
                    </span>
                    <h3 className="mt-2 font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">{item.summary}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL TRAITEMENT DEMANDE ÉTAT CIVIL */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-[#0B5D3B]">
                  {selectedRequest.tracking_code}
                </span>
                <h2 className="text-lg font-bold text-slate-900">
                  Dossier de {selectedRequest.citizen_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 rounded-xl bg-[#F8FAFC] p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="font-bold text-slate-500">Téléphone :</span>{" "}
                {selectedRequest.citizen_phone}
              </div>
              <div>
                <span className="font-bold text-slate-500">Quartier :</span>{" "}
                {selectedRequest.quartier}
              </div>
              <div>
                <span className="font-bold text-slate-500">Frais :</span>{" "}
                {selectedRequest.fee_fcfa} FCFA ({selectedRequest.payment_status})
              </div>
              <div>
                <span className="font-bold text-slate-500">Email :</span>{" "}
                {selectedRequest.citizen_email || "Non renseigné"}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase text-slate-500">
                Détails du formulaire
              </p>
              <div className="rounded-xl border border-slate-100 p-3 text-xs space-y-1">
                {Object.entries(selectedRequest.metadata || {}).map(
                  ([key, val]) => (
                    <div key={key} className="flex justify-between gap-4">
                      <span className="font-semibold text-slate-600">{key}</span>
                      <span className="text-slate-900">{String(val)}</span>
                    </div>
                  )
                )}
              </div>
            </div>

            {selectedRequest.attachment_url && (
              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <p className="text-xs font-bold text-slate-700">
                  Pièce justificative jointe
                </p>
                {signedAttachmentUrl ? (
                  <a
                    href={signedAttachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5D3B]/10 px-3 py-2 text-xs font-bold text-[#0B5D3B] hover:bg-[#0B5D3B]/20"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Ouvrir le justificatif (lien sécurisé 5 min)
                  </a>
                ) : (
                  <p className="text-xs text-slate-500">
                    Chargement du lien sécurisé...
                  </p>
                )}
              </div>
            )}

            <div className="space-y-3 border-t border-slate-100 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Statut du dossier (déclenche une notification SMS/WhatsApp)
                </label>
                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as RequestStatus)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold"
                >
                  <option value="pending">En attente</option>
                  <option value="processing">En traitement</option>
                  <option value="ready">Prêt au retrait</option>
                  <option value="completed">Retiré / Clôturé</option>
                  <option value="rejected">Rejeté / Incomplet</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Note pour le citoyen (ex: motif de rejet ou guichet de retrait)
                </label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={savingRequest}
                onClick={saveRequestUpdate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B5D3B] px-5 py-2 text-xs font-bold text-white hover:bg-[#07422A]"
              >
                {savingRequest && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Enregistrer & Notifier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
