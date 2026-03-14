# localizationEditor

Gestion des JSON de localisation (i18n)

## Workflow

Le workflow est déclenché par une pull request sur la branche main, dev ou prod.
Il est défini dans le fichier .github/workflows/reusable-analysis.yml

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
