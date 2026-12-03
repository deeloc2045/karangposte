"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Loader2, AlertCircle } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { Emblem } from "@/components/Emblem";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!isSupabaseConfigured()) {
        throw new Error(
          "Supabase n'est pas configuré. Vérifiez vos variables d'environnement."
        );
      }

      const supabase = createClient();
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (authError || !authData.user) {
        throw new Error(
          "Identifiants invalides : " + (authError?.message || "Erreur")
        );
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", authData.user.id)
        .single();

      const params = new URLSearchParams(window.location.search);
      const requestedRedirect = params.get("redirect");

      if (profile?.role === "admin_mairie") {
        router.push(
          requestedRedirect && requestedRedirect.startsWith("/")
            ? requestedRedirect
            : "/portail-admin"
        );
      } else {
        router.push("/admin");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <Emblem className="h-14 w-14" />
          <span className="inline-flex items-center gap-1 rounded-full bg-[#0B5D3B]/10 px-3 py-1 text-xs font-bold text-[#0B5D3B]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Accès Réservé — Agents & Administration
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Back-Office Mairie de Karang Poste
          </h1>
          <p className="text-xs text-slate-500">
            Connectez-vous avec votre email activé par l&apos;administrateur et
            votre code d&apos;accès.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-[#DC2626]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Adresse email professionnelle
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="agent@karangposte.sn"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0B5D3B] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/15"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Code d&apos;accès / Mot de passe
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0B5D3B] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/15"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B5D3B] px-5 py-3 text-sm font-bold text-white hover:bg-[#07422A] disabled:opacity-60 transition-colors"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Se connecter au tableau de bord
          </button>
        </form>
      </div>
    </div>
  );
}
