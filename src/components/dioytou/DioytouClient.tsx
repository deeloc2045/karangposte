"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  ThumbsUp,
  MessageSquarePlus,
  Filter,
  CheckCircle2,
  MapPin,
  Upload,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import {
  DIOYTOU_CATEGORY_META,
  DIOYTOU_STATUS_META,
  QUARTIERS_KARANG,
} from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { DioytouCategory, DioytouPost } from "@/types/database";

interface Props {
  initialPosts: DioytouPost[];
}

export function DioytouClient({ initialPosts }: Props) {
  const [posts, setPosts] = useState<DioytouPost[]>(initialPosts);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [upvotedIds, setUpvotedIds] = useState<string[]>([]);

  // Formulaire
  const [category, setCategory] = useState<DioytouCategory>("suggestion");
  const [quartier, setQuartier] = useState(QUARTIERS_KARANG[0]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("karang_dioytou_upvotes");
      if (saved) setUpvotedIds(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  // Abonnement Realtime sur dioytou_posts
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const channel = supabase
      .channel("dioytou-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "dioytou_posts" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newPost = payload.new as DioytouPost;
            if (newPost.is_visible) {
              setPosts((prev) =>
                prev.some((p) => p.id === newPost.id) ? prev : [newPost, ...prev]
              );
            }
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as DioytouPost;
            setPosts((prev) =>
              prev.map((p) => (p.id === updated.id ? updated : p))
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      if (!isSupabaseConfigured()) {
        throw new Error(
          "Supabase n'est pas configuré. Définissez vos variables d'environnement pour publier en direct."
        );
      }

      const supabase = createClient();
      let imageUrl: string | null = null;

      if (photo) {
        const ext = photo.name.split(".").pop() || "jpg";
        const fileName = `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;
        const { data: upData, error: upError } = await supabase.storage
          .from("dioytou-images")
          .upload(fileName, photo);

        if (upError) {
          throw new Error("Erreur upload photo : " + upError.message);
        }
        const { data: publicUrlData } = supabase.storage
          .from("dioytou-images")
          .getPublicUrl(upData.path);
        imageUrl = publicUrlData.publicUrl;
      }

      const finalAuthor = isAnonymous
        ? "Anonyme"
        : authorName.trim() || "Citoyen de Karang";

      const { data, error: insertError } = await supabase
        .from("dioytou_posts")
        .insert({
          category,
          quartier,
          title: title.trim() || null,
          content: content.trim(),
          image_url: imageUrl,
          is_anonymous: isAnonymous,
          author_name: finalAuthor,
        })
        .select()
        .single();

      if (insertError) {
        throw new Error(insertError.message);
      }

      if (data) {
        setPosts((prev) =>
          prev.some((p) => p.id === data.id)
            ? prev
            : [data as DioytouPost, ...prev]
        );
      }

      setTitle("");
      setContent("");
      setAuthorName("");
      setPhoto(null);
      setSuccessMsg(
        "Votre contribution a été publiée sur le mur citoyen Dioytou !"
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'envoi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpvote(postId: string) {
    if (upvotedIds.includes(postId)) return;

    const nextIds = [...upvotedIds, postId];
    setUpvotedIds(nextIds);
    try {
      localStorage.setItem("karang_dioytou_upvotes", JSON.stringify(nextIds));
    } catch {
      // ignore
    }

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, upvotes_count: p.upvotes_count + 1 } : p
      )
    );

    if (isSupabaseConfigured() && !postId.startsWith("seed-")) {
      const supabase = createClient();
      await supabase.rpc("increment_dioytou_upvote", { p_post_id: postId });
    }
  }

  const filteredPosts =
    filterCategory === "all"
      ? posts
      : posts.filter((p) => p.category === filterCategory);

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* FORMULAIRE DE CONTRIBUTION */}
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-[#0B5D3B]" />
            <h2 className="text-lg font-bold text-slate-900">
              Publier sur Dioytou
            </h2>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-[#DC2626]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-[#0B5D3B] font-semibold">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Catégorie *
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as DioytouCategory)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-[#0B5D3B] focus:outline-none"
                >
                  <option value="suggestion">Suggestion</option>
                  <option value="signalement">Signalement (panne, voirie)</option>
                  <option value="critique">Doléance / Critique</option>
                  <option value="felicitation">Félicitation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quartier concerné *
                </label>
                <select
                  value={quartier}
                  onChange={(e) => setQuartier(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-[#0B5D3B] focus:outline-none"
                >
                  {QUARTIERS_KARANG.map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Objet / Titre bref
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Lampadaire en panne devant l'école..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-[#0B5D3B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Votre message *
              </label>
              <textarea
                required
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Décrivez votre suggestion, signalement ou doléance avec précision..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-[#0B5D3B] focus:outline-none"
              />
            </div>

            <div className="space-y-3 rounded-xl bg-[#F8FAFC] p-3.5 border border-slate-100">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0B5D3B]"
                />
                Publier de manière anonyme
              </label>
              {!isAnonymous && (
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Votre prénom et nom"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0B5D3B] focus:outline-none"
                />
              )}
            </div>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-3 text-xs font-medium text-slate-600 hover:border-[#0B5D3B]">
              <Upload className="h-4 w-4 text-[#0B5D3B]" />
              <span>
                {photo ? photo.name : "Ajouter une photo (optionnel)"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B5D3B] px-5 py-3 text-sm font-bold text-white hover:bg-[#07422A] disabled:opacity-60 transition-colors"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Envoyer ma contribution
            </button>
          </form>
        </div>
      </div>

      {/* MUR CITOYEN INTERACTIF */}
      <div className="lg:col-span-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Filter className="h-4 w-4 text-[#0B5D3B]" />
            Filtrer :
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "Tout voir" },
              { id: "signalement", label: "Signalements" },
              { id: "suggestion", label: "Suggestions" },
              { id: "critique", label: "Doléances" },
              { id: "felicitation", label: "Félicitations" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterCategory(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  filterCategory === tab.id
                    ? "bg-[#0B5D3B] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          {filteredPosts.map((post) => {
            const catMeta = DIOYTOU_CATEGORY_META[post.category];
            const statusMeta = DIOYTOU_STATUS_META[post.status];
            const hasUpvoted = upvotedIds.includes(post.id);

            return (
              <article
                key={post.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${catMeta.badgeClass}`}
                    >
                      {catMeta.label}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      <MapPin className="h-3 w-3 text-[#0B5D3B]" />
                      {post.quartier}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusMeta.badgeClass}`}
                  >
                    {statusMeta.label}
                  </span>
                </div>

                <div>
                  {post.title && (
                    <h3 className="text-base font-bold text-slate-900">
                      {post.title}
                    </h3>
                  )}
                  <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                    {post.content}
                  </p>
                </div>

                {post.image_url && (
                  <Image
                    src={post.image_url}
                    alt={post.title || "Illustration citoyenne"}
                    width={800}
                    height={400}
                    className="max-h-64 w-full rounded-xl object-cover border border-slate-100"
                  />
                )}

                {post.official_response && (
                  <div className="rounded-xl border border-[#0B5D3B]/20 bg-[#0B5D3B]/5 p-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B5D3B]">
                      <ShieldCheck className="h-4 w-4" />
                      Réponse officielle de la Mairie de Karang Poste
                    </div>
                    <p className="text-sm text-slate-800">
                      {post.official_response}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <div className="text-xs text-slate-500">
                    Par <strong className="text-slate-700">{post.author_name}</strong>{" "}
                    •{" "}
                    {new Date(post.created_at).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleUpvote(post.id)}
                    disabled={hasUpvoted}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      hasUpvoted
                        ? "bg-[#0B5D3B] text-white"
                        : "border border-slate-200 bg-[#F8FAFC] text-slate-700 hover:border-[#0B5D3B] hover:text-[#0B5D3B]"
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    J&apos;appuie cette suggestion ({post.upvotes_count})
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
