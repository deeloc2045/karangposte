export type UserRole =
  | "citoyen"
  | "agent_etat_civil"
  | "moderateur"
  | "admin_mairie";

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  quartier: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export type DocumentType =
  | "extrait_naissance"
  | "copie_litterale_naissance"
  | "certificat_residence"
  | "acte_mariage"
  | "acte_deces"
  | "legalisation"
  | "certificat_celibat"
  | "certificat_vie_individuelle";

export type RequestStatus =
  | "pending"
  | "processing"
  | "ready"
  | "completed"
  | "rejected";

export type PaymentStatus = "unpaid" | "paid" | "waived";

export interface CivilStatusRequest {
  id: string;
  tracking_code: string;
  document_type: DocumentType;
  citizen_name: string;
  citizen_phone: string;
  citizen_email: string | null;
  quartier: string;
  metadata: Record<string, string>;
  attachment_url: string | null;
  status: RequestStatus;
  admin_notes: string | null;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  fee_fcfa: number;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export type DioytouCategory =
  | "suggestion"
  | "critique"
  | "signalement"
  | "felicitation";

export type DioytouStatus = "submitted" | "under_review" | "resolved";

export interface DioytouPost {
  id: string;
  category: DioytouCategory;
  quartier: string;
  title: string | null;
  content: string;
  image_url: string | null;
  is_anonymous: boolean;
  author_name: string;
  status: DioytouStatus;
  is_visible: boolean;
  official_response: string | null;
  responded_at: string | null;
  upvotes_count: number;
  created_at: string;
  updated_at: string;
}

export type NewsCategory =
  | "actualite"
  | "arrete"
  | "appel_offres"
  | "evenement"
  | "alerte";

export interface NewsAnnouncement {
  id: string;
  title: string;
  slug: string;
  category: NewsCategory;
  summary: string;
  content: string;
  image_url: string | null;
  document_url: string | null;
  is_published: boolean;
  is_urgent: boolean;
  author_id: string | null;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export type ProjectStatus = "planifie" | "en_cours" | "acheve";

export interface MunicipalProject {
  id: string;
  title: string;
  sector: string;
  quartier: string;
  budget_fcfa: number;
  progress_percent: number;
  status: ProjectStatus;
  description: string;
  fiscal_year: number;
  created_at: string;
  updated_at: string;
}

export interface MayorMessageSettings {
  badge: string;
  title: string;
  quote: string;
  author: string;
  subtitle: string;
  photo_url?: string | null;
}

export interface KeyFigureItem {
  label: string;
  value: string;
}

export interface ContactInfoSettings {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
}

export interface CouncilMember {
  role: string;
  name: string;
  commission: string;
}

export interface SiteSettingsBundle {
  mayor_message: MayorMessageSettings;
  key_figures: KeyFigureItem[];
  contact_info: ContactInfoSettings;
  municipal_council: CouncilMember[];
}
