# Guide Intégration GitHub & Azure DevOps (Azure Boards)

Ce document explique comment lier votre dépôt GitHub à une instance Azure DevOps pour permettre le suivi automatique des WorkItems (Tickets) via **Azure Boards**.

> [!NOTE]
> Il existe deux applications Azure DevOps distinctes sur le GitHub Marketplace :
>
> - **Azure Boards** : Pour la gestion de projet (tickets, Kanban, liens commits/PR vers les WorkItems). C'est ce que nous documentons ici.
> - **Azure Pipelines** : Pour l'automatisation (CI/CD). Elle sert à lancer des builds et des tests sur Azure DevOps à chaque modification sur GitHub.
>
> Dans ce projet, nous utilisons **GitHub Actions** pour ce rôle, donc l'application Azure Pipelines n'est pas strictement nécessaire.

## 1. Installation de l'application Azure Boards sur GitHub

La première étape consiste à installer l'application officielle depuis le GitHub Marketplace :

1. Allez sur le [GitHub Marketplace - Azure Boards](https://github.com/marketplace/azure-boards).
2. Cliquez sur **Install** (ou **Configure** si déjà installé).
3. Sélectionnez les dépôts auxquels vous souhaitez donner accès (ex: `localizationEditor`).
4. Autorisez l'application. Vous serez redirigé vers Azure DevOps pour finaliser la connexion.

## 2. Configuration dans Azure DevOps

Une fois l'application installée, vous devez lier le projet Azure DevOps au dépôt GitHub :

1. Dans votre projet Azure DevOps, allez dans **Project Settings** (en bas à gauche).
2. Dans la section **Boards**, cliquez sur **GitHub connections**.
3. Cliquez sur **Connect your GitHub account** (si ce n'est pas déjà fait).
4. Sélectionnez votre dépôt GitHub et validez.

## 3. Lier des WorkItems via Commits et PR

Une fois la liaison établie, vous pouvez lier un WorkItem à un changement en utilisant son identifiant dans vos messages :

### Formats supportés par défaut (Azure Boards)

- `AB#12345` : Le préfixe `AB#` est le format standard reconnu par Azure Boards pour lier un commit ou une PR à un ticket.

### Automatisation du Script de Release

Le script de release de ce projet a été optimisé pour extraire également les numéros simples :
- `#12345` : Si présent dans le titre ou la description de la PR, il sera listé dans les notes de version.

### Actions automatiques

Vous pouvez également changer l'état des tickets via les messages de commit (ex: `Fixes AB#123` passera le ticket en "Done" si configuré dans Azure DevOps).

## 4. Avantages de l'intégration

- **Traçabilité** : Chaque commit est visible directement dans l'onglet "Development" du WorkItem associé dans Azure DevOps.
- **Notes de Version Automatiques** : Le workflow de release GitHub utilise ces liens pour générer un patchnote détaillé.
- **Visibilité** : Les développeurs peuvent voir l'état des tickets sans quitter GitHub.

## 5. FAQ (Foire Aux Questions)

### Puis-je l'installer pour plusieurs projets ou équipes ?

- **Oui**. Une seule installation de l'application sur GitHub peut servir à connecter plusieurs dépôts à différents projets Azure DevOps.
- **Attention** : Il est fortement recommandé de ne lier un dépôt GitHub qu'à **un seul** projet Azure DevOps à la fois pour éviter des conflits dans le suivi des tickets.

### Installation pour un usager vs une organisation ?

- L'installation se fait au niveau du **compte GitHub**.
- Si vous souhaitez l'utiliser pour vos dépôts personnels, installez-la sur votre compte utilisateur.
- Si vous travaillez en équipe, installez-la sur l'**Organisation GitHub**. Vous devrez être administrateur de l'organisation pour valider l'installation.
- Il est possible d'avoir l'application installée sur les deux types de comptes (personnel et organisation) indépendamment.

### Scénario Multi-Projets (1 Org ADO -> Plusieurs Orgs GitHub)

Dans un cas (1 Organisation Azure DevOps contenant plusieurs projets, chacun lié à une organisation GitHub différente) :

1. **Côté GitHub** : Installez l'application "Azure Boards" sur **chaque** organisation GitHub concernée.
2. **Côté Azure DevOps** :
   - Allez dans le **Projet A**.
   - Dans **Project Settings** > **GitHub connections**, créez une nouvelle connexion vers l'**Organisation GitHub A**.
   - Répétez l'opération pour le **Projet B** vers l'**Organisation GitHub B**, et ainsi de suite.
3. **Flexibilité** : Azure DevOps permet à un même projet de se connecter à plusieurs organisations GitHub si nécessaire.

### Comment ajouter de nouveaux dépôts après l'installation ?

1. Allez dans les **Settings** de votre compte/organisation GitHub.
2. Cliquez sur **Installed GitHub Apps**.
3. Cliquez sur **Configure** pour Azure Boards.
4. Dans la section **Repository access**, ajoutez les nouveaux dépôts.
5. Allez ensuite dans Azure DevOps pour finaliser le lien dans les paramètres du projet.

# Autre

1. https://github.com/marketplace/azure-boards
2. https://learn.microsoft.com/en-us/azure/devops/boards/github/link-work-items-to-commits-pull-requests?view=azure-devops
3. https://learn.microsoft.com/en-us/azure/devops/boards/github/connect-to-github?view=azure-devops
4. https://learn.microsoft.com/en-us/azure/devops/boards/github/configure-delivery-plans?view=azure-devops
5. https://learn.microsoft.com/en-us/azure/devops/boards/github/set-up-delivery-plans?view=azure-devops
6. https://learn.microsoft.com/en-us/azure/devops/boards/github/use-delivery-plans-track-work?view=azure-devops
7. https://learn.microsoft.com/fr-fr/azure/devops/boards/github/configure-status-badges?view=azure-devops
8. https://learn.microsoft.com/fr-fr/azure/devops/boards/github/use-status-badges-track-build-release-status?view=azure-devops
