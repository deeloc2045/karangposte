import React from "react";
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
} from "lucide-react";
import { getPublishedNews } from "@/lib/data";
import { Emblem } from "@/components/Emblem";
import {
  EMERGENCY_NUMBERS,
  MUNICIPALITY_INFO,
  NEWS_CATEGORY_META,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const news = await getPublishedNews(3);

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
                      className="flex items-center justify-between gap-3 rounded-xl bg-black/20 px-4 py-3"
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
        <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:grid-cols-12 lg:p-10">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-block rounded-full bg-[#FF77CE]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#B8287F]">
              Mot du Maire
            </span>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Une commune moderne, transparente et proche de ses citoyens
            </h2>
            <p className="text-slate-600 leading-relaxed">
              &laquo; Chères citoyennes, chers citoyens de Karang Poste et de la
              diaspora, notre commune occupe une place singulière en tant que
              porte d&apos;entrée méridionale du Sénégal et poumon économique de
              l&apos;arrondissement de Toubacouta. Avec ce portail numérique, nous
              rapprochons l&apos;administration de chaque foyer, simplifions
              l&apos;accès à l&apos;état civil et ouvrons un dialogue permanent
              grâce à l&apos;espace citoyen Dioytou. &raquo;
            </p>
            <div className="pt-2">
              <p className="font-bold text-[#0B5D3B]">
                Le Maire et le Conseil Municipal
              </p>
              <p className="text-xs text-slate-500">
                {MUNICIPALITY_INFO.name} • {MUNICIPALITY_INFO.arrondissement}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            <div className="rounded-2xl bg-[#F8FAFC] p-5 border border-slate-100">
              <Users className="h-6 w-6 text-[#0B5D3B] mb-2" />
              <p className="text-2xl font-extrabold text-slate-900">15 000+</p>
              <p className="text-xs font-medium text-slate-600">
                Habitants & résidents
              </p>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] p-5 border border-slate-100">
              <MapPin className="h-6 w-6 text-[#EAB308] mb-2" />
              <p className="text-2xl font-extrabold text-slate-900">RN5</p>
              <p className="text-xs font-medium text-slate-600">
                Corridor Sénégal–Gambie
              </p>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] p-5 border border-slate-100">
              <Landmark className="h-6 w-6 text-[#0B5D3B] mb-2" />
              <p className="text-2xl font-extrabold text-slate-900">10+</p>
              <p className="text-xs font-medium text-slate-600">
                Quartiers & villages rattachés
              </p>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] p-5 border border-slate-100">
              <Clock className="h-6 w-6 text-[#0B5D3B] mb-2" />
              <p className="text-2xl font-extrabold text-slate-900">24–48h</p>
              <p className="text-xs font-medium text-slate-600">
                Délai moyen d&apos;état civil
              </p>
            </div>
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
    </div>
  );
}
