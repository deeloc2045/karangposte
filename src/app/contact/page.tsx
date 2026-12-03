import React from "react";
import { MapPin, Phone, Mail, Clock, MessageCircle, AlertTriangle } from "lucide-react";
import { EMERGENCY_NUMBERS } from "@/lib/constants";
import { getSiteSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact & Infos Pratiques",
  description:
    "Horaires d'ouverture, coordonnées téléphoniques, canal WhatsApp et localisation de la Mairie de Karang Poste.",
};

export default async function ContactPage() {
  const { contact_info } = await getSiteSettings();
  const whatsappLink = `https://wa.me/${contact_info.whatsapp.replace(/[^0-9]/g, "")}`;

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <span className="inline-block rounded-full bg-[#0B5D3B]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0B5D3B]">
          Accueil & Orientation
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Contact & Informations Pratiques
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Retrouvez les coordonnées officielles de la Mairie de Karang Poste,
          les horaires des guichets d&apos;état civil et notre canal WhatsApp
          d&apos;assistance citoyenne.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Coordonnées */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <h2 className="text-lg font-bold text-slate-900">
              Hôtel de Ville de Karang Poste
            </h2>

            <div className="space-y-4 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5D3B]" />
                <div>
                  <p className="font-semibold text-slate-900">Adresse</p>
                  <p>{contact_info.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5D3B]" />
                <div>
                  <p className="font-semibold text-slate-900">Horaires</p>
                  <p>{contact_info.hours}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5D3B]" />
                <div>
                  <p className="font-semibold text-slate-900">Téléphone</p>
                  <p>{contact_info.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5D3B]" />
                <div>
                  <p className="font-semibold text-slate-900">Email officiel</p>
                  <p>{contact_info.email}</p>
                </div>
              </div>
            </div>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B5D3B] px-4 py-3 text-sm font-bold text-white hover:bg-[#07422A] transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#EAB308]" />
              Contacter le Guichet sur WhatsApp
            </a>
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50/70 p-6 space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#DC2626]">
              <AlertTriangle className="h-4 w-4" />
              Numéros d&apos;Urgence
            </h3>
            <ul className="space-y-2 text-sm">
              {EMERGENCY_NUMBERS.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 border border-red-100"
                >
                  <span className="font-medium text-slate-800 text-xs">
                    {item.label}
                  </span>
                  <span className="font-bold text-[#DC2626] shrink-0">
                    {item.number}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Carte interactive OpenStreetMap */}
        <div className="lg:col-span-7">
          <div className="h-full min-h-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col">
            <div className="border-b border-slate-100 px-5 py-3 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">
                Carte Interactive — Karang Poste (Fatick, Sénégal)
              </span>
              <span className="text-xs text-slate-500">
                13.6056° N, 16.4167° O
              </span>
            </div>
            <iframe
              title="Carte de Karang Poste"
              className="w-full flex-1 min-h-[380px] border-0"
              loading="lazy"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-16.45%2C13.58%2C-16.38%2C13.63&layer=mapnik&marker=13.6056%2C-16.4167"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
