"use client";

import React, { useEffect, useState } from "react";
import {
  FileText,
  Upload,
  CheckCircle2,
  Search,
  Clock,
  AlertCircle,
  Copy,
  Check,
  Loader2,
  Shield,
} from "lucide-react";
import {
  DOCUMENT_CATALOG,
  QUARTIERS_KARANG,
  REQUEST_STATUS_META,
} from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { DocumentType, RequestStatus } from "@/types/database";

interface TrackedRequest {
  id: string;
  tracking_code: string;
  document_type: DocumentType;
  citizen_name: string;
  quartier: string;
  status: RequestStatus;
  admin_notes: string | null;
  payment_status: string;
  fee_fcfa: number;
  created_at: string;
  updated_at: string;
}

export function EtatCivilClient() {
  const [selectedType, setSelectedType] =
    useState<DocumentType>("extrait_naissance");
  const [citizenName, setCitizenName] = useState("");
  const [citizenPhone, setCitizenPhone] = useState("");
  const [citizenEmail, setCitizenEmail] = useState("");
  const [quartier, setQuartier] = useState(QUARTIERS_KARANG[0]);
  const [metadata, setMetadata] = useState<Record<string, string>>({});
  const [file, setFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Suivi de demande
  const [trackInput, setTrackInput] = useState("");
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);
  const [trackedRequest, setTrackedRequest] = useState<TrackedRequest | null>(
    null
  );

  const activeDoc =
    DOCUMENT_CATALOG.find((d) => d.type === selectedType) ?? DOCUMENT_CATALOG[0];

  function handleDocChange(type: DocumentType) {
    setSelectedType(type);
    setMetadata({});
    setSubmitError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      let attachmentPath: string | null = null;

      if (file && isSupabaseConfigured()) {
        const supabase = createClient();
        const ext = file.name.split(".").pop() || "bin";
        const fileName = `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("civil-status-attachments")
          .upload(fileName, file, { upsert: false });

        if (uploadError) {
          throw new Error(
            "Échec de l'envoi de la pièce jointe : " + uploadError.message
          );
        }
        attachmentPath = uploadData.path;
      }

      const res = await fetch("/api/etat-civil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_type: selectedType,
          citizen_name: citizenName,
          citizen_phone: citizenPhone,
          citizen_email: citizenEmail || undefined,
          quartier,
          metadata,
          attachment_url: attachmentPath,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || "Erreur lors de l'envoi.");
      }

      setCreatedCode(payload.request.tracking_code);
      setTrackInput(payload.request.tracking_code);
      setCitizenName("");
      setCitizenPhone("");
      setCitizenEmail("");
      setMetadata({});
      setFile(null);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Une erreur est survenue."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTrack(codeOverride?: string) {
    const code = (codeOverride ?? trackInput).trim().toUpperCase();
    if (!code) return;

    setTrackingLoading(true);
    setTrackingError(null);
    try {
      const res = await fetch(
        `/api/etat-civil/track?code=${encodeURIComponent(code)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setTrackedRequest(null);
        throw new Error(data.error || "Dossier introuvable.");
      }
      setTrackedRequest(data.request);
    } catch (err) {
      setTrackingError(
        err instanceof Error ? err.message : "Erreur lors de la recherche."
      );
    } finally {
      setTrackingLoading(false);
    }
  }

  const trackedCode = trackedRequest?.tracking_code;

  // Abonnement Realtime Supabase pour le suivi en direct
  useEffect(() => {
    if (!trackedCode || !isSupabaseConfigured()) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`track-${trackedCode}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "civil_status_requests",
          filter: `tracking_code=eq.${trackedCode}`,
        },
        (payload) => {
          const updated = payload.new as TrackedRequest;
          setTrackedRequest((prev) =>
            prev ? { ...prev, ...updated } : updated
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [trackedCode]);

  function copyCode() {
    if (!createdCode) return;
    navigator.clipboard.writeText(createdCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-14">
      {/* CATALOGUE DES ACTES */}
      <section className="space-y-5">
        <h2 className="text-xl font-bold text-slate-900">
          1. Catalogue des Actes Administratifs
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DOCUMENT_CATALOG.map((item) => {
            const active = item.type === selectedType;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => handleDocChange(item.type)}
                className={`text-left rounded-2xl border p-4 transition-all ${
                  active
                    ? "border-[#0B5D3B] bg-[#0B5D3B]/5 ring-2 ring-[#0B5D3B]/20"
                    : "border-slate-200 bg-white hover:border-[#0B5D3B]/40"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <FileText
                    className={`h-5 w-5 shrink-0 ${
                      active ? "text-[#0B5D3B]" : "text-slate-400"
                    }`}
                  />
                  <span className="rounded-full bg-[#EAB308]/20 px-2 py-0.5 text-[11px] font-bold text-[#07422A]">
                    {item.feeFcfa} FCFA
                  </span>
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900">
                  {item.label}
                </p>
                <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {item.delay}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* FORMULAIRE DYNAMIQUE + DETAILS */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <span className="inline-block rounded-full bg-[#0B5D3B]/10 px-2.5 py-1 text-xs font-bold text-[#0B5D3B]">
              Acte sélectionné
            </span>
            <h3 className="text-lg font-bold text-slate-900">
              {activeDoc.label}
            </h3>
            <p className="text-sm text-slate-600">{activeDoc.description}</p>
            <div className="border-t border-slate-100 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Timbre / Taxe :</span>
                <span className="font-bold text-slate-900">
                  {activeDoc.feeFcfa} FCFA
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Délai estimé :</span>
                <span className="font-semibold text-[#0B5D3B]">
                  {activeDoc.delay}
                </span>
              </div>
            </div>
            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Pièces à fournir
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {activeDoc.requiredDocs.map((doc) => (
                  <li key={doc} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0B5D3B] mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-1">
              2. Formulaire de Demande en Ligne
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              Vos données sont chiffrées et traitées exclusivement par le service
              d&apos;état civil de la Mairie de Karang Poste.
            </p>

            {createdCode && (
              <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-900 font-bold">
                  <CheckCircle2 className="h-5 w-5 text-[#0B5D3B]" />
                  Demande enregistrée avec succès !
                </div>
                <p className="text-sm text-emerald-800">
                  Conservez précieusement votre code de suivi unique pour
                  consulter l&apos;avancement de votre dossier :
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <code className="rounded-xl bg-white px-4 py-2 text-lg font-extrabold tracking-wider text-[#0B5D3B] border border-emerald-200">
                    {createdCode}
                  </code>
                  <button
                    type="button"
                    onClick={copyCode}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B5D3B] px-3 py-2 text-xs font-bold text-white hover:bg-[#07422A]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Copié
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copier le code
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTrack(createdCode)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B5D3B] bg-white px-3 py-2 text-xs font-bold text-[#0B5D3B]"
                  >
                    Suivre maintenant
                  </button>
                </div>
              </div>
            )}

            {submitError && (
              <div className="mb-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#DC2626]">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Nom complet du demandeur *
                  </label>
                  <input
                    type="text"
                    required
                    value={citizenName}
                    onChange={(e) => setCitizenName(e.target.value)}
                    placeholder="Ex: Cheikh Tidiane Ndiaye"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0B5D3B] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Téléphone (SMS / WhatsApp) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={citizenPhone}
                    onChange={(e) => setCitizenPhone(e.target.value)}
                    placeholder="Ex: +221 77 123 45 67"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0B5D3B] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/15"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Quartier / Village *
                  </label>
                  <select
                    value={quartier}
                    onChange={(e) => setQuartier(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#0B5D3B] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/15"
                  >
                    {QUARTIERS_KARANG.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Email (Optionnel)
                  </label>
                  <input
                    type="email"
                    value={citizenEmail}
                    onChange={(e) => setCitizenEmail(e.target.value)}
                    placeholder="citoyen@exemple.sn"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0B5D3B] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/15"
                  />
                </div>
              </div>

              {/* Champs dynamiques selon le type d'acte */}
              <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-4 space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0B5D3B]">
                  Informations spécifiques : {activeDoc.label}
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {activeDoc.dynamicFields.map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {field.label} {field.required && "*"}
                      </label>
                      <input
                        type={field.type ?? "text"}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={metadata[field.key] ?? ""}
                        onChange={(e) =>
                          setMetadata((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0B5D3B] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Upload pièce justificative */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Pièce justificative (CNI, passeport ou ancien acte — PDF/JPG/PNG, max 5 Mo)
                </label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-[#F8FAFC] px-4 py-5 text-sm text-slate-600 hover:border-[#0B5D3B]/50 transition-colors">
                  <Upload className="h-4 w-4 text-[#0B5D3B]" />
                  <span>
                    {file
                      ? `Fichier sélectionné : ${file.name}`
                      : "Cliquez pour joindre votre pièce d'identité"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,image/jpeg,image/png,image/webp"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Shield className="h-4 w-4 text-[#0B5D3B]" />
                  Règlement des frais ({activeDoc.feeFcfa} FCFA) possible au guichet ou par Wave/Orange Money.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B5D3B] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#07422A] disabled:opacity-60 transition-colors"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Soumettre ma demande
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* MODULE SUIVRE MA DEMANDE */}
      <section
        id="suivi"
        className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-[#EAB308]/20 px-3 py-1 text-xs font-bold text-[#07422A]">
            Suivi en Temps Réel
          </span>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">
            3. Suivre l&apos;avancement de ma demande
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Entrez votre code de suivi (ex: <code>KP-2026-A7B9</code>) pour
            consulter le statut de votre dossier en direct.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleTrack();
          }}
          className="flex flex-col sm:flex-row gap-3 max-w-xl"
        >
          <input
            type="text"
            value={trackInput}
            onChange={(e) => setTrackInput(e.target.value.toUpperCase())}
            placeholder="Ex: KP-2026-XXXX"
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold uppercase tracking-wider focus:border-[#0B5D3B] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/15"
          />
          <button
            type="submit"
            disabled={trackingLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B5D3B] px-6 py-3 text-sm font-bold text-white hover:bg-[#07422A] disabled:opacity-60"
          >
            {trackingLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Consulter
          </button>
        </form>

        {trackingError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#DC2626] max-w-xl">
            {trackingError}
          </div>
        )}

        {trackedRequest && (
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Dossier n° {trackedRequest.tracking_code}
                </p>
                <h3 className="text-lg font-bold text-slate-900">
                  {DOCUMENT_CATALOG.find(
                    (d) => d.type === trackedRequest.document_type
                  )?.label ?? trackedRequest.document_type}
                </h3>
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                  REQUEST_STATUS_META[trackedRequest.status].color
                }`}
              >
                {REQUEST_STATUS_META[trackedRequest.status].label}
              </span>
            </div>

            <p className="text-sm text-slate-700">
              {REQUEST_STATUS_META[trackedRequest.status].description}
            </p>

            {trackedRequest.admin_notes && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
                <strong>Note de l&apos;agent :</strong>{" "}
                {trackedRequest.admin_notes}
              </div>
            )}

            <div className="grid gap-3 border-t border-slate-200 pt-4 text-xs text-slate-600 sm:grid-cols-3">
              <div>
                <span className="font-semibold">Demandeur :</span>{" "}
                {trackedRequest.citizen_name}
              </div>
              <div>
                <span className="font-semibold">Quartier :</span>{" "}
                {trackedRequest.quartier}
              </div>
              <div>
                <span className="font-semibold">Dernière mise à jour :</span>{" "}
                {new Date(trackedRequest.updated_at).toLocaleString("fr-FR")}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
