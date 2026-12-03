"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, ShieldCheck, FileText, MessageSquare } from "lucide-react";
import { Emblem } from "./Emblem";
import { MUNICIPALITY_INFO } from "@/lib/constants";

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/commune", label: "La Commune" },
  { href: "/etat-civil", label: "État Civil en Ligne" },
  { href: "/dioytou", label: "Espace Dioytou" },
  { href: "/transparence", label: "Projets & Budget" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      {/* Bandeau officiel République du Sénégal */}
      <div className="bg-[#1E4D12] text-white text-xs border-b-2 border-[#FF77CE]/60">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2.5 w-6 overflow-hidden rounded-sm border border-white/20">
              <span className="w-1/3 bg-[#0B5D3B]" />
              <span className="w-1/3 bg-[#EAB308]" />
              <span className="w-1/3 bg-[#DC2626]" />
            </span>
            <span className="font-medium tracking-wide">
              RÉPUBLIQUE DU SÉNÉGAL •{" "}
              <span className="italic text-[#EAB308]">{MUNICIPALITY_INFO.motto}</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${MUNICIPALITY_INFO.phone.replace(/\s+/g, "")}`}
              className="hidden sm:inline-flex items-center gap-1 hover:text-[#EAB308] transition-colors"
            >
              <Phone className="h-3 w-3" />
              {MUNICIPALITY_INFO.phone}
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 font-medium hover:bg-white/20 transition-colors"
            >
              <ShieldCheck className="h-3 w-3 text-[#EAB308]" />
              Espace Agent
            </Link>
          </div>
        </div>
      </div>

      {/* Navigation principale */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <Emblem className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 ring-2 ring-[#FF77CE]/40 transition-transform group-hover:scale-105" />
          <div>
            <p className="text-base font-bold leading-tight text-[#2F6F1E] sm:text-lg">
              Mairie de Karang Poste
            </p>
            <p className="text-xs font-medium text-slate-500">
              Région de Fatick • Dép. Foundiougne
            </p>
          </div>
        </Link>

        {/* Menu Desktop */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Navigation principale">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-[#2F6F1E]/10 text-[#2F6F1E]"
                    : "text-slate-700 hover:bg-slate-100 hover:text-[#2F6F1E]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Boutons d'action rapide Desktop */}
        <div className="hidden lg:flex items-center gap-2">
          <Link
            href="/etat-civil#suivi"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2F6F1E] px-3 py-2 text-xs font-semibold text-[#2F6F1E] hover:bg-[#2F6F1E]/5 transition-colors"
          >
            <FileText className="h-3.5 w-3.5" />
            Suivre un dossier
          </Link>
          <Link
            href="/dioytou"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2F6F1E] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#1E4D12] transition-colors"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#FFD15C]" />
            Dioytou
          </Link>
        </div>

        {/* Bouton Menu Mobile */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          aria-expanded={mobileOpen}
          aria-label="Ouvrir le menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${
                    isActive
                      ? "bg-[#0B5D3B]/10 text-[#0B5D3B]"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <Link
                href="/etat-civil#suivi"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-[#0B5D3B] px-3 py-2 text-xs font-semibold text-[#0B5D3B]"
              >
                <FileText className="h-3.5 w-3.5" />
                Suivi dossier
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-[#0B5D3B] px-3 py-2 text-xs font-semibold text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#EAB308]" />
                Espace Agent
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
