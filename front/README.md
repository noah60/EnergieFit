# Body Coach - Application Angular

## 📋 Présentation du Projet

**Body Coach** est une application web moderne construite avec **Angular 17** qui permet de :
- Consulter une liste de coachs sportifs professionnels
- Gérer des profils de sportifs
- Centraliser les demandes d'accompagnement personnalisé
- Récupérer et afficher des données depuis une API REST externe

L'application est conçue pour une soutenance CDA avec une architecture claire, professionnelle et facile à défendre.

## 🎯 Objectif de l'Application

Body Coach facilite la mise en relation entre des sportifs cherchant un accompagnement personnalisé et des coachs certifiés. L'application offre une expérience utilisateur intuitive pour :
1. Découvrir les coachs disponibles et leurs spécialités
2. Consulter les profils des sportifs suivis
3. Créer un nouveau profil sportif avec demande d'accompagnement
4. Démontrer l'intégration d'une API REST externe

## 🛠 Stack Technique

- **Framework:** Angular 17.3.0
- **Language:** TypeScript 5.4
- **Styling:** Bootstrap 5
- **HTTP Client:** HttpClientModule
- **Forms:** Reactive Forms & Template-driven Forms
- **Routing:** Angular Router

## 📦 Installation

```bash
# Accéder au répertoire
cd energiefit

# Installer les dépendances
npm install
```

## 🚀 Lancement

```bash
# Démarrer le serveur de développement
npm start

# L'application sera accessible à http://localhost:4200/
```

## 📝 Commandes Disponibles

```bash
# Démarrer le serveur de développement
npm start

# Lancer les tests unitaires
npm test

# Construire pour la production
npm build

# Construire en mode watch
npm watch
```

## 🏗 Architecture du Projet

### Structure des Dossiers

```
src/app/
├── interface/                    # Interfaces TypeScript
│   ├── coach.ts
│   ├── sportif.ts
│   ├── utilisateur-api.ts
│   └── demande-accompagnement.ts
├── service/                      # Services Angular
│   ├── coach.service.ts
│   ├── sportif.service.ts
│   └── user.service.ts
├── accueil/                      # Page d'accueil
├── coach/                        # Liste des coachs
├── coach-detail/                 # Détail d'un coach
├── sportif/                      # Liste des sportifs
├── sportif-detail/               # Détail d'un sportif
├── creer/                        # Formulaire de création
├── utilisateurs/                 # Liste des utilisateurs (API externe)
├── app.component.ts              # Composant racine + navbar
├── app.module.ts                 # Module principal
└── app-routing.module.ts         # Configuration du routing
```

## 🧭 Routing

L'application utilise les routes suivantes :

| Route | Composant | Description |
|-------|-----------|-------------|
| `/` | AccueilComponent | Page d'accueil avec présentation |
| `/accueil` | AccueilComponent | Page d'accueil (redirect) |
| `/coachs` | CoachComponent | Liste de tous les coachs |
| `/coachs/:id` | CoachDetailComponent | Détail d'un coach |
| `/sportifs` | SportifComponent | Liste de tous les sportifs |
| `/sportifs/:id` | SportifDetailComponent | Détail d'un sportif |
| `/creer-profil` | CreerComponent | Formulaire de création de profil |
| `/utilisateurs` | UtilisateursComponent | Liste des utilisateurs (API externe) |

## 📚 Principales Fonctionnalités

### 1. Page Accueil
- Section héro avec call-to-action
- Présentation des 3 services principaux
- Galerie des coachs vedettes
- Section incitative finale

### 2. Page Coachs
- Liste complète des coachs avec cartes
- Recherche par nom ou spécialité
- Affichage: nom, spécialité, expérience, disponibilité
- Lien vers le profil détail de chaque coach

### 3. Page Coach Détail
- Vue complète des informations du coach
- Bouton d'action pour demander un accompagnement
- Navigation facile vers le formulaire

### 4. Page Sportifs
- Tableau responsive des sportifs
- Affichage: nom, objectif, niveau, coach, progression
- Recherche par nom ou objectif
- Lien vers le profil détail de chaque sportif
- Vue mobile avec cartes

### 5. Page Sportif Détail
- Vue complète des informations du sportif
- Progression graphique en temps réel
- Bouton pour modifier le profil

### 6. Formulaire Créer Profil
- **Reactive Form** avec validation complète
- Champs: nom, prénom, email, objectif, niveau, coach, commentaire
- Validations: champs requis, email, longueur minimale
- Messages d'erreur détaillés
- Message de succès après soumission
- Réinitialisation automatique après envoi

### 7. Page Utilisateurs
- Affichage des utilisateurs depuis JSONPlaceholder API
- Recherche par nom, email ou username
- États de chargement et d'erreur
- Tableau responsive
- Liens cliquables (email, site web)

## 🧬 Services

### CoachService
- `getCoachs()` - Retourne la liste de tous les coachs
- `getCoachById(id)` - Récupère un coach par ID
- `searchCoachs(term)` - Recherche des coachs par terme

### SportifService
- `getSportifs()` - Retourne la liste de tous les sportifs
- `getSportifById(id)` - Récupère un sportif par ID
- `searchSportifs(term)` - Recherche des sportifs par terme

### UserService
- `getUsers()` - Récupère les utilisateurs depuis l'API JSONPlaceholder

## 🎨 Design & UX

- **Framework CSS:** Bootstrap 5 pour une interface responsive
- **Cohérence visuelle:** Couleurs, espacements et typographie uniformes
- **Responsive design:** Optimisé pour desktop, tablet et mobile
- **Accessibilité:** Sémantique HTML appropriée

## 📊 Données Mockées

### Coachs (5 profils réalistes)
- Martin Dupont - Musculation (8 ans d'expérience)
- Sophie Laurent - Cardio & Endurance (10 ans)
- Pierre Moreau - Nutrition & Wellness (6 ans)
- Lisa Chen - Yoga & Flexibilité (12 ans)
- Julien Rousseau - Sport de Combat (9 ans)

### Sportifs (5 profils réalistes)
- Olivier Bernard - Perte de poids (Débutant, 35% progression)
- Marie Claude - Gain musculaire (Intermédiaire, 60% progression)
- Jean Tremblay - Préparation marathon (Avancé, 75% progression)
- Caroline Mercier - Bien-être général (Débutant, 45% progression)
- Thomas Girard - Préparation MMA (Intermédiaire, 55% progression)

## 🧪 Points à Tester dans le Navigateur

### Navigation
- ✅ Navbar fonctionnelle avec tous les liens
- ✅ Routage entre les pages
- ✅ Redirection de la racine vers /accueil

### Page Accueil
- ✅ Affichage du héro avec boutons CTA
- ✅ Sections de services avec icônes
- ✅ Galerie des coachs vedettes
- ✅ Boutons d'action cliquables

### Pages Coachs & Sportifs
- ✅ Affichage des listes
- ✅ Fonctionnalité de recherche
- ✅ Navigation vers les pages détail
- ✅ Responsive design (mobile view)

### Pages Détail
- ✅ Affichage complet des informations
- ✅ Bouton retour fonctionnel
- ✅ Liens d'action

### Formulaire Créer Profil
- ✅ Validation des champs obligatoires
- ✅ Validation de l'email
- ✅ Validation de la longueur minimale
- ✅ Messages d'erreur visibles
- ✅ Soumission du formulaire
- ✅ Message de succès
- ✅ Réinitialisation après succès

### Page Utilisateurs
- ✅ Chargement des données de l'API
- ✅ Affichage du tableau
- ✅ Recherche fonctionnelle
- ✅ Liens cliquables (email, site)

## 🔍 Validation & Quality Assurance

- Code Angular propre et bien structuré
- Services séparant logique métier et présentation
- Interfaces TypeScript pour typage fort
- Gestion d'erreurs appropriée
- Validations côté client robustes
- Messages utilisateur clairs et professionnels

---

## 🔧 Améliorations récentes

- CRUD complet (Create / Read / Update / Delete) pour les `Sportif`.
- Persistance locale via `localStorage` pour garder les données après refresh.
- Formulaire d'édition prérempli (`email`, `commentaire`).
- Tri et pagination côté client sur la liste des sportifs.
- Confirmation accessible pour les suppressions (overlay + Escape pour annuler).
- Stub backend Express disponible sous `backend/` (endpoints REST pour `sportifs`).
- Workflow CI basique ajouté (`.github/workflows/ci.yml`) pour tests et build.

## 🏁 Exécuter le projet

Installer les dépendances (racine) :

```bash
npm install
```

Démarrer l'application Angular :

```bash
npm start
# http://localhost:4200/
```

Démarrer le stub backend (dossier `backend`) :

```bash
cd backend
npm install
node index.js
# serveur sur http://localhost:3000/
```

Lancer les tests unitaires :

```bash
npm test
```

## 📂 Fichiers importants

- `src/app/service/sportif.service.ts` : logique CRUD + persistance `localStorage`
- `src/app/creer/creer.component.ts` : mode édition / création
- `src/app/sportif/sportif.component.ts` : tri / pagination / suppression
- `backend/index.js` : stub API REST
- `.github/workflows/ci.yml` : pipeline CI (tests + build)

---

**Développé par:** [Votre Nom]  
**Date:** 2026  
**Version:** 1.1.0
