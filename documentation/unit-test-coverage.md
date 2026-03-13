# Couverture des Tests Unitaires

Ce document détaille la couverture actuelle des tests unitaires et de composants pour le projet **Translation Manager**.

## Résumé de la Couverture

Le projet bénéficie d'une couverture exhaustive (28 tests) touchant à la fois la logique métier, les services de données et le rendu de l'interface utilisateur.

| Domaine | Fichier de Test | Type de Test | Description |
| :--- | :--- | :--- | :--- |
| **Store** | `src/store/translationStore.test.ts` | Logique / Unitaire | **Scénarios complets** : CRUD, Gestion de fichiers, États "Dirty", Paramètres (Langues/Modules). |
| **Service** | `src/services/fileService.test.ts` | Logique / Unitaire | **Logique de données** : Parsing JSON, Stringify, Filtrage et calcul de métadonnées. |
| **UI** | `src/components/__tests__/AppToolbar.spec.ts` | Composant / Rendu | Vérifie le montage correct du composant avec Pinia. |
| **UI** | `src/components/__tests__/RecentFilesPanel.spec.ts` | Composant / Rendu | Vérifie le montage et le mock de `window.api.recentFiles`. |
| **UI** | `src/components/__tests__/SettingsPanel.spec.ts` | Composant / Rendu | Vérifie le montage et le mock de `window.api.dialog`. |
| **UI** | `src/components/__tests__/TranslationEditor.spec.ts` | Composant / Rendu | Vérifie le montage minimal du formulaire d'édition. |
| **UI** | `src/components/__tests__/TranslationSearch.spec.ts` | Composant / Rendu | Vérifie le montage du champ de recherche. |
| **UI** | `src/components/__tests__/TranslationTable.spec.ts` | Composant / Rendu | Vérifie le rendu du tableau de traductions. |
| **UI** | `src/components/__tests__/TranslationTableToolbar.spec.ts` | Composant / Rendu | Vérifie le rendu de la barre d'outils du tableau. |

## Détails Techniques

### Outils Utilisés
- **Vitest** : Framework de test unitaire ultra-rapide basé sur Vite.
- **Vue Test Utils** : Bibliothèque officielle pour tester les composants Vue.
- **jsdom** : Environnement simulé de navigateur.

### Points Clés des Tests Fonctionnels
Les tests du store (`translationStore.test.ts`) couvrent désormais des flux utilisateurs réels :
- **Workflow de Fichiers** : Simule le cycle de vie Complet (Nouveau -> Modif -> Export -> Propre).
- **Workflow de Paramètres** : Teste spécifiquement le cas de suppression/ajout de la langue `EN` et l'impact sur les métadonnées.
- **Gestion des Traductions** : Valide que l'ajout d'une traduction marque l'application comme "modifiée" (`isDirty`) et maintient le tri alphabétique.

## Prochaines Étapes
1. **Tests de Comportement** : Simuler des interactions complexes dans les composants (ex: cliquer sur "Remove" dans Settings).
2. **Indicateurs de Couverture** : Utiliser un outil de rapport de couverture (lcov/html) pour identifier les branches non testées.
