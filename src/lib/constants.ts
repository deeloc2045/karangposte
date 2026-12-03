import type { DocumentType, DioytouCategory, NewsCategory, RequestStatus, DioytouStatus } from "@/types/database";

export const MUNICIPALITY_INFO = {
  name: "Commune de Karang Poste",
  shortName: "Mairie de Karang Poste",
  motto: "Un Peuple – Un But – Une Foi",
  region: "Fatick",
  department: "Foundiougne",
  arrondissement: "Toubacouta",
  country: "Sénégal",
  phone: "+221 33 948 00 00",
  whatsapp: "+221 77 000 00 00",
  email: "contact@karangposte.sn",
  address: "Route Nationale 5 (RN5), Face à la Douane, Karang Poste, Fatick",
  hours: "Lundi – Vendredi : 08h00 – 13h30 & 14h30 – 17h00",
  coordinates: {
    lat: 13.6056,
    lng: -16.4167,
  },
};

export const EMERGENCY_NUMBERS = [
  {
    label: "Gendarmerie Nationale (Brigade de Karang)",
    number: "17 / +221 33 948 10 17",
    description: "Sécurité publique et frontalière 24h/24",
  },
  {
    label: "Poste de Santé de Karang Poste",
    number: "+221 33 948 10 15",
    description: "Urgences médicales et maternité",
  },
  {
    label: "Sapeurs-Pompiers (Secours)",
    number: "18",
    description: "Incendies et secours routiers RN5",
  },
  {
    label: "Permanence Mairie & État Civil",
    number: "+221 77 000 00 00",
    description: "Assistance administrative et signalements urgents",
  },
];

export const QUARTIERS_KARANG = [
  "Escale / RN5",
  "Médina Karang",
  "Douane / Frontière",
  "Darou Salam",
  "Keur Ayib",
  "Santhiaba",
  "Bantanding",
  "Ndiayène",
  "Village de Missirah (Rattaché)",
  "Village de Keur Samba Gueye (Rattaché)",
  "Autre / Diaspora",
];

export interface DocumentCatalogItem {
  type: DocumentType;
  label: string;
  description: string;
  feeFcfa: number;
  delay: string;
  requiredDocs: string[];
  dynamicFields: {
    key: string;
    label: string;
    placeholder: string;
    required: boolean;
    type?: "text" | "date" | "number";
  }[];
}

export const DOCUMENT_CATALOG: DocumentCatalogItem[] = [
  {
    type: "extrait_naissance",
    label: "Extrait d'Acte de Naissance",
    description: "Document officiel attestant de la naissance d'un citoyen enregistré à Karang Poste.",
    feeFcfa: 500,
    delay: "24h à 48h ouvrées",
    requiredDocs: ["Numéro de registre et année de naissance", "Copie CNI du demandeur ou livret de famille"],
    dynamicFields: [
      { key: "person_full_name", label: "Nom complet de la personne concernée", placeholder: "Ex: Fatou Diouf", required: true },
      { key: "birth_date", label: "Date de naissance", placeholder: "JJ/MM/AAAA", required: true, type: "date" },
      { key: "register_number", label: "Numéro de registre (si connu)", placeholder: "Ex: 145 / 2004", required: false },
      { key: "father_name", label: "Prénom et nom du père", placeholder: "Ex: Ibrahima Diouf", required: true },
      { key: "mother_name", label: "Prénom et nom de la mère", placeholder: "Ex: Aminata Sarr", required: true },
    ],
  },
  {
    type: "copie_litterale_naissance",
    label: "Copie Littérale d'Acte de Naissance",
    description: "Reproduction intégrale de l'acte de naissance (souvent requise pour passeport ou visa).",
    feeFcfa: 1000,
    delay: "48h ouvrées",
    requiredDocs: ["Ancien extrait ou numéro de registre", "Copie CNI"],
    dynamicFields: [
      { key: "person_full_name", label: "Nom complet de la personne concernée", placeholder: "Ex: Modou Faye", required: true },
      { key: "birth_date", label: "Date de naissance", placeholder: "JJ/MM/AAAA", required: true, type: "date" },
      { key: "register_number", label: "Numéro de registre et année", placeholder: "Ex: 088 / 1998", required: true },
    ],
  },
  {
    type: "certificat_residence",
    label: "Certificat de Résidence",
    description: "Attestation officielle confirmant le domicile dans la commune de Karang Poste.",
    feeFcfa: 500,
    delay: "24h ouvrées",
    requiredDocs: ["Copie CNI ou Passeport", "Attestation du délégué de quartier ou facture eau/électricité"],
    dynamicFields: [
      { key: "address_details", label: "Adresse exacte / Point de repère", placeholder: "Près du marché, rue de la Douane", required: true },
      { key: "residence_duration", label: "Durée de résidence à Karang", placeholder: "Ex: 5 ans", required: true },
      { key: "purpose", label: "Motif de la demande", placeholder: "Ex: Dossier bancaire / Emploi", required: false },
    ],
  },
  {
    type: "acte_mariage",
    label: "Extrait d'Acte de Mariage",
    description: "Justificatif officiel d'union civile enregistrée à l'état civil de Karang Poste.",
    feeFcfa: 1000,
    delay: "48h ouvrées",
    requiredDocs: ["Livret de famille ou référence du registre", "CNI de l'un des époux"],
    dynamicFields: [
      { key: "spouse_1", label: "Nom complet de l'époux", placeholder: "Ex: Ousmane Ba", required: true },
      { key: "spouse_2", label: "Nom complet de l'épouse", placeholder: "Ex: Mariama Cissé", required: true },
      { key: "marriage_date", label: "Date du mariage", placeholder: "JJ/MM/AAAA", required: true, type: "date" },
      { key: "register_number", label: "Numéro de registre (si connu)", placeholder: "Ex: 23 / 2021", required: false },
    ],
  },
  {
    type: "legalisation",
    label: "Légalisation de Signature / Copie Conforme",
    description: "Certification de conformité de diplômes, attestations ou signatures.",
    feeFcfa: 500,
    delay: "Sous 24h",
    requiredDocs: ["Document original à présenter au retrait", "Pièce d'identité en cours de validité"],
    dynamicFields: [
      { key: "document_nature", label: "Nature du document à légaliser", placeholder: "Ex: Diplôme de Baccalauréat", required: true },
      { key: "copies_count", label: "Nombre de copies", placeholder: "Ex: 3", required: true, type: "number" },
    ],
  },
  {
    type: "certificat_celibat",
    label: "Certificat de Célibat / Non-Remariage",
    description: "Attestation sur l'honneur visée par l'officier d'état civil.",
    feeFcfa: 1000,
    delay: "48h ouvrées",
    requiredDocs: ["Extrait de naissance récent", "Copie CNI", "2 témoins majeurs au retrait"],
    dynamicFields: [
      { key: "birth_date", label: "Date de naissance", placeholder: "JJ/MM/AAAA", required: true, type: "date" },
      { key: "birth_place", label: "Lieu de naissance", placeholder: "Ex: Karang Poste", required: true },
    ],
  },
  {
    type: "acte_deces",
    label: "Extrait d'Acte de Décès",
    description: "Acte officiel constatant le décès pour les démarches successorales ou administratives.",
    feeFcfa: 500,
    delay: "24h ouvrées",
    requiredDocs: ["Certificat médical de décès ou numéro de registre", "CNI du déclarant"],
    dynamicFields: [
      { key: "deceased_name", label: "Nom complet du défunt", placeholder: "Nom et prénom", required: true },
      { key: "death_date", label: "Date du décès", placeholder: "JJ/MM/AAAA", required: true, type: "date" },
      { key: "relationship", label: "Lien avec le défunt", placeholder: "Ex: Fils / Épouse", required: true },
    ],
  },
];

export const REQUEST_STATUS_META: Record<
  RequestStatus,
  { label: string; color: string; description: string }
> = {
  pending: {
    label: "En attente",
    color: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Votre demande a été enregistrée et attend sa prise en charge par un agent.",
  },
  processing: {
    label: "En traitement",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    description: "Vérification des registres et préparation de l'acte en cours.",
  },
  ready: {
    label: "Prêt au retrait",
    color: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description: "Votre document est signé et disponible au guichet unique de la Mairie.",
  },
  completed: {
    label: "Retiré / Clôturé",
    color: "bg-slate-100 text-slate-700 border-slate-200",
    description: "Le document a été remis au demandeur.",
  },
  rejected: {
    label: "Rejeté / Incomplet",
    color: "bg-red-100 text-red-800 border-red-200",
    description: "Pièce justificative illisible ou information manquante. Voir motif ci-dessous.",
  },
};

export const DIOYTOU_CATEGORY_META: Record<
  DioytouCategory,
  { label: string; badgeClass: string }
> = {
  suggestion: { label: "Suggestion", badgeClass: "bg-emerald-100 text-emerald-800" },
  signalement: { label: "Signalement", badgeClass: "bg-amber-100 text-amber-800" },
  critique: { label: "Doléance / Critique", badgeClass: "bg-red-100 text-red-800" },
  felicitation: { label: "Félicitation", badgeClass: "bg-sky-100 text-sky-800" },
};

export const DIOYTOU_STATUS_META: Record<
  DioytouStatus,
  { label: string; badgeClass: string }
> = {
  submitted: { label: "Soumis", badgeClass: "bg-slate-100 text-slate-700" },
  under_review: { label: "À l'étude", badgeClass: "bg-amber-100 text-amber-800" },
  resolved: { label: "Traité / Résolu", badgeClass: "bg-emerald-100 text-emerald-800" },
};

export const NEWS_CATEGORY_META: Record<
  NewsCategory,
  { label: string; badgeClass: string }
> = {
  actualite: { label: "Actualité", badgeClass: "bg-emerald-100 text-emerald-800" },
  arrete: { label: "Arrêté Municipal", badgeClass: "bg-slate-100 text-slate-800" },
  appel_offres: { label: "Appel d'Offres", badgeClass: "bg-amber-100 text-amber-800" },
  evenement: { label: "Événement", badgeClass: "bg-sky-100 text-sky-800" },
  alerte: { label: "Alerte Urgente", badgeClass: "bg-red-100 text-red-800" },
};

export const MUNICIPAL_COUNCIL = [
  {
    role: "Maire de la Commune",
    name: "M. le Maire de Karang Poste",
    commission: "Exécutif Municipal & Représentation",
  },
  {
    role: "1er Adjoint au Maire",
    name: "Chargé des Finances & Coopération Transfrontalière",
    commission: "Commission Finances, Budget & Planification",
  },
  {
    role: "2ème Adjoint au Maire",
    name: "Chargé de l'État Civil & Affaires Sociales",
    commission: "Commission État Civil, Santé & Action Sociale",
  },
  {
    role: "3ème Adjoint au Maire",
    name: "Chargé de l'Urbanisme, Environnement & Salubrité",
    commission: "Commission Aménagement, Voirie & Environnement",
  },
  {
    role: "Secrétaire Général",
    name: "Administration Générale & Coordination des Services",
    commission: "Direction Administrative",
  },
];

export const BUDGET_DOCUMENTS = [
  {
    title: "Budget Primitif 2026 – Commune de Karang Poste",
    type: "PDF • 1.8 Mo",
    year: "2026",
    category: "Finances Publiques",
  },
  {
    title: "Compte Administratif & Rapport d'Exécution 2025",
    type: "PDF • 2.4 Mo",
    year: "2025",
    category: "Reddition des comptes",
  },
  {
    title: "Plan de Développement Communal (PDC) 2024–2028",
    type: "PDF • 4.1 Mo",
    year: "2024",
    category: "Planification",
  },
  {
    title: "Guide des Taxes Locales & Redevances du Marché",
    type: "PDF • 950 Ko",
    year: "2026",
    category: "Fiscalité Locale",
  },
];
