# EnergieFit — Application Angular TypeScript

Projet full-stack personnel présentant une plateforme d'accompagnement sportif.

## Démonstration

- Frontend Angular 17 / TypeScript
- API REST Node.js / Express
- Authentification JWT
- Autorisations par rôle : coach / sportif
- SQLite pour la persistance
- Docker pour un lancement reproductible

## Stack

**Frontend** : Angular 17, TypeScript 5.4, RxJS, Reactive Forms, Angular Router, Bootstrap.

**Backend** : Node.js, Express, JWT, SQLite, Web API REST.

**Qualité et déploiement** : tests Karma/Jasmine, environnements Angular, proxy Nginx, Docker Compose.

## Fonctionnalités

- Connexion sécurisée avec jeton JWT
- Navigation protégée par guards Angular
- Gestion des rôles coach/sportif
- Liste, recherche, création, modification et suppression de sportifs
- Demandes d'accompagnement et suivi des statuts
- Messagerie entre utilisateurs
- Suivi des progressions
- Import d'avatars locaux ou distants
- Interface responsive

## Lancement avec Docker

```powershell
cd EnergieFit
docker compose up --build
```

Application : http://localhost:4200

## Lancement en développement

Terminal 1 — backend :

```powershell
cd backend
npm install
npm start
```

Terminal 2 — frontend :

```powershell
cd front
npm install
npm start
```

Frontend : http://localhost:4200

## Comptes de démonstration

| Rôle | Identifiant | Mot de passe |
|---|---|---|
| Sportif | sportif | sportif123 |
| Coach | coach | coach123 |

## Test technique Angular

```powershell
cd front
npm test
npm run build
```

## Axes techniques défendus en entretien

- Architecture Angular modulaire : composants, services, interfaces, guards et interceptors
- Gestion des flux HTTP asynchrones avec RxJS
- Validation des formulaires côté frontend
- Autorisation fonctionnelle côté serveur via JWT et rôles
- Séparation frontend/backend et configuration par environnement
- Conteneurisation Docker et reverse proxy Nginx
