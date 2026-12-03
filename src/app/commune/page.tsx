import React from "react";
import { MapPin, Anchor, ShoppingBag, Compass, Users, Building2 } from "lucide-react";
import { QUARTIERS_KARANG } from "@/lib/constants";
import { getSiteSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "La Commune & Le Conseil Municipal",
  description:
    "Découvrez l'histoire, l'économie transfrontalière, l'organigramme municipal et les quartiers de Karang Poste.",
};

export default async function CommunePage() {
  const { municipal_council } = await getSiteSettings();
  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
      {/* En-tête */}
      <div className="max-w-3xl space-y-3">
        <span className="inline-block rounded-full bg-[#0B5D3B]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0B5D3B]">
          Territoire & Gouvernance
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          La Commune de Karang Poste
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Située à l&apos;extrême sud de la région de Fatick (département de
          Foundiougne, arrondissement de Toubacouta), Karang Poste est une
          commune frontalière dynamique reliant le Sénégal à la Gambie via la
          Route Nationale 5.
        </p>
      </div>

      {/* Piliers économiques */}
      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B5D3B]/10 text-[#0B5D3B]">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Commerce Transfrontalier
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Poste frontière majeur sur l&apos;axe Dakar–Banjul, Karang anime un
            marché hebdomadaire (Louma) très fréquenté et des échanges
            commerciaux quotidiens.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAB308]/20 text-[#CA8A04]">
            <Anchor className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Pêche & Agriculture
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            À proximité des bolongs du Saloum, les habitants pratiquent la pêche
            artisanale, la transformation des produits halieutiques,
            l&apos;arboriculture (mangues, anacarde) et le maraîchage.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
            <Compass className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Écotourisme & Saloum
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Porte d&apos;accès vers les îles et réserves naturelles de
            Toubacouta et du Parc National du Delta du Saloum, classé au
            patrimoine mondial de l&apos;UNESCO.
          </p>
        </div>
      </section>

      {/* Organigramme / Équipe municipale */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <Users className="h-6 w-6 text-[#0B5D3B]" />
          <h2 className="text-2xl font-bold text-slate-900">
            Exécutif & Commissions Municipales
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {municipal_council.map((member) => (
            <div
              key={member.role}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <span className="inline-block rounded-md bg-[#0B5D3B]/10 px-2.5 py-1 text-xs font-bold text-[#0B5D3B]">
                {member.role}
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                {member.name}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{member.commission}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quartiers & Villages rattachés */}
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-2">
          <Building2 className="h-6 w-6 text-[#0B5D3B]" />
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Quartiers & Villages Rattachés
            </h2>
            <p className="text-sm text-slate-600">
              Subdivisions territoriales desservies par les services municipaux.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {QUARTIERS_KARANG.filter((q) => !q.startsWith("Autre")).map((quartier) => (
            <div
              key={quartier}
              className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-[#F8FAFC] px-4 py-3 text-sm font-semibold text-slate-800"
            >
              <MapPin className="h-4 w-4 shrink-0 text-[#0B5D3B]" />
              {quartier}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
