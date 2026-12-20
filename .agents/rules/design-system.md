# Design System & Règles UI/UX de iziFacture

Cette règle est impérative pour l'ensemble des pages, composants et écrans de l'application **iziFacture** (Dashboard, Factures, Création de facture, Détail facture, Clients, Produits/Services, Paramètres, Auth).

---

## 1. Palette de Couleurs & Thème Dark Pro (Strict)

Toutes les interfaces doivent impérativement respecter la palette sombre haute fidélité du Dashboard :

| Rôle | Classe Tailwind / Valeur Hex | Utilisation Obligatoire |
| :--- | :--- | :--- |
| **Fond Global (Body)** | `#090B0E` (`bg-[#090B0E]`) | Arrière-plan principal de toutes les pages. Jamais de noir pur `#000000` terne. |
| **Surface Primaire (Cartes)** | `#12161E` (`bg-[#12161E]`) | Arrière-plan de toutes les cartes, tableaux, conteneurs et sections. |
| **Surface Secondaire (Inputs/Hover)** | `#181D26` (`bg-[#181D26]`) | Arrière-plan des champs de saisie, selects, lignes survolées, boutons secondaires. |
| **Surface Dérivée (Header/Nav)** | `#090B0E`/80 + `backdrop-blur-md` | Barres de navigation fixes, headers et éléments flottants. |
| **Bordures Subtiles** | `border-white/5` | Séparateurs, bordures par défaut des cartes et des cellules de tableaux. |
| **Bordures Interactives / Focus** | `border-white/10` et `hover:border-white/20` | Bordures des inputs, boutons secondaires et cartes au survol. |
| **Bleu Électrique (Action Primaire)** | `#2563EB` (`bg-primary`, `hover:bg-primary-hover`) | Boutons d'action principale ("Créer une facture", "Sauvegarder", "Envoyer"). Accompagné de `shadow-glow-blue` (`0 0 25px -5px rgba(37,99,235,0.3)`) et `border-blue-400/30`. |
| **Vert Émeraude (Payée / Succès)** | `#10B981` (`text-emerald-400`, `bg-emerald-500/10`) | Badges de facture payée, indicateurs de croissance positive, taux de recouvrement, halo `shadow-glow-emerald`. |
| **Orange Ambré (Envoyée / En attente)** | `#F59E0B` (`text-amber-400`, `bg-amber-500/10`) | Factures envoyées, avertissements, relances. |
| **Rouge Rosé (En retard / Erreur)** | `#EF4444` (`text-rose-400`, `bg-rose-500/10`) | Factures échues / en retard, actions destructives (suppression). |
| **Gris Ardoise (Brouillon / Neutre)** | `#94A3B8` (`text-slate-300`, `bg-slate-500/10`) | Factures au statut brouillon, métadonnées secondaires. |
| **Texte Principal** | `text-white` ou `text-slate-100` | Titres, montants, libellés forts. |
| **Texte Muted / Secondaire** | `text-slate-400` | Descriptions, sous-titres, libellés de champs. |

---

## 2. Typographie & Formatage Métier

- **Police** : `Inter`, sans-serif pour les textes généraux ; police monospace (`font-mono`) pour les données financières, codes et dates.
- **Titres de pages (H1)** : `text-2xl sm:text-3xl font-extrabold text-white tracking-tight`
- **Titres de sections (H2)** : `text-base font-bold text-white tracking-tight`
- **Titres de cartes (H3)** : `text-sm font-bold text-white tracking-tight`
- **Montants en Francs CFA (Obligatoire)** :
  - Toujours formater avec `formatFCFA(amount)` -> Ex : `1 450 000 FCFA` (arrondi à l'entier, espace de millier).
  - Utiliser la classe `font-extrabold text-white font-mono` ou `tracking-tight`.
- **Dates (Obligatoire)** :
  - Toujours formater au format strict **jour/mois/année** (`DD/MM/YYYY`) -> Ex : `24/11/2026`.
  - Toujours utiliser `formatDate(date)` avec la classe `font-mono text-xs text-slate-300`.
- **Taux de TVA** : Fixé par défaut à **18%** (norme UEMOA). Les récapitulatifs doivent systématiquement afficher la ventilation : Sous-total HT, TVA (18%), et Total TTC.

---

## 3. Formes, Rayons de Courbure & Espacements (Spacing & Radii)

- **Grandes Cartes, Tableaux et Conteneurs** : `rounded-2xl` (`border border-white/5 bg-[#12161E] shadow-card`).
- **Boutons, Inputs, Dropdowns et Selects** : `rounded-xl`.
- **Badges de statut et Pastilles d'état** : `rounded-full` (`px-2.5 py-1 text-xs font-medium border`).
- **Icônes d'illustration / Avatars** : `rounded-xl` ou `rounded-2xl`.
- **Espacement de page global** :
  - Wrapper de page : `max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 pb-12`
  - Gaps de grille : `gap-4 sm:gap-5`
  - Paddings internes des cartes : `p-5 sm:p-6`

---

## 4. Composants UI & Motifs Récurrents

### 4.1 Boutons (`Button`)
- **Primaire** : `bg-primary text-white hover:bg-primary-hover shadow-glow-blue border border-blue-400/30 rounded-xl px-4 py-2.5 font-semibold active:scale-[0.98] transition-all`
- **Secondaire** : `bg-[#181D26] text-slate-200 hover:bg-[#202734] border border-white/10 hover:border-white/20 rounded-xl px-4 py-2.5 font-medium active:scale-[0.98] transition-all`
- **Danger** : `bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 rounded-xl`

### 4.2 Badges de Statut Facture (`StatusBadge`)
Tous les statuts doivent impérativement utiliser le composant `<StatusBadge status={status} />` avec un point lumineux animé :
- **Payée** : `bg-emerald-500/10 text-emerald-400 border-emerald-500/20` + point vert pulsé (`animate-pulse`).
- **Envoyée** : `bg-amber-500/10 text-amber-400 border-amber-500/20` + point orange.
- **Brouillon** : `bg-slate-500/10 text-slate-300 border-slate-500/20` + point gris.
- **En retard** : `bg-rose-500/10 text-rose-400 border-rose-500/20` + point rouge pulsé.

### 4.3 Formulaires & Champs de Saisie
- Tous les `input`, `select`, `textarea` partagent le style :
  `w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all`
- Les labels sont toujours au-dessus : `text-xs font-medium text-slate-300 block mb-1.5`

### 4.4 Tableaux de Données
- Conteneur : `rounded-2xl bg-[#12161E] border border-white/5 shadow-card overflow-hidden`
- En-tête (`thead tr`) : `border-b border-white/5 bg-[#0F131A] text-slate-400 text-xs uppercase tracking-wider font-semibold py-3.5 px-5`
- Lignes (`tbody tr`) : `hover:bg-[#161B24]/60 transition-colors group border-b border-white/5 last:border-b-0`
- Pagination / Pied de tableau : `p-4 border-t border-white/5 bg-[#0F131A] flex items-center justify-between text-xs text-slate-400`

### 4.5 Visualisations & Graphiques (Courbes de Croissance)
- Graphiques d'évolution sous forme d'**Area Curve Chart SVG** :
  - Tracé lisse (`cubic-bezier`).
  - Dégradé de contour de bleu électrique (`#3B82F6`) à vert émeraude (`#10B981`) avec filtre `filter="url(#glow)"`.
  - Dégradé de remplissage translucide sous la courbe (opacité de 35% à 0%).
  - Lignes de niveau horizontales subtiles en pointillé `stroke-white/5`.
  - Points de données interactifs avec bulle de survol (tooltip dark) affichant le montant FCFA et le % de variation.

### 4.6 Preview Live de Facture (Modèle InvoPilot)
- Disposition en écran partagé sur desktop (panneau formulaire à gauche, panneau aperçu live à droite).
- Carte de prévisualisation : fond vitré sombre avec en-tête dégradé (bleu nuit à indigo), affichage instantané des coordonnées de l'émetteur et du client, table des articles, récapitulatif HT, TVA 18% et TTC en FCFA.

---

## 5. Animations & Micro-interactions

- **Survol de carte** : Transition douce `transition-all duration-300 hover:border-white/10`.
- **Halos lumineux ambiants** : Cercles radiaux floutés en arrière-plan `bg-gradient-to-br from-blue-500/10 via-emerald-500/5 to-transparent blur-3xl pointer-events-none`.
- **Clavier & Focus** : Raccourcis affichés avec style touche kbd : `text-[10px] font-mono bg-white/5 text-slate-400 px-1.5 py-0.5 rounded border border-white/10`.

---

## 6. Responsivité & Navigation (Mobile-First / Desktop-Optimized)

- **Desktop (>= 1024px / lg)** : Sidebar fixe à gauche (`w-64`), contenu décalé avec `lg:pl-64`, header supérieur fixe avec recherche globale.
- **Mobile (< 1024px)** : Topbar fixe de 16 (`h-16`) avec logo et bouton menu hamburger ouvrant un tiroir (`aside`) avec arrière-plan sombre flouté (`backdrop-blur-sm bg-black/70`).
- **Tableaux sur mobile** : Toujours encapsulés dans un conteneur `overflow-x-auto` avec défilement fluide.
