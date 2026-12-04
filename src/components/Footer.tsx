import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Clock, AlertTriangle } from "lucide-react";
import { Emblem } from "./Emblem";
import { MUNICIPALITY_INFO, EMERGENCY_NUMBERS } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t-4 border-[#FF77CE] bg-[#1E4D12] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Identité */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Emblem className="h-11 w-11 shrink-0" />
              <div>
                <h2 className="text-base font-bold text-white">
                  Mairie de Karang Poste
                </h2>
                <p className="text-xs text-emerald-200">
                  {MUNICIPALITY_INFO.motto}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-emerald-100/85">
              Portail officiel de la Commune de Karang Poste, carrefour stratégique
              entre le Sénégal et la Gambie, au cœur de l&apos;arrondissement de
              Toubacouta (Région de Fatick).
            </p>
          </div>

          {/* Services en ligne */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#EAB308]">
              Services Citoyens
            </h3>
            <ul className="space-y-2.5 text-sm text-emerald-100/90">
              <li>
                <Link href="/etat-civil" className="hover:text-white hover:underline">
                  Demande d&apos;actes d&apos;état civil
                </Link>
              </li>
              <li>
                <Link href="/etat-civil#suivi" className="hover:text-white hover:underline">
                  Suivre ma demande (Code KP)
                </Link>
              </li>
              <li>
                <Link href="/dioytou" className="hover:text-white hover:underline">
                  Espace Dioytou (Doléances & Avis)
                </Link>
              </li>
              <li>
                <Link href="/transparence" className="hover:text-white hover:underline">
                  Projets, Transparence & Budget
                </Link>
              </li>
              <li>
                <Link href="/commune" className="hover:text-white hover:underline">
                  Conseil Municipal & Quartiers
                </Link>
              </li>
            </ul>
          </div>

          {/* Numéros d'urgence */}
          <div>
            <h3 className="mb-4 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-[#EAB308]">
              <AlertTriangle className="h-4 w-4 text-red-400" />
              Urgences Locales
            </h3>
            <ul className="space-y-2.5 text-sm">
              {EMERGENCY_NUMBERS.map((item) => (
                <li key={item.label} className="rounded-lg bg-white/5 px-3 py-2">
                  <p className="font-semibold text-white text-xs">{item.label}</p>
                  <p className="text-[#EAB308] font-bold">{item.number}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Coordonnées */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#EAB308]">
              Coordonnées & Horaires
            </h3>
            <ul className="space-y-3 text-sm text-emerald-100/90">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#EAB308]" />
                <span>{MUNICIPALITY_INFO.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#EAB308]" />
                <span>{MUNICIPALITY_INFO.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#EAB308]" />
                <span>{MUNICIPALITY_INFO.email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#EAB308]" />
                <span>{MUNICIPALITY_INFO.hours}</span>
              </li>
              <li>
                <a
                  href="https://www.facebook.com/mairiekarangposte/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-[#FFD15C] hover:bg-white/20 transition-colors"
                >
                  Page Facebook Officielle &rarr;
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-emerald-200/80 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Commune de Karang Poste. Tous droits réservés.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/contact" className="hover:text-white">
              Infos Pratiques
            </Link>
            <Link href="/portail-admin" className="hover:text-white">
              Portail Administration
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
