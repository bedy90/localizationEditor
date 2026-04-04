# Stratégie de Branchement Git

Ce document définit la stratégie de gestion des branches pour assurer l'intégrité du code et la stabilité de la production.

## Flux de Travail (Workflows)

Le projet suit un modèle de développement basé sur trois niveaux de branches :

1. **Branches de Fonctionnalités (`feature/*`)** : Développement isolé de nouvelles fonctionnalités ou corrections. Fusionnées dans `dev` via une Pull Request après revue de code.
2. **Branche de Développement (`dev`)** : Branche d'intégration et de test. C'est ici que l'application est stabilisée avant une release.
3. **Branche de Production (`prod`)** : Contient uniquement le code stable et prêt à être déployé.

## Pourquoi Fusionner (Merge PR) de `dev` vers `prod` ? ✅

Nous privilégions la fusion complète par Pull Request (Merge PR) plutôt que le cherry-picking pour les raisons suivantes :

* **Intégrité Totale** : En fusionnant `dev` vers `prod`, nous garantissons que le code déployé en production est **exactement** celui qui a été testé et validé par les outils d'analyse (ESLint, Vitest, Security Check) sur la branche `dev`.
* **Traçabilité Complète** : L'historique Git conserve tous les liens vers les commits et les PR de fonctionnalités. Cela permet de générer des patchnotes automatiques précis et de comprendre l'origine de chaque changement.
* **Sécurité** : Le cherry-picking manuel comporte un risque élevé d'oubli de dépendances ou de correctifs intermédiaires. La fusion PR est un processus automatisé et répétable.

## Cas Particulier : Les Hotfixes 🛡️

Le **Cherry-pick** est réservé exclusivement aux **Hotfixes critiques** :

* **Lorsqu'un bug bloquant est découvert en production et nécessite une correction immédiate alors que la branche `dev` contient des fonctionnalités non terminées.**
* **Dans ce cas, le correctif est appliqué sur `prod` via cherry-pick (ou via une branche dédiée `hotfix/*`), puis immédiatement reporté sur `dev` pour maintenir la synchronisation.**

## Processus de Release

1. Stabiliser `dev` (Analyse de sécurité & Tests unitaires validés).
2. Ouvrir une Pull Request de `dev` vers `prod`.
3. Vérifier le workflow `🔍 Check PR PROD` (Validation de la version `package.json`).
4. Fusionner la PR.
5. Déclencher manuellement le workflow `🚀 Release PROD` depuis GitHub Actions (Branche `prod` uniquement).
