# localizationEditor

Gestion des JSON de localisation (i18n)

## Installation

Téléchargement des `node_modules` :

```bash
npm install
```

Compilation :

```bash
npm run build
```

Tests unitaires :

```bash
npm run test:run
```

Lint (vérification du style) :

```bash
npm run eslint:fix
```

Exécution (DEV) :

```bash
npm run dev
```

Création de la distribution (package portable) :

```bash
npm run dist
```

## CI/CD & Workflows

Le projet utilise GitHub Actions pour automatiser la qualité du code et les releases.

### 1. Analyse globale (reusable-analysis.yml)

Déclenché sur chaque Pull Request vers `main` ou `dev`.
- **Analyse de sécurité & qualité** : Utilise le workflow partagé `bedy90/shared-workflows`.

### 2. Validation PR vers PROD (check-version-pr.yml)

Déclenché sur les PR vers la branche `PROD`.
- **Validation de version** : Vérifie que le tag correspondant à la version dans `package.json` n'existe pas encore.
- **Analyse de sécurité & qualité** : (Délégation au workflow partagé).

### 2. Processus de Release (Branche PROD)

La création de la release est **manuelle** pour garder le contrôle total :

1. Fusionnez votre code sur la branche `PROD`.
2. Allez dans l'onglet **Actions > 🚀 Release PROD**.
3. Cliquez sur **Run workflow** et confirmez en tapant `OUI`.

Le workflow génère automatiquement :

- Le Tag Git correspondant à la version de `package.json`.
- La GitHub Release avec l'installateur Windows et la version portable.
Il utilise le workflow partagé bedy90/shared-workflows/.github/workflows/pr-analysis.yml@dev

# Git

## 1. Comment nettoyer les branches prunes

```bash
git fetch -p --prune
```

## 2. Liste branche "gone"

```bash
git branch -vv
```

### 3. Mettre à jour les règles

Pour récupérer les dernières versions des règles :

```bash
git submodule update --remote --merge
```
