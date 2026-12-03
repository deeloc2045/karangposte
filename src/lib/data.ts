import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";
import { MUNICIPAL_COUNCIL, MUNICIPALITY_INFO } from "@/lib/constants";
import type {
  DioytouPost,
  MunicipalProject,
  NewsAnnouncement,
  SiteSettingsBundle,
} from "@/types/database";

const FALLBACK_NEWS: NewsAnnouncement[] = [
  {
    id: "seed-news-1",
    title: "Digitalisation de l'État Civil : Vos actes en ligne à Karang Poste",
    slug: "digitalisation-etat-civil-karang-poste",
    category: "actualite",
    summary:
      "La Mairie de Karang Poste lance son portail e-administration pour faciliter la demande d'extraits de naissance et certificats de résidence.",
    content:
      "Dans le cadre de la modernisation des services publics municipaux, les habitants de Karang Poste et de la diaspora peuvent désormais soumettre leurs demandes d'actes d'état civil en ligne et suivre leur traitement en temps réel grâce à un code de suivi unique (KP-2026-XXXX).",
    image_url: null,
    document_url: null,
    is_published: true,
    is_urgent: false,
    author_id: null,
    published_at: "2026-11-15T10:00:00Z",
    created_at: "2026-11-15T10:00:00Z",
    updated_at: "2026-11-15T10:00:00Z",
  },
  {
    id: "seed-news-2",
    title: "Avis d'Appel d'Offres : Éclairage public solaire des axes frontaliers",
    slug: "appel-offres-eclairage-public-solaire-2026",
    category: "appel_offres",
    summary:
      "La Commune lance un appel d'offres ouvert pour l'installation de 120 lampadaires solaires dans les quartiers Escale, Douane et Médina.",
    content:
      "Les entreprises qualifiées sont invitées à retirer le dossier d'appel d'offres auprès du Secrétariat Général de la Mairie de Karang Poste. Date limite de dépôt : 30 du mois en cours à 12h00.",
    image_url: null,
    document_url: null,
    is_published: true,
    is_urgent: true,
    author_id: null,
    published_at: "2026-11-10T09:00:00Z",
    created_at: "2026-11-10T09:00:00Z",
    updated_at: "2026-11-10T09:00:00Z",
  },
  {
    id: "seed-news-3",
    title: "Arrêté municipal portant organisation du marché hebdomadaire (Louma)",
    slug: "arrete-organisation-marche-louma",
    category: "arrete",
    summary:
      "Nouvelles dispositions pour la fluidité de la circulation et l'assainissement autour du grand marché transfrontalier de Karang.",
    content:
      "Le Maire de la Commune de Karang Poste arrête les horaires d'approvisionnement et les zones dédiées aux commerçants transfrontaliers afin de garantir la sécurité routière sur la RN5 et la propreté des étals.",
    image_url: null,
    document_url: null,
    is_published: true,
    is_urgent: false,
    author_id: null,
    published_at: "2026-11-02T08:30:00Z",
    created_at: "2026-11-02T08:30:00Z",
    updated_at: "2026-11-02T08:30:00Z",
  },
];

const FALLBACK_DIOYTOU: DioytouPost[] = [
  {
    id: "seed-dioytou-1",
    category: "signalement",
    quartier: "Escale / RN5",
    title: "Lampadaire en panne près du carrefour de la Douane",
    content:
      "Deux lampadaires solaires ne s'allument plus depuis 4 jours à l'entrée de la gare routière. Cela réduit la visibilité le soir pour les voyageurs.",
    image_url: null,
    is_anonymous: false,
    author_name: "Moussa Ndiaye",
    status: "under_review",
    is_visible: true,
    official_response:
      "Merci pour ce signalement. L'équipe technique municipale a été dépêchée pour vérifier les batteries et procédera au remplacement cette semaine.",
    responded_at: "2026-11-14T14:00:00Z",
    upvotes_count: 18,
    created_at: "2026-11-13T16:20:00Z",
    updated_at: "2026-11-14T14:00:00Z",
  },
  {
    id: "seed-dioytou-2",
    category: "suggestion",
    quartier: "Médina Karang",
    title: "Aménagement d'un espace ombragé devant le Poste de Santé",
    content:
      "Il serait très utile d'installer des bancs et un abri pour les mamans et personnes âgées qui attendent le matin devant le poste de santé.",
    image_url: null,
    is_anonymous: false,
    author_name: "Aïssatou Diallo",
    status: "resolved",
    is_visible: true,
    official_response:
      "Proposition retenue ! Les travaux d'installation de l'auvent et de 6 bancs publics ont été intégrés et achevés ce mois-ci.",
    responded_at: "2026-11-11T11:30:00Z",
    upvotes_count: 34,
    created_at: "2026-11-08T09:15:00Z",
    updated_at: "2026-11-11T11:30:00Z",
  },
  {
    id: "seed-dioytou-3",
    category: "felicitation",
    quartier: "Darou Salam",
    title: "Salubrité et curage des caniveaux avant l'hivernage",
    content:
      "Félicitations aux équipes de nettoyage et aux jeunes volontaires pour le curage rapide des caniveaux dans le quartier.",
    image_url: null,
    is_anonymous: true,
    author_name: "Anonyme",
    status: "resolved",
    is_visible: true,
    official_response:
      "La Mairie remercie l'ensemble des comités de quartier et des associations de jeunesse pour leur engagement citoyen.",
    responded_at: "2026-11-06T15:00:00Z",
    upvotes_count: 27,
    created_at: "2026-11-05T12:00:00Z",
    updated_at: "2026-11-06T15:00:00Z",
  },
];

const FALLBACK_PROJECTS: MunicipalProject[] = [
  {
    id: "seed-proj-1",
    title: "Extension du réseau d'éclairage public solaire (Phase 2)",
    sector: "Énergie & Sécurité",
    quartier: "Escale, Douane, Médina",
    budget_fcfa: 45000000,
    progress_percent: 75,
    status: "en_cours",
    description:
      "Installation de 120 lampadaires solaires LED le long des axes commerciaux et des zones résidentielles.",
    fiscal_year: 2026,
    created_at: "2026-01-15T00:00:00Z",
    updated_at: "2026-11-01T00:00:00Z",
  },
  {
    id: "seed-proj-2",
    title: "Réhabilitation du Poste de Santé de Karang Poste",
    sector: "Santé",
    quartier: "Médina Karang",
    budget_fcfa: 32000000,
    progress_percent: 100,
    status: "acheve",
    description:
      "Rénovation de la maternité, équipement en chaîne de froid solaire et aménagement de la salle d'attente.",
    fiscal_year: 2026,
    created_at: "2026-01-10T00:00:00Z",
    updated_at: "2026-10-15T00:00:00Z",
  },
  {
    id: "seed-proj-3",
    title: "Modernisation de la Gare Routière Transfrontalière",
    sector: "Infrastructures & Économie",
    quartier: "Carrefour Douane",
    budget_fcfa: 85000000,
    progress_percent: 40,
    status: "en_cours",
    description:
      "Pavage des quais d'embarquement, construction de blocs sanitaires et guichets d'accueil pour les voyageurs Sénégal-Gambie.",
    fiscal_year: 2026,
    created_at: "2026-02-01T00:00:00Z",
    updated_at: "2026-11-10T00:00:00Z",
  },
  {
    id: "seed-proj-4",
    title: "Construction de 4 salles de classe équipées",
    sector: "Éducation",
    quartier: "Darou Salam",
    budget_fcfa: 28000000,
    progress_percent: 15,
    status: "planifie",
    description:
      "Augmentation de la capacité d'accueil de l'école élémentaire avec mobilier scolaire complet.",
    fiscal_year: 2026,
    created_at: "2026-03-01T00:00:00Z",
    updated_at: "2026-11-01T00:00:00Z",
  },
];

export async function getPublishedNews(limit = 6): Promise<NewsAnnouncement[]> {
  if (!isServerSupabaseConfigured()) {
    return FALLBACK_NEWS.slice(0, limit);
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("news_announcements")
      .select("*")
      .eq("is_published", true)
      .order("is_urgent", { ascending: false })
      .order("published_at", { ascending: false })
      .limit(limit);

    if (error || !data || data.length === 0) {
      return FALLBACK_NEWS.slice(0, limit);
    }
    return data as NewsAnnouncement[];
  } catch {
    return FALLBACK_NEWS.slice(0, limit);
  }
}

export async function getPublicDioytouPosts(): Promise<DioytouPost[]> {
  if (!isServerSupabaseConfigured()) {
    return FALLBACK_DIOYTOU;
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("dioytou_posts")
      .select("*")
      .eq("is_visible", true)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error || !data || data.length === 0) {
      return FALLBACK_DIOYTOU;
    }
    return data as DioytouPost[];
  } catch {
    return FALLBACK_DIOYTOU;
  }
}

export async function getMunicipalProjects(): Promise<MunicipalProject[]> {
  if (!isServerSupabaseConfigured()) {
    return FALLBACK_PROJECTS;
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("municipal_projects")
      .select("*")
      .order("fiscal_year", { ascending: false })
      .order("progress_percent", { ascending: false });

    if (error || !data || data.length === 0) {
      return FALLBACK_PROJECTS;
    }
    return data as MunicipalProject[];
  } catch {
    return FALLBACK_PROJECTS;
  }
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsBundle = {
  mayor_message: {
    badge: "Mot du Maire",
    title: "Une commune moderne, transparente et proche de ses citoyens",
    quote:
      "Chères citoyennes, chers citoyens de Karang Poste et de la diaspora, notre commune occupe une place singulière en tant que porte d'entrée méridionale du Sénégal et poumon économique de l'arrondissement de Toubacouta. Avec ce portail numérique, nous rapprochons l'administration de chaque foyer, simplifions l'accès à l'état civil et ouvrons un dialogue permanent grâce à l'espace citoyen Dioytou.",
    author: "Le Maire et le Conseil Municipal",
    subtitle: `${MUNICIPALITY_INFO.name} • ${MUNICIPALITY_INFO.arrondissement}`,
  },
  key_figures: [
    { value: "15 000+", label: "Habitants & résidents" },
    { value: "RN5", label: "Corridor Sénégal–Gambie" },
    { value: "10+", label: "Quartiers & villages rattachés" },
    { value: "24–48h", label: "Délai moyen d'état civil" },
  ],
  contact_info: {
    phone: MUNICIPALITY_INFO.phone,
    whatsapp: MUNICIPALITY_INFO.whatsapp,
    email: MUNICIPALITY_INFO.email,
    address: MUNICIPALITY_INFO.address,
    hours: MUNICIPALITY_INFO.hours,
  },
  municipal_council: MUNICIPAL_COUNCIL,
};

export async function getSiteSettings(): Promise<SiteSettingsBundle> {
  if (!isServerSupabaseConfigured()) {
    return DEFAULT_SITE_SETTINGS;
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("key, value");

    if (error || !data || data.length === 0) {
      return DEFAULT_SITE_SETTINGS;
    }

    const map = new Map<string, unknown>();
    for (const row of data as { key: string; value: unknown }[]) {
      map.set(row.key, row.value);
    }

    return {
      mayor_message:
        (map.get("mayor_message") as SiteSettingsBundle["mayor_message"]) ??
        DEFAULT_SITE_SETTINGS.mayor_message,
      key_figures:
        (map.get("key_figures") as SiteSettingsBundle["key_figures"]) ??
        DEFAULT_SITE_SETTINGS.key_figures,
      contact_info:
        (map.get("contact_info") as SiteSettingsBundle["contact_info"]) ??
        DEFAULT_SITE_SETTINGS.contact_info,
      municipal_council:
        (map.get("municipal_council") as SiteSettingsBundle["municipal_council"]) ??
        DEFAULT_SITE_SETTINGS.municipal_council,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
