# Dictionnaire de données — EnergieFit

Ce dictionnaire reflète les attributs du MCD fourni.

## Utilisateur

| Champ | Format | Longueur | Type | Règle de calcul | Règle de gestion | Document |
|---|---|---|---|---|---|---|
| id | numérique | entier | élémentaire | auto-incrément backend | unique, obligatoire | MCD |
| username | texte | 3–50 | élémentaire | — | obligatoire, unique | MCD |
| nom | texte | 1–100 | élémentaire | — | obligatoire | MCD |
| email | email | 5–254 | élémentaire | — | obligatoire, format valide | MCD |
| utilisateur_id | texte | 0–50 | élémentaire | — | identifiant externe / référence | MCD |
| password | texte | 8–100 | élémentaire | — | obligatoire, stocké sécurisé | MCD |
| role | texte | 1–50 | élémentaire | — | valeurs contrôlées (sportif/coach/admin) | MCD |
| created_at | date | ISO 8601 | élémentaire | généré backend | non modifiable | MCD |
| updated_at | date | ISO 8601 | élémentaire | mis à jour backend | non modifiable | MCD |

## Coach

| Champ | Format | Longueur | Type | Règle de calcul | Règle de gestion | Document |
|---|---|---|---|---|---|---|
| id | numérique | entier | élémentaire | auto-incrément backend | unique, obligatoire | MCD |
| specialite | texte | 0–100 | élémentaire | — | facultatif | MCD |
| experience_years | numérique | 0–99 | élémentaire | — | entier positif | MCD |
| disponibilites | texte | 0–200 | élémentaire | — | facultatif | MCD |
| avatar_url | URL | 0–2048 | élémentaire | — | optionnel | MCD |

## Sportif

| Champ | Format | Longueur | Type | Règle de calcul | Règle de gestion | Document |
|---|---|---|---|---|---|---|
| id | numérique | entier | élémentaire | auto-incrément backend | unique, obligatoire | MCD |
| objectif | texte | 1–200 | élémentaire | — | obligatoire | MCD |
| niveau | texte | 1–50 | élémentaire | — | contrôlé | MCD |
| coach_id | numérique | entier | élémentaire (FK) | — | référence à Coach.id | MCD |
| avatar_url | URL | 0–2048 | élémentaire | — | optionnel | MCD |
| commentaire | texte | 0–1000 | élémentaire | — | facultatif | MCD |

## Progression

| Champ | Format | Longueur | Type | Règle de calcul | Règle de gestion | Document |
|---|---|---|---|---|---|---|
| id | numérique | entier | élémentaire | auto-incrément backend | unique, obligatoire | MCD |
| sportif_id | numérique | entier | élémentaire (FK) | — | référence à Sportif.id | MCD |
| date | date | ISO 8601 | élémentaire | date de la progression | non modifiable | MCD |
| progression_pct | numérique | 0–100 | élémentaire | pourcentage | borne 0–100 | MCD |
| commentaire | texte | 0–1000 | élémentaire | — | facultatif | MCD |

## Demande_Accompagnement

| Champ | Format | Longueur | Type | Règle de calcul | Règle de gestion | Document |
|---|---|---|---|---|---|---|
| id | numérique | entier | élémentaire | auto-incrément backend | unique, obligatoire | MCD |
| sportif_id | numérique | entier | élémentaire (FK) | — | référence à Sportif.id | MCD |
| coach_id | numérique | entier | élémentaire (FK) | — | référence à Coach.id | MCD |
| message | texte | 1–1000 | élémentaire | — | obligatoire | MCD |
| statut | texte | 1–50 | élémentaire | — | valeurs contrôlées | MCD |
| created_at | date | ISO 8601 | élémentaire | créé backend | non modifiable | MCD |
| updated_at | date | ISO 8601 | élémentaire | mis à jour backend | non modifiable | MCD |
