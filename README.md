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

Exécution (DEV) :

```bash
npm run dev
```

Création de la distribution :

```bash
npm run dist
```

## CI/CD & Releases

Le projet utilise GitHub Actions pour automatiser les tests et les releases.

### 1. Validation des Pull Requests (PR)

Chaque Pull Request vers la branche `dev` ou `PROD` déclenche des analyses automatisées :

- **Sécurité & Qualité** : Analyse centralisée via `bedy90/shared-workflows`.
- **Tests Unitaires** : Exécution de `vitest`.
- **Validation de Version** (vers `PROD` uniquement) : Vérifie que la version dans `package.json` est nouvelle.

### 2. Processus de Release (Branche PROD)

La création de la release est **manuelle** pour garder le contrôle total :

1. Fusionnez votre code sur la branche `PROD`.
2. Allez dans l'onglet **Actions > 🚀 Release PROD**.
3. Cliquez sur **Run workflow** et confirmez en tapant `OUI`.

Le workflow génère automatiquement :

- Le Tag Git correspondant à la version de `package.json`.
- La GitHub Release avec l'installateur Windows et la version portable.
Il utilise le workflow partagé bedy90/shared-workflows/.github/workflows/pr-analysis.yml@dev

# GIt

## Sync

```bash
git fetch -p --prune
```

## Liste branche "gone"

```bash
git branch -vv
```
