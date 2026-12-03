import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "Mairie de Karang Poste | Portail Officiel & E-Administration",
    template: "%s | Mairie de Karang Poste",
  },
  description:
    "Site officiel et portail citoyen de la Commune de Karang Poste (Fatick, Sénégal). Demandes d'actes d'état civil en ligne, suivi de dossiers, espace citoyen Dioytou et transparence municipale.",
  keywords: [
    "Karang Poste",
    "Mairie de Karang Poste",
    "Fatick",
    "Foundiougne",
    "Toubacouta",
    "État civil Sénégal",
    "Dioytou",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900 antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
