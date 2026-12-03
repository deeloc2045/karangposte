import React from "react";
import { getPublicDioytouPosts } from "@/lib/data";
import { DioytouClient } from "@/components/dioytou/DioytouClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Espace Citoyen Dioytou",
  description:
    "Exprimez vos avis, suggestions et signalements pour améliorer la Commune de Karang Poste.",
};

export default async function DioytouPage() {
  const posts = await getPublicDioytouPosts();

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <span className="inline-block rounded-full bg-[#EAB308]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#07422A]">
          Démocratie Participative
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Espace Citoyen &laquo; Dioytou &raquo;
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Un espace d&apos;écoute directe entre les habitants de Karang Poste et
          l&apos;équipe municipale. Signalez un incident, proposez une idée ou
          appuyez les suggestions de votre quartier.
        </p>
      </div>

      <DioytouClient initialPosts={posts} />
    </div>
  );
}
