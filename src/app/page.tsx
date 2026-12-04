import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FileText,
  MessageSquare,
  Search,
  PhoneCall,
  ArrowRight,
  MapPin,
  Users,
  Clock,
  Landmark,
  Megaphone,
  AlertCircle,
  Calendar,
  ExternalLink,
  Share2,
} from "lucide-react";
import { getPublishedNews, getSiteSettings } from "@/lib/data";
import { Emblem } from "@/components/Emblem";
import {
  EMERGENCY_NUMBERS,
  NEWS_CATEGORY_META,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [news, settings] = await Promise.all([
    getPublishedNews(3),
    getSiteSettings(),
  ]);
  const { mayor_message: mayor, key_figures: figures } = settings;

  return (
    <div className="space-y-16 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#1E4D12] via-[#2F6F1E] to-[#3B8226] text-white">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #FFD15C 1.2px, transparent 1.2px), radial-gradient(circle at 80% 70%, #FF77CE 1.2px, transparent 1.2px)",
            backgroundSize: "36px 36px",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="flex items-center gap-4">
                <Emblem className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 shadow-lg ring-2 ring-[#FFD15C]/60" />
                <div className="inline-flex items-center gap-2 rounded-full border border-[#FF77CE]/40 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#FFD15C] backdrop-blur">
                  <MapPin className="h-3.5 w-3.5 text-[#FF77CE]" />
                  Portail Officiel • Région de Fatick • Sénégal
                </div>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl lg:leading-[1.12]">
                Bienvenue à la{" "}
                <span className="text-[#FFD15C]">Mairie de Karang Poste</span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
                Carrefour stratégique entre le Sénégal, la Gambie et le Delta du
                Saloum. Effectuez vos démarches d&apos;état civil en ligne, suivez
                vos dossiers en temps réel et participez à la vie communale sur{" "}
                <strong className="text-white">Dioytou</strong>.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/etat-civil"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FFD15C] px-5 py-3 text-sm font-bold text-[#1E4D12] shadow-lg shadow-black/15 hover:bg-amber-300 transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  Demander un acte en ligne
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/etat-civil#suivi"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur hover:bg-white/20 transition-colors"
                >
                  <Search className="h-4 w-4 text-[#EAB308]" />
                  Suivre ma demande
                </Link>
                <Link
                  href="/dioytou"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-emerald-50 hover:bg-white/10 transition-colors"
                >
                  <MessageSquare className="h-4 w-4" />
                  Espace Dioytou
                </Link>
              </div>
            </div>

            {/* Carte Raccourcis & Urgences */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md shadow-2xl">
                <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-3">
                  <div className="flex items-center gap-2">
                    <PhoneCall className="h-5 w-5 text-[#EAB308]" />
                    <h2 className="text-base font-bold text-white">
                      Accès Rapide & Urgences
                    </h2>
                  </div>
                  <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-semibold text-red-200 border border-red-400/30">
                    24h / 24
                  </span>
                </div>
                <div className="space-y-3">
                  {EMERGENCY_NUMBERS.map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-black/20 px-4 py-3"
                    >
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-emerald-200/80">
                          {item.description}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-[#EAB308] px-2.5 py-1 text-xs font-extrabold text-[#07422A]">
                        {item.number}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES PHARES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <Link
            href="/etat-civil"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#0B5D3B]/40 hover:shadow-md"
          >
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B5D3B]/10 text-[#0B5D3B]">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#0B5D3B]">
              État Civil en Ligne
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Extrait de naissance, certificat de résidence, mariage ou
              légalisation. Déposez votre dossier et recevez un code de suivi
              unique.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#0B5D3B]">
              Accéder au guichet <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            href="/dioytou"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#0B5D3B]/40 hover:shadow-md"
          >
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAB308]/20 text-[#CA8A04]">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#0B5D3B]">
              Espace Citoyen Dioytou
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Signalez un lampadaire en panne, proposez une idée pour votre
              quartier et consultez les réponses officielles de la Mairie.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#0B5D3B]">
              Participer au mur citoyen <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            href="/transparence"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#0B5D3B]/40 hover:shadow-md"
          >
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-[#0B5D3B]">
              <Landmark className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#0B5D3B]">
              Transparence & Projets
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Suivez l&apos;avancement des chantiers communaux, téléchargez le
              budget primitif et consultez les appels d&apos;offres.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#0B5D3B]">
              Voir les projets <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* MOT DU MAIRE & CHIFFRES CLÉS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-10">
          {mayor.photo_url && (
            <div className="lg:col-span-3 flex flex-col items-center">
              <div className="relative w-56 sm:w-64 lg:w-full overflow-hidden rounded-2xl border-4 border-[#FFD15C] shadow-xl bg-slate-100">
                <Image
                  src={mayor.photo_url}
                  alt={mayor.author}
                  width={420}
                  height={480}
                  className="h-64 sm:h-72 w-full object-cover object-top"
                />
                <div className="bg-[#1E4D12] px-3 py-2.5 text-center text-white space-y-0.5">
                  <p className="text-xs font-bold text-[#FFD15C]">
                    {mayor.author}
                  </p>
                  <p className="text-[11px] text-emerald-100/90">
                    {mayor.subtitle}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div
            className={`space-y-4 ${
              mayor.photo_url ? "lg:col-span-5" : "lg:col-span-7"
            }`}
          >
            <span className="inline-block rounded-full bg-[#FF77CE]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#B8287F]">
              {mayor.badge}
            </span>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {mayor.title}
            </h2>
            <p className="text-slate-600 leading-relaxed">
              &laquo; {mayor.quote} &raquo;
            </p>
            {!mayor.photo_url && (
              <div className="pt-2">
                <p className="font-bold text-[#2F6F1E]">{mayor.author}</p>
                <p className="text-xs text-slate-500">{mayor.subtitle}</p>
              </div>
            )}
          </div>

          <div
            className={`grid grid-cols-2 gap-4 ${
              mayor.photo_url ? "lg:col-span-4" : "lg:col-span-5"
            }`}
          >
            {figures.map((fig, idx) => {
              const Icon = [Users, MapPin, Landmark, Clock][idx % 4];
              return (
                <div
                  key={`${fig.label}-${idx}`}
                  className="rounded-2xl bg-[#F8FAFC] p-5 border border-slate-100"
                >
                  <Icon
                    className={`h-6 w-6 mb-2 ${
                      idx === 1 ? "text-[#EAB308]" : "text-[#2F6F1E]"
                    }`}
                  />
                  <p className="text-2xl font-extrabold text-slate-900">
                    {fig.value}
                  </p>
                  <p className="text-xs font-medium text-slate-600">
                    {fig.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ACTUALITÉS & ANNONCES RÉCENTES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B5D3B]">
              <Megaphone className="h-4 w-4" />
              Vie Municipale
            </div>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Actualités, Arrêtés & Appels d&apos;Offres
            </h2>
          </div>
          <Link
            href="/transparence"
            className="text-sm font-semibold text-[#0B5D3B] hover:underline"
          >
            Voir tous les documents &rarr;
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {news.map((item) => {
            const catMeta = NEWS_CATEGORY_META[item.category];
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${catMeta.badgeClass}`}
                    >
                      {catMeta.label}
                    </span>
                    {item.is_urgent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-[#DC2626]">
                        <AlertCircle className="h-3 w-3" /> Urgent
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(item.published_at).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ACTIVITÉS DU MAIRE & PAGE FACEBOOK OFFICIELLE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-10">
          <div className="space-y-4 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700">
              <Share2 className="h-3.5 w-3.5" />
              En direct de Facebook
            </span>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Activités du Maire &amp; Fil Officiel
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Suivez au quotidien les visites de terrain, audiences, inaugurations
              d&apos;infrastructures et communiqués en direct sur la page
              Facebook officielle de la Mairie de Karang Poste.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="https://www.facebook.com/mairiekarangposte/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1877F2] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
              >
                Voir la page Facebook officielle
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
            <p className="text-[11px] text-slate-400">
              Astuce : si l&apos;aperçu ci-contre est masqué par un bloqueur de
              contenu (ex: Brave Shields), utilisez le bouton ci-dessus pour
              accéder directement aux publications.
            </p>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[500px] overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC] shadow-inner">
              <iframe
                title="Publications Facebook officielles — Mairie de Karang Poste"
                src="https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Fmairiekarangposte%2F&tabs=timeline&width=500&height=520&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true"
                width="500"
                height="520"
                style={{ border: "none", overflow: "hidden" }}
                className="w-full"
                scrolling="no"
                frameBorder="0"
                allowFullScreen
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
