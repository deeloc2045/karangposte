import React from "react";
import { EtatCivilClient } from "@/components/etat-civil/EtatCivilClient";

export const metadata = {
  title: "Demande de Papiers en Ligne (État Civil)",
  description:
    "Effectuez vos demandes d'extraits de naissance, certificats de résidence et actes d'état civil à la Mairie de Karang Poste.",
};

export default function EtatCivilPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <span className="inline-block rounded-full bg-[#0B5D3B]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0B5D3B]">
          E-Administration Municipale
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          État Civil & Actes Administratifs en Ligne
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Sélectionnez le document souhaité, transmettez vos informations et
          pièces justificatives en toute sécurité, puis suivez l&apos;état de
          votre dossier en temps réel jusqu&apos;au retrait au guichet.
        </p>
      </div>

      <EtatCivilClient />
    </div>
  );
}
