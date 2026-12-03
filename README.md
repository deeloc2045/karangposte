# Portail Officiel & E-Administration — Mairie de Karang Poste

Application web institutionnelle et portail citoyen de la **Commune de Karang Poste** (Région de Fatick, Département de Foundiougne, Arrondissement de Toubacouta, Sénégal).

Conçue pour être **100% autoportée** sur un serveur VPS via **Coolify** et **Supabase self-hosted (Docker)**.

---

## Stack Technique

- **Frontend / Full-stack :** Next.js 15+ (App Router), TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend / Base de données :** Supabase Self-hosted (PostgreSQL, Row Level Security, Storage Buckets, Realtime Subscriptions, Supabase Auth)
- **Déploiement :** Docker multi-stage (`Dockerfile`) prêt pour Coolify

---

## Pages & Fonctionnalités

- `/` : Accueil (Hero stratégique, raccourcis rapides, numéros d'urgence, mot du Maire, chiffres clés, actualités)
- `/commune` : Présentation historique & économique, exécutif municipal, quartiers et villages rattachés
- `/etat-civil` : Catalogue des actes, formulaire dynamique connecté à Supabase, upload CNI sécurisé, génération du code de suivi (`KP-2026-XXXX`) et suivi en temps réel (`#suivi`)
- `/dioytou` : Espace citoyen participatif (suggestions, signalements, doléances, félicitations, anonymat, photo, compteur de soutien, réponses officielles)
- `/transparence` : Tableau de bord des projets municipaux et documents budgétaires
- `/contact` : Horaires, téléphone, WhatsApp et carte interactive OpenStreetMap
- `/admin` : Back-office sécurisé pour `agent_etat_civil`, `moderateur` et `admin_mairie`

---

## Déploiement sur Coolify + Supabase Self-Hosted

### 1. Base de données Supabase
1. Déployez le service **Supabase** dans Coolify.
2. Ouvrez le **SQL Editor** de votre instance Supabase Studio.
3. Exécutez l'intégralité du fichier [`supabase/schema.sql`](supabase/schema.sql).
4. Créez votre premier compte administrateur dans **Authentication > Users**, puis mettez à jour son rôle dans la table `profiles` :
   ```sql
   UPDATE public.profiles SET role = 'admin_mairie' WHERE email = 'maire@karangposte.sn';
   ```

### 2. Application Next.js sur Coolify
1. Créez une nouvelle ressource **Application** dans Coolify pointant vers ce dépôt Git (Build Pack : **Dockerfile**).
2. Configurez les variables d'environnement (voir `.env.example`) :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL`
3. Déployez : Coolify utilisera automatiquement le `Dockerfile` multi-stage et le healthcheck `/api/health`.
