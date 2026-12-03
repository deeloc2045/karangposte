import React from "react";
import { Download, TrendingUp, CheckCircle2, Clock, FileSpreadsheet } from "lucide-react";
import { getMunicipalProjects } from "@/lib/data";
import { BUDGET_DOCUMENTS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Projets, Transparence & Budget",
  description:
    "Suivez les chantiers d'infrastructures, le budget municipal et téléchargez les documents publics de la Mairie de Karang Poste.",
};

function formatFcfa(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

export default async function TransparencePage() {
  const projects = await getMunicipalProjects();
  const totalBudget = projects.reduce((sum, p) => sum + Number(p.budget_fcfa || 0), 0);
  const completedCount = projects.filter((p) => p.status === "acheve").length;

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <span className="inline-block rounded-full bg-[#0B5D3B]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0B5D3B]">
          Redevabilité & Open Data
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Projets, Transparence & Budget
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Consultez l&apos;état d&apos;avancement des investissements communaux et
          téléchargez librement les documents budgétaires de la Mairie de Karang
          Poste.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Enveloppe Projets Suivis
          </p>
          <p className="mt-2 text-2xl font-extrabold text-[#0B5D3B]">
            {formatFcfa(totalBudget)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Projets Inscrits (2026)
          </p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {projects.length} chantiers
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Projets Achevés
          </p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {completedCount} / {projects.length}
          </p>
        </div>
      </div>

      {/* Tableau / Liste des projets */}
      <section className="space-y-5">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-[#0B5D3B]" />
          <h2 className="text-2xl font-bold text-slate-900">
            Tableau de Bord des Infrastructures
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((project) => {
            const isDone = project.status === "acheve";
            return (
              <div
                key={project.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0B5D3B]">
                      {project.sector} • {project.quartier}
                    </span>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      {project.title}
                    </h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                      isDone
                        ? "bg-emerald-100 text-emerald-800"
                        : project.status === "en_cours"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    {isDone
                      ? "Achevé"
                      : project.status === "en_cours"
                      ? "En cours"
                      : "Planifié"}
                  </span>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {project.description}
                </p>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600">
                      Budget : {formatFcfa(project.budget_fcfa)}
                    </span>
                    <span className="text-[#0B5D3B]">
                      {project.progress_percent}% réalisé
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0B5D3B] transition-all"
                      style={{ width: `${project.progress_percent}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Documents budgétaires */}
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-6 w-6 text-[#0B5D3B]" />
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Documents Administratifs & Budgétaires
            </h2>
            <p className="text-sm text-slate-600">
              Délibérations, budgets primitifs et plans de développement disponibles
              au téléchargement ou en consultation au Secrétariat Général.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {BUDGET_DOCUMENTS.map((doc) => (
            <div
              key={doc.title}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div>
                <span className="text-xs font-semibold text-[#0B5D3B]">
                  {doc.category} • Exercice {doc.year}
                </span>
                <p className="font-bold text-slate-900">{doc.title}</p>
                <p className="text-xs text-slate-500">{doc.type}</p>
              </div>
              <a
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#0B5D3B] hover:text-[#0B5D3B] transition-colors"
              >
                <Download className="h-4 w-4" />
                Demander / Consulter
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
