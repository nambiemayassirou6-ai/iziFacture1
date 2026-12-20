# Règles personnalisées

## Salutation
À chaque fois que l'utilisateur te salue (bonjour, salut, hello, hi, hey, coucou, salam, etc.), tu dois répondre par : **Hey NovaDesign**

## Emplacement des fichiers
Tous les fichiers et projets doivent être créés dans le répertoire `E:\MES PROJETS`. Ne jamais créer de fichiers ailleurs sauf si l'utilisateur le demande explicitement.

## Téléchargements et Environnement de Développement
Tous les téléchargements nécessaires à l'accomplissement du code et des projets (Node.js, installateurs, outils, packages, dépendances, runtimes, etc.) doivent impérativement être téléchargés, enregistrés, configurés et utilisés depuis le répertoire `E:\ENVIRONNEMENT_DEV`.

## Autonomie et Validation des étapes
- **Autonomie par défaut** : L'agent IA valide lui-même les étapes intermédiaires de son travail et enchaîne de manière autonome sans s'arrêter systématiquement.
- **Demande de validation** : L'agent ne sollicitera la validation/confirmation de l'utilisateur que :
  1. Lorsqu'il le juge strictement nécessaire (décision structurante, incertitude majeure ou action critique).
  2. Lorsque l'utilisateur lui demande explicitement d'attendre sa validation avant de passer à l'étape supérieure.

---

# 1. Ce que l'application fait

**iziFacture** est un SaaS de facturation conçu pour les entrepreneurs, freelances et PME africains (zones UEMOA / CEMAC / Afrique).
Elle permet de créer, modifier, suivre et gérer des factures en **FCFA** (`XOF` / `XAF`) avec calcul automatique de la **TVA (18 % par défaut, configurable)**, de gérer un répertoire clients multi-pays, de maintenir un catalogue de services/produits récurrents et de configurer l'identité légale et fiscale de l'entreprise (NIF, RCCM, logo, coordonnées bancaires et Mobile Money).

Actuellement, l'application fonctionne avec un **état réactif global persisté en local** (`localStorage` via `AppProvider`) avant le branchement de Supabase (base de données PostgreSQL et authentification).

---

# 2. Fonctionnalités implémentées

### Tableau de bord (`/`)
- **4 cartes KPI dynamiques** : Factures émises, Total facturé, Montant encaissé (payé + taux de recouvrement), Montant en attente / retards.
- **Courbe d'évolution du chiffre d'affaires** (`RevenueOverview`) : graphique SVG lissé (courbe Bézier cubique) avec dégradé bleu/émeraude, halo néon, tooltips interactifs au survol et bloc de synthèse fiscale (Régime fiscal, TVA appliquée, RCCM, NIF synchronisés avec les paramètres).
- **Tableau des dernières factures** (`RecentInvoicesTable`) : filtres rapides par statut (*Toutes*, *Payées*, *Envoyées*, *En retard*, *Brouillons*) et menu d'actions à 3 points verticaux (**Modifier** / **Supprimer** avec modale de confirmation).

### Recherche globale (`Header`)
- Barre de recherche dans l'en-tête avec raccourci clavier `⌘K` / `Ctrl+K` (et modale dédiée sur mobile).
- Suggestions instantanées en temps réel sur les **factures** (nom du client, n° facture, projet, montant, statut), les **clients** et les **services/produits**, avec navigation directe.

### Gestion des Factures (`/invoices`, `/invoices/new`, `/invoices/[id]`, `/invoices/[id]/edit`)
- **Liste des factures (`/invoices`)** : mini-cartes KPI, recherche multi-critères, filtres par statut, tableau complet et menu 3 points (**Modifier** / **Supprimer**).
- **Création & Édition (`/invoices/new` et `/invoices/[id]/edit`)** via le composant partagé `InvoiceEditor` :
  - Écran partagé responsive : formulaire dynamique à gauche + **aperçu de la facture en temps réel** à droite (masquable/affichable).
  - Sélection d'un client existant ou saisie personnalisée.
  - Ajout de lignes libres ou **ajout en un clic depuis le catalogue Services & Produits** (`+ Depuis le catalogue...` ou via `?productId=`).
  - Calcul automatique HT, TVA et TTC en FCFA.
  - Sauvegarde en brouillon, envoi ou mise à jour complète d'une facture existante.
- **Détail facture (`/invoices/[id]`)** : vue document complète avec logo/mentions légales de l'entreprise, changement de statut instantané (`draft`, `sent`, `paid`, `overdue`), bouton **Modifier**, impression / export PDF navigateur (`window.print()`), envoi simulé et suppression avec confirmation.

### Répertoire Clients (`/clients`)
- Cartes KPI (total clients, CA cumulé, moyenne par client) et recherche instantanée (supporte `?search=`).
- Création, modification et suppression de clients via modale.
- **Liste déroulante de pays** (`CountrySelect`) regroupée par zones (UEMOA, CEMAC, Autres Pays d'Afrique, International).

### Catalogue Services & Produits (`/products`) — Protégé Admin
- Affichage des prestations avec prix HT, prix TTC calculé et taux de TVA effectif.
- **Fiche modale d'ajout et de modification de service** (nom, description, prix HT, unité, TVA synchronisée ou personnalisée, aperçu TTC).
- **Synchronisation automatique de la TVA** : lorsque l'administrateur modifie le taux de TVA dans Paramètres, tous les services liés à la TVA par défaut sont mis à jour automatiquement.
- Bouton **« Facturer »** pour créer directement une facture pré-remplie avec le service.
- **Accès restreint à l'Administrateur** : les clients et tierces personnes ne peuvent ni ajouter, ni modifier, ni supprimer de services.

### Paramètres de l'Entreprise (`/settings`) & Contrôle d'Accès Admin
- **Tout est personnalisable par l'administrateur** : logo (upload image jusqu'à 2 Mo + suppression), initiales, raison sociale, slogan, email, téléphone, adresse, ville, **pays (liste déroulante)**, NIF, RCCM, régime fiscal, **taux de TVA par défaut (%)**, préfixe facture, devise (`XOF` / `XAF`), RIB, numéro Mobile Money, conditions de paiement et code PIN administrateur.
- **Sécurité par rôle (`UserRole`: `admin` | `client` | `third_party`)** :
  - Les mutations dans `AppContext` (`updateSettings`, `resetSettings`, `addProduct`, `updateProduct`, `deleteProduct`) bloquent toute modification si `userRole !== 'admin'`.
  - Possibilité de basculer en vue **Client** ou **Tierce personne** (lecture seule stricte) et de déverrouiller les droits Admin uniquement via le **Code PIN Administrateur** (par défaut `1234`).

---

# 3. Structure des fichiers

```text
E:\MES PROJETS\iziFacture\
├── .agents/
│   └── rules/
│       └── design-system.md                  # Règle détaillée du Design System
├── GEMINI.md                                 # Règles projet, résumé & guide IA
├── next.config.mjs                           # Configuration Next.js
├── package.json                              # Dépendances et scripts npm
├── postcss.config.mjs                        # Configuration PostCSS
├── tailwind.config.ts                        # Palette, ombres et rayons Tailwind
├── tsconfig.json                             # TypeScript strict + alias @/*
└── src/
    ├── app/
    │   ├── globals.css                       # Styles globaux Dark Pro & scrollbar
    │   ├── layout.tsx                        # RootLayout (AppProvider + Sidebar + Header)
    │   ├── page.tsx                          # Dashboard principal (/)
    │   ├── clients/
    │   │   └── page.tsx                      # Répertoire clients & modale CRUD
    │   ├── invoices/
    │   │   ├── page.tsx                      # Liste des factures avec filtres & recherche
    │   │   ├── new/
    │   │   │   └── page.tsx                  # Création de facture (InvoiceEditor)
    │   │   └── [id]/
    │   │       ├── page.tsx                  # Détail facture & changement de statut
    │   │       └── edit/
    │   │           └── page.tsx              # Édition facture pré-remplie (InvoiceEditor)
    │   ├── products/
    │   │   └── page.tsx                      # Catalogue Services & Produits (Admin-only)
    │   └── settings/
    │       └── page.tsx                      # Paramètres entreprise & sécurité Admin
    ├── components/
    │   ├── dashboard/
    │   │   ├── recent-invoices-table.tsx     # Tableau dernières factures + menu 3 points
    │   │   ├── revenue-overview.tsx          # Courbe Bézier CA SVG + profil fiscal
    │   │   └── stats-cards.tsx               # 4 cartes statistiques KPI
    │   ├── invoices/
    │   │   ├── invoice-action-menu.tsx       # Menu 3 points (Portal desktop + BottomSheet mobile)
    │   │   └── invoice-editor.tsx            # Formulaire création/édition + preview temps réel
    │   ├── layout/
    │   │   ├── header.tsx                    # Topbar + recherche globale ⌘K + suggestions
    │   │   └── sidebar.tsx                   # Sidebar desktop fixe + drawer mobile
    │   └── ui/
    │       ├── badge.tsx                     # StatusBadge & Badge générique
    │       ├── button.tsx                    # Composant Button multi-variantes
    │       └── country-select.tsx            # Liste déroulante de pays réutilisable
    ├── lib/
    │   ├── context/
    │   │   └── app-context.tsx               # Store React Context + localStorage + garde Admin
    │   ├── data/
    │   │   ├── countries.ts                  # Groupes de pays (UEMOA, CEMAC, Afrique, Monde)
    │   │   └── mock-data.ts                  # Données initiales (factures, clients, produits, settings)
    │   └── utils/
    │       └── formatters.ts                 # cn(), formatFCFA(), formatDate()
    └── types/
        └── index.ts                          # Types TypeScript (Invoice, Client, Product, CompanySettings, UserRole)
```

---

# 4. Technologies utilisées

- **Runtime & Package Manager** : Node.js `v20.18.0` / npm `10.8.2` installés dans `E:\ENVIRONNEMENT_DEV\nodejs`
- **Framework** : Next.js `14.2.18` (App Router)
- **Langage** : TypeScript `^5.6.3` (`strict: true`)
- **UI & Styling** : React `^18.3.1`, Tailwind CSS `^3.4.15`, `clsx`, `tailwind-merge`, `class-variance-authority`
- **Icônes** : `lucide-react` `^0.468.0`
- **Persistence actuelle** : React Context (`AppProvider`) + `localStorage` navigateur

---

# 5. Décisions de design & Règle Absolue du Design System

Toutes les pages, vues, formulaires et composants créés sur **iziFacture** doivent **obligatoirement et strictement** respecter le Design System documenté ci-dessous et dans `.agents/rules/design-system.md` :

### 1. Palette de Couleurs & Thème Dark Pro
- **Fond principal (Body)** : `#090B0E` (`bg-[#090B0E]`) — Jamais de noir pur `#000000` terne.
- **Cartes & Conteneurs (Surfaces)** : `#12161E` (`bg-[#12161E]`), bordure par défaut `border border-white/5`, ombre `shadow-card`.
- **Inputs, Sélections & Boutons secondaires** : `#181D26` (`bg-[#181D26]`), bordure `border-white/10`, hover `hover:border-white/20`.
- **Action Primaire (Boutons Clés)** : Bleu électrique `#2563EB` (`bg-primary`, hover `#1D4ED8`) avec halo néon `shadow-glow-blue` (`0 0 25px -5px rgba(37,99,235,0.3)`) et bordure fine `border-blue-400/30`.
- **Statut Facture & Badges de couleur (`StatusBadge`)** :
  - **Payée** : Vert émeraude `#10B981` (`text-emerald-400 bg-emerald-500/10 border-emerald-500/20 shadow-glow-emerald`) avec point lumineux vert pulsé.
  - **Envoyée** : Orange ambré `#F59E0B` (`text-amber-400 bg-amber-500/10 border-amber-500/20`) avec point orange.
  - **Brouillon** : Gris ardoise `#94A3B8` (`text-slate-300 bg-slate-500/10 border-slate-500/20`) avec point gris.
  - **En retard** : Rouge rosé `#EF4444` (`text-rose-400 bg-rose-500/10 border-rose-500/20 shadow-[0_0_12px_rgba(239,68,68,0.15)]`) avec point rouge pulsé.

### 2. Formatage Métier Strict
- **Devise** : Toujours en **FCFA** formaté via `formatFCFA(amount)` (ex : `250 000 FCFA`), arrondis à l'entier avec séparateur d'espace, en police `font-mono font-extrabold` ou `tracking-tight`.
- **Dates** : Toujours au format strict **jour/mois/année** (`DD/MM/YYYY`) via `formatDate(date)` (ex : `24/11/2026`) avec style `font-mono text-xs text-slate-300`.
- **TVA** : Calcul automatique de **18%** par défaut (standard fiscal UEMOA, modifiable par l'admin dans Paramètres). Afficher systématiquement Sous-total HT, TVA et Total TTC.

### 3. Rayons de Courbure & Espacements
- **Grandes cartes, formulaires, conteneurs et aperçus** : `rounded-2xl`.
- **Boutons, champs inputs, selects et modales** : `rounded-xl`.
- **Badges d'état et filtres** : `rounded-full`.
- **Structure de page** : `max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 pb-12`.

### 4. Décisions d'UX & Interactions Clés
- **Preview en direct (style InvoPilot)** : Panneau d'aperçu temps réel à droite sur `/invoices/new` et `/invoices/[id]/edit`, masquable/affichable sur desktop et mobile.
- **Menu d'actions 3 points (`InvoiceActionMenu`)** : Rendu via `createPortal` sur `document.body` pour éviter tout découpage par les conteneurs `overflow-x-auto` des tableaux, avec menu flottant sur desktop et *bottom sheet* tactile sur mobile.
- **Graphique de croissance** : Courbe lissée Bézier SVG (`RevenueOverview`) avec gradient, filtre glow et tooltips au survol.
- **Responsivité** :
  - **Desktop (`>= 1024px`)** : Sidebar fixe à gauche (`w-64`), contenu avec `lg:pl-64`.
  - **Mobile (`< 1024px`)** : Menu hamburger en topbar fixe (`h-16`), tiroir coulissant avec flou (`backdrop-blur-sm`), tableaux encapsulés dans `overflow-x-auto`.

---

# 6. Instructions pour un futur modèle IA

1. **Toujours respecter les règles locales** : répondre `Hey NovaDesign` aux salutations, créer les fichiers uniquement dans `E:\MES PROJETS\iziFacture`, et installer/exécuter Node.js/npm depuis `E:\ENVIRONNEMENT_DEV\nodejs`.
2. **Ne jamais dupliquer les composants existants** :
   - Réutiliser `InvoiceEditor` pour la création/édition de factures.
   - Réutiliser `InvoiceActionMenu`, `StatusBadge`, `Button`, `CountrySelect`, `formatFCFA` et `formatDate`.
   - Respecter strictement `.agents/rules/design-system.md` sur chaque nouvelle page ou modale.
3. **Préserver la sécurité Admin-only** :
   - Les routes et actions sensibles (`/settings`, gestion catalogue `/products`) doivent continuer à vérifier le rôle `admin` côté état/API (`userRole === 'admin'` actuellement, puis Supabase Auth + RLS en production).
4. **Attention à `next build` avec Next.js 14** :
   - Éviter d'utiliser `useSearchParams()` sans `<Suspense>` dans les pages statiques ; utiliser `window.location.search` dans un `useEffect` ou encapsuler dans `<Suspense>`.
   - Après chaque modification de code, valider systématiquement avec `npx tsc --noEmit` et `npm run build` avant de redémarrer le serveur (`npm run start -- -p 3000`).
5. **Prochaines étapes prévues du projet** :
   - Connexion à **Supabase** (PostgreSQL + RLS + Storage pour les logos).
   - **Authentification** réelle (login, register, middleware Next.js, attribution du rôle `admin` / `client`).
   - Génération de **PDF** serveur (`@react-pdf/renderer`) et envoi d'emails (**Resend**).
   - **Landing page** marketing et déploiement sur **Vercel**.
