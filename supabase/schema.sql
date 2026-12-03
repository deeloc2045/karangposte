-- ==============================================================================
-- SCHEMA SQL COMPLET - MAIRIE DE KARANG POSTE (SUPABASE SELF-HOSTED)
-- ==============================================================================
-- Exécuter ce script dans le SQL Editor de votre instance Supabase (Docker/Coolify).
-- Inclut : Tables, Index, Triggers, Fonctions RPC, Realtime, Storage Buckets et RLS.

-- Extensions requises
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 1. FONCTIONS UTILITAIRES & TRIGGERS
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ==============================================================================
-- 2. TABLE `profiles` (Gestion des rôles)
-- ==============================================================================
-- Rôles : 'citoyen', 'agent_etat_civil', 'moderateur', 'admin_mairie'

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  quartier TEXT,
  role TEXT NOT NULL DEFAULT 'citoyen'
    CHECK (role IN ('citoyen', 'agent_etat_civil', 'moderateur', 'admin_mairie')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Création automatique du profil lors de l'inscription d'un utilisateur Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'citoyen')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Fonction helper pour vérifier le rôle dans les politiques RLS
CREATE OR REPLACE FUNCTION public.has_role(allowed_roles TEXT[])
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role = ANY(allowed_roles)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ==============================================================================
-- 3. TABLE `civil_status_requests` (Demandes de papiers / État civil)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.civil_status_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_code TEXT UNIQUE NOT NULL,
  document_type TEXT NOT NULL CHECK (
    document_type IN (
      'extrait_naissance',
      'copie_litterale_naissance',
      'certificat_residence',
      'acte_mariage',
      'acte_deces',
      'legalisation',
      'certificat_celibat',
      'certificat_vie_individuelle'
    )
  ),
  citizen_name TEXT NOT NULL,
  citizen_phone TEXT NOT NULL,
  citizen_email TEXT,
  quartier TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  attachment_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'processing', 'ready', 'completed', 'rejected')),
  admin_notes TEXT,
  payment_status TEXT NOT NULL DEFAULT 'unpaid'
    CHECK (payment_status IN ('unpaid', 'paid', 'waived')),
  payment_reference TEXT,
  fee_fcfa INTEGER NOT NULL DEFAULT 0,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_civil_requests_tracking ON public.civil_status_requests(tracking_code);
CREATE INDEX IF NOT EXISTS idx_civil_requests_status ON public.civil_status_requests(status);
CREATE INDEX IF NOT EXISTS idx_civil_requests_created ON public.civil_status_requests(created_at DESC);

DROP TRIGGER IF EXISTS set_civil_requests_updated_at ON public.civil_status_requests;
CREATE TRIGGER set_civil_requests_updated_at
  BEFORE UPDATE ON public.civil_status_requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Fonction RPC sécurisée pour le suivi public d'une demande par code (sans exposer les données d'autres citoyens)
CREATE OR REPLACE FUNCTION public.track_civil_status_request(p_tracking_code TEXT)
RETURNS TABLE (
  id UUID,
  tracking_code TEXT,
  document_type TEXT,
  citizen_name TEXT,
  quartier TEXT,
  status TEXT,
  admin_notes TEXT,
  payment_status TEXT,
  fee_fcfa INTEGER,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    r.id,
    r.tracking_code,
    r.document_type,
    r.citizen_name,
    r.quartier,
    r.status,
    r.admin_notes,
    r.payment_status,
    r.fee_fcfa,
    r.created_at,
    r.updated_at
  FROM public.civil_status_requests r
  WHERE UPPER(TRIM(r.tracking_code)) = UPPER(TRIM(p_tracking_code))
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 4. TABLE `dioytou_posts` (Espace Citoyen : Avis, Suggestions & Doléances)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.dioytou_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL CHECK (
    category IN ('suggestion', 'critique', 'signalement', 'felicitation')
  ),
  quartier TEXT NOT NULL,
  title TEXT,
  content TEXT NOT NULL,
  image_url TEXT,
  is_anonymous BOOLEAN NOT NULL DEFAULT false,
  author_name TEXT NOT NULL DEFAULT 'Anonyme',
  status TEXT NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('submitted', 'under_review', 'resolved')),
  is_visible BOOLEAN NOT NULL DEFAULT true,
  official_response TEXT,
  responded_at TIMESTAMPTZ,
  upvotes_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_dioytou_category ON public.dioytou_posts(category);
CREATE INDEX IF NOT EXISTS idx_dioytou_status ON public.dioytou_posts(status);
CREATE INDEX IF NOT EXISTS idx_dioytou_created ON public.dioytou_posts(created_at DESC);

DROP TRIGGER IF EXISTS set_dioytou_updated_at ON public.dioytou_posts;
CREATE TRIGGER set_dioytou_updated_at
  BEFORE UPDATE ON public.dioytou_posts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Fonction RPC atomique pour appuyer une suggestion ("J'appuie cette suggestion")
CREATE OR REPLACE FUNCTION public.increment_dioytou_upvote(p_post_id UUID)
RETURNS INTEGER AS $$
DECLARE
  new_count INTEGER;
BEGIN
  UPDATE public.dioytou_posts
  SET upvotes_count = upvotes_count + 1
  WHERE id = p_post_id AND is_visible = true
  RETURNING upvotes_count INTO new_count;

  RETURN COALESCE(new_count, 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 5. TABLE `news_announcements` (Actualités, Arrêtés, Appels d'offres)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.news_announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL DEFAULT 'actualite'
    CHECK (category IN ('actualite', 'arrete', 'appel_offres', 'evenement', 'alerte')),
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  document_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  is_urgent BOOLEAN NOT NULL DEFAULT false,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_news_published ON public.news_announcements(is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_category ON public.news_announcements(category);

DROP TRIGGER IF EXISTS set_news_updated_at ON public.news_announcements;
CREATE TRIGGER set_news_updated_at
  BEFORE UPDATE ON public.news_announcements
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ==============================================================================
-- 6. TABLE `municipal_projects` (Projets, Transparence & Budget)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.municipal_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  sector TEXT NOT NULL,
  quartier TEXT NOT NULL,
  budget_fcfa BIGINT NOT NULL DEFAULT 0,
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  status TEXT NOT NULL DEFAULT 'en_cours'
    CHECK (status IN ('planifie', 'en_cours', 'acheve')),
  description TEXT NOT NULL,
  fiscal_year INTEGER NOT NULL DEFAULT 2026,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

DROP TRIGGER IF EXISTS set_projects_updated_at ON public.municipal_projects;
CREATE TRIGGER set_projects_updated_at
  BEFORE UPDATE ON public.municipal_projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ==============================================================================
-- 7. ROW LEVEL SECURITY (RLS)
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.civil_status_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dioytou_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.municipal_projects ENABLE ROW LEVEL SECURITY;

-- Policies: `profiles`
DROP POLICY IF EXISTS "Les utilisateurs peuvent voir leur propre profil" ON public.profiles;
CREATE POLICY "Les utilisateurs peuvent voir leur propre profil"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Les admins peuvent voir tous les profils" ON public.profiles;
CREATE POLICY "Les admins peuvent voir tous les profils"
  ON public.profiles FOR SELECT
  USING (public.has_role(ARRAY['admin_mairie']));

DROP POLICY IF EXISTS "Les admins peuvent modifier les profils" ON public.profiles;
CREATE POLICY "Les admins peuvent modifier les profils"
  ON public.profiles FOR UPDATE
  USING (public.has_role(ARRAY['admin_mairie']));

-- Policies: `civil_status_requests`
-- Tout citoyen peut soumettre une demande (même sans compte)
DROP POLICY IF EXISTS "Tout le monde peut soumettre une demande d'état civil" ON public.civil_status_requests;
CREATE POLICY "Tout le monde peut soumettre une demande d'état civil"
  ON public.civil_status_requests FOR INSERT
  WITH CHECK (true);

-- Seuls les agents d'état civil et admins peuvent lister/voir toutes les demandes
DROP POLICY IF EXISTS "Agents et admins voient les demandes d'état civil" ON public.civil_status_requests;
CREATE POLICY "Agents et admins voient les demandes d'état civil"
  ON public.civil_status_requests FOR SELECT
  USING (public.has_role(ARRAY['agent_etat_civil', 'admin_mairie']));

-- Seuls les agents d'état civil et admins peuvent mettre à jour une demande
DROP POLICY IF EXISTS "Agents et admins modifient les demandes d'état civil" ON public.civil_status_requests;
CREATE POLICY "Agents et admins modifient les demandes d'état civil"
  ON public.civil_status_requests FOR UPDATE
  USING (public.has_role(ARRAY['agent_etat_civil', 'admin_mairie']));

-- Policies: `dioytou_posts`
DROP POLICY IF EXISTS "Lecture publique des publications Dioytou visibles" ON public.dioytou_posts;
CREATE POLICY "Lecture publique des publications Dioytou visibles"
  ON public.dioytou_posts FOR SELECT
  USING (is_visible = true OR public.has_role(ARRAY['moderateur', 'admin_mairie']));

DROP POLICY IF EXISTS "Tout citoyen peut publier sur Dioytou" ON public.dioytou_posts;
CREATE POLICY "Tout citoyen peut publier sur Dioytou"
  ON public.dioytou_posts FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Modérateurs et admins gèrent Dioytou" ON public.dioytou_posts;
CREATE POLICY "Modérateurs et admins gèrent Dioytou"
  ON public.dioytou_posts FOR UPDATE
  USING (public.has_role(ARRAY['moderateur', 'admin_mairie']));

DROP POLICY IF EXISTS "Admins peuvent supprimer sur Dioytou" ON public.dioytou_posts;
CREATE POLICY "Admins peuvent supprimer sur Dioytou"
  ON public.dioytou_posts FOR DELETE
  USING (public.has_role(ARRAY['admin_mairie']));

-- Policies: `news_announcements`
DROP POLICY IF EXISTS "Lecture publique des actualités publiées" ON public.news_announcements;
CREATE POLICY "Lecture publique des actualités publiées"
  ON public.news_announcements FOR SELECT
  USING (is_published = true OR public.has_role(ARRAY['moderateur', 'admin_mairie', 'agent_etat_civil']));

DROP POLICY IF EXISTS "Staff mairie peut gérer les actualités" ON public.news_announcements;
CREATE POLICY "Staff mairie peut gérer les actualités"
  ON public.news_announcements FOR ALL
  USING (public.has_role(ARRAY['moderateur', 'admin_mairie']));

-- Policies: `municipal_projects`
DROP POLICY IF EXISTS "Lecture publique des projets municipaux" ON public.municipal_projects;
CREATE POLICY "Lecture publique des projets municipaux"
  ON public.municipal_projects FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins gèrent les projets municipaux" ON public.municipal_projects;
CREATE POLICY "Admins gèrent les projets municipaux"
  ON public.municipal_projects FOR ALL
  USING (public.has_role(ARRAY['admin_mairie']));

-- ==============================================================================
-- 8. REALTIME SUBSCRIPTIONS
-- ==============================================================================

-- Activer Realtime pour le suivi des dossiers et le mur Dioytou
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.civil_status_requests;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.dioytou_posts;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ==============================================================================
-- 9. STORAGE BUCKETS & POLICIES
-- ==============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'civil-status-attachments',
    'civil-status-attachments',
    false,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'dioytou-images',
    'dioytou-images',
    true,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'municipal-documents',
    'municipal-documents',
    true,
    20971520, -- 20 MB
    ARRAY['application/pdf', 'image/jpeg', 'image/png']
  )
ON CONFLICT (id) DO NOTHING;

-- Upload public des pièces justificatives (bucket privé : lecture réservée aux agents/admins)
DROP POLICY IF EXISTS "Upload public CNI et justificatifs" ON storage.objects;
CREATE POLICY "Upload public CNI et justificatifs"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'civil-status-attachments');

DROP POLICY IF EXISTS "Lecture des justificatifs réservée aux agents et admins" ON storage.objects;
CREATE POLICY "Lecture des justificatifs réservée aux agents et admins"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'civil-status-attachments'
    AND public.has_role(ARRAY['agent_etat_civil', 'admin_mairie'])
  );

-- Dioytou images (public read + upload)
DROP POLICY IF EXISTS "Upload public images Dioytou" ON storage.objects;
CREATE POLICY "Upload public images Dioytou"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'dioytou-images');

DROP POLICY IF EXISTS "Lecture publique images Dioytou" ON storage.objects;
CREATE POLICY "Lecture publique images Dioytou"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'dioytou-images');

-- Documents municipaux (lecture publique, écriture admin)
DROP POLICY IF EXISTS "Lecture publique documents municipaux" ON storage.objects;
CREATE POLICY "Lecture publique documents municipaux"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'municipal-documents');

DROP POLICY IF EXISTS "Upload documents municipaux par admins" ON storage.objects;
CREATE POLICY "Upload documents municipaux par admins"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'municipal-documents'
    AND public.has_role(ARRAY['admin_mairie', 'moderateur'])
  );

-- ==============================================================================
-- 10. DONNÉES INITIALES (SEED)
-- ==============================================================================

INSERT INTO public.news_announcements (title, slug, category, summary, content, is_published, is_urgent)
VALUES
  (
    'Digitalisation de l''État Civil : Vos actes en ligne à Karang Poste',
    'digitalisation-etat-civil-karang-poste',
    'actualite',
    'La Mairie de Karang Poste lance son portail e-administration pour faciliter la demande d''extraits de naissance et certificats de résidence.',
    'Dans le cadre de la modernisation des services publics municipaux, les habitants de Karang Poste et de la diaspora peuvent désormais soumettre leurs demandes d''actes d''état civil en ligne et suivre leur traitement en temps réel grâce à un code de suivi unique (KP-2026-XXXX). Le retrait s''effectue au guichet unique de la Mairie.',
    true,
    false
  ),
  (
    'Avis d''Appel d''Offres : Éclairage public solaire des axes frontaliers',
    'appel-offres-eclairage-public-solaire-2026',
    'appel_offres',
    'La Commune lance un appel d''offres ouvert pour l''installation de 120 lampadaires solaires dans les quartiers Escale, Douane et Médina.',
    'Les entreprises qualifiées sont invitées à retirer le dossier d''appel d''offres auprès du Secrétariat Général de la Mairie de Karang Poste ou à le télécharger depuis l''espace Transparence. Date limite de dépôt des offres : 30 du mois en cours à 12h00.',
    true,
    true
  ),
  (
    'Arrêté municipal portant organisation du marché hebdomadaire (Louma)',
    'arrete-organisation-marche-louma',
    'arrete',
    'Nouvelles dispositions pour la fluidité de la circulation et l''assainissement autour du grand marché transfrontalier de Karang.',
    'Le Maire de la Commune de Karang Poste arrête les horaires d''approvisionnement et les zones dédiées aux commerçants transfrontaliers afin de garantir la sécurité routière sur la RN5 et la propreté des étals.',
    true,
    false
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.dioytou_posts (category, quartier, title, content, is_anonymous, author_name, status, official_response, responded_at, upvotes_count)
VALUES
  (
    'signalement',
    'Escale / RN5',
    'Lampadaire en panne près du carrefour de la Douane',
    'Deux lampadaires solaires ne s''allument plus depuis 4 jours à l''entrée de la gare routière. Cela réduit la visibilité le soir pour les voyageurs.',
    false,
    'Moussa Ndiaye',
    'under_review',
    'Merci pour ce signalement. L''équipe technique municipale a été dépêchée pour vérifier les batteries et procédera au remplacement cette semaine.',
    timezone('utc'::text, now()) - interval '1 day',
    18
  ),
  (
    'suggestion',
    'Médina Karang',
    'Aménagement d''un espace ombragé devant le Poste de Santé',
    'Il serait très utile d''installer des bancs et un abri pour les mamans et personnes âgées qui attendent le matin devant le poste de santé.',
    false,
    'Aïssatou Diallo',
    'resolved',
    'Proposition retenue ! Les travaux d''installation de l''auvent et de 6 bancs publics ont été intégrés et achevés ce mois-ci.',
    timezone('utc'::text, now()) - interval '3 days',
    34
  ),
  (
    'felicitation',
    'Darou Salam',
    'Salubrité et curage des caniveaux avant l''hivernage',
    'Félicitations aux équipes de nettoyage et aux jeunes volontaires pour le curage rapide des caniveaux dans le quartier.',
    true,
    'Anonyme',
    'resolved',
    'La Mairie remercie l''ensemble des comités de quartier et des associations de jeunesse pour leur engagement citoyen.',
    timezone('utc'::text, now()) - interval '5 days',
    27
  )
ON CONFLICT DO NOTHING;

INSERT INTO public.municipal_projects (title, sector, quartier, budget_fcfa, progress_percent, status, description, fiscal_year)
VALUES
  (
    'Extension du réseau d''éclairage public solaire (Phase 2)',
    'Énergie & Sécurité',
    'Escale, Douane, Médina',
    45000000,
    75,
    'en_cours',
    'Installation de 120 lampadaires solaires LED le long des axes commerciaux et des zones résidentielles.',
    2026
  ),
  (
    'Réhabilitation du Poste de Santé de Karang Poste',
    'Santé',
    'Médina Karang',
    32000000,
    100,
    'acheve',
    'Rénovation de la maternité, équipement en chaîne de froid solaire et aménagement de la salle d''attente.',
    2026
  ),
  (
    'Modernisation de la Gare Routière Transfrontalière',
    'Infrastructures & Économie',
    'Carrefour Douane',
    85000000,
    40,
    'en_cours',
    'Pavage des quais d''embarquement, construction de blocs sanitaires et guichets d''accueil pour les voyageurs Sénégal-Gambie.',
    2026
  ),
  (
    'Construction de 4 salles de classe équipées',
    'Éducation',
    'Darou Salam',
    28000000,
    15,
    'planifie',
    'Augmentation de la capacité d''accueil de l''école élémentaire avec mobilier scolaire complet.',
    2026
  )
ON CONFLICT DO NOTHING;

-- Promotion du compte Super Admin (si déjà créé dans auth.users)
UPDATE public.profiles
SET role = 'admin_mairie', full_name = 'Super Admin Mairie'
WHERE email = 'deeloc2045@gmail.com';

-- ==============================================================================
-- 11. TABLE `site_settings` (CMS Portail Administration : Mot du Maire, etc.)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

DROP TRIGGER IF EXISTS set_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER set_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lecture publique des paramètres du site" ON public.site_settings;
CREATE POLICY "Lecture publique des paramètres du site"
  ON public.site_settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins gèrent les paramètres du site" ON public.site_settings;
CREATE POLICY "Admins gèrent les paramètres du site"
  ON public.site_settings FOR ALL
  USING (public.has_role(ARRAY['admin_mairie']));

INSERT INTO public.site_settings (key, value)
VALUES
  (
    'mayor_message',
    '{
      "badge": "Mot du Maire",
      "title": "Une commune moderne, transparente et proche de ses citoyens",
      "quote": "Chères citoyennes, chers citoyens de Karang Poste et de la diaspora, notre commune occupe une place singulière en tant que porte d''entrée méridionale du Sénégal et poumon économique de l''arrondissement de Toubacouta. Avec ce portail numérique, nous rapprochons l''administration de chaque foyer, simplifions l''accès à l''état civil et ouvrons un dialogue permanent grâce à l''espace citoyen Dioytou.",
      "author": "Le Maire et le Conseil Municipal",
      "subtitle": "Commune de Karang Poste • Toubacouta"
    }'::jsonb
  ),
  (
    'key_figures',
    '[
      {"value": "15 000+", "label": "Habitants & résidents"},
      {"value": "RN5", "label": "Corridor Sénégal–Gambie"},
      {"value": "10+", "label": "Quartiers & villages rattachés"},
      {"value": "24–48h", "label": "Délai moyen d''état civil"}
    ]'::jsonb
  ),
  (
    'contact_info',
    '{
      "phone": "+221 33 948 00 00",
      "whatsapp": "+221 77 000 00 00",
      "email": "contact@karangposte.sn",
      "address": "Route Nationale 5 (RN5), Face à la Douane, Karang Poste, Fatick",
      "hours": "Lundi – Vendredi : 08h00 – 13h30 & 14h30 – 17h00"
    }'::jsonb
  ),
  (
    'municipal_council',
    '[
      {"role": "Maire de la Commune", "name": "M. le Maire de Karang Poste", "commission": "Exécutif Municipal & Représentation"},
      {"role": "1er Adjoint au Maire", "name": "Chargé des Finances & Coopération Transfrontalière", "commission": "Commission Finances, Budget & Planification"},
      {"role": "2ème Adjoint au Maire", "name": "Chargé de l''État Civil & Affaires Sociales", "commission": "Commission État Civil, Santé & Action Sociale"},
      {"role": "3ème Adjoint au Maire", "name": "Chargé de l''Urbanisme, Environnement & Salubrité", "commission": "Commission Aménagement, Voirie & Environnement"},
      {"role": "Secrétaire Général", "name": "Administration Générale & Coordination des Services", "commission": "Direction Administrative"}
    ]'::jsonb
  )
ON CONFLICT (key) DO NOTHING;
