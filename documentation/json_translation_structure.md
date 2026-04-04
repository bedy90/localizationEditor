# Structure des fichiers JSON de Traduction

Ce document détaille la structure des fichiers JSON générés et utilisés par le Localization Editor. 

## Structure Globale

Le fichier JSON racine contient deux propriétés principales : `_metadata` (optionnelle au chargement, mais générée à la sauvegarde) et `translations` (la liste des clés de traduction).

```json
{
  "_metadata": {
    "supportedLanguages": [
      {
        "code": "fr-CA",
        "name": "Français (Canada)"
      },
      {
        "code": "en-US",
        "name": "Anglais (États-Unis)"
      }
    ],
    "availableModules": [
      "Global",
      "Dashboard",
      "Settings"
    ]
  },
  "translations": [
    {
      "Name": "TITLE_HOME",
      "Modules": [
        "Global",
        "Dashboard"
      ],
      "Values": [
        {
          "LangCode": "fr-CA",
          "Value": "Accueil"
        },
        {
          "LangCode": "en-US",
          "Value": "Home"
        }
      ]
    }
  ]
}
```

## Détail des Propriétés

### 1. `_metadata` (Objet, Optionnel)

Stocke les méta-données relatives au projet de traduction. Si ce champ est absent lors de l'importation, l'application le génèrera automatiquement à partir des données contenues dans `translations`.

* `supportedLanguages` (Tableau d'objets) : La liste des langues utilisées dans le projet.
  * `code` (Chaîne) : Code de la langue RFC 5646 (ex: `"fr-CA"`, `"en-US"`, `"es-ES"`).
  * `name` (Chaîne) : Nom d'affichage de la langue (ex: `"Français (Canada)"`, `"Anglais (États-Unis)"`).
* `availableModules` (Tableau de chaînes) : Les modules disponibles ou utilisés dans le fichier, permettant la catégorisation des traductions.

### 2. `translations` (Tableau d'objets, Requis)

Contient l'ensemble des clés de traductions.

Pour chaque objet de traduction :
* `Name` (Chaîne) : La clé de traduction unique (ex: `"BUTTON_SAVE"`, `"ERROR_404"`).
* `Modules` (Tableau de chaînes) : Liste des modules/catégories auxquels cette traduction appartient.
* `Values` (Tableau d'objets) : Les valeurs traduites pour chaque langue.
  * `LangCode` (Chaîne) : Le code de la langue RFC 5646 (ex: `"fr-CA"`). Ce code doit correspondre à l'un des codes définis dans `supportedLanguages`.
  * `Value` (Chaîne) : La chaîne de caractères traduite.

## Règles d'Intégrité (Automatisées)

L'éditeur de localisation assure automatiquement l'intégrité des données via plusieurs mécanismes :

1. **Unicité des Langages** : Dans le tableau `Values` d'une traduction, il ne peut y avoir qu'une seule entrée par `LangCode`. Tout doublon est automatiquement fusionné (dernière valeur gardée) lors du chargement ou de la sauvegarde.
2. **Minimum Vital** : Un projet doit contenir au moins **une langue**. L'interface bloque la suppression si elle devait aboutir à un projet sans langue.
3. **Suppression en Cascade** : Lorsqu'une langue est supprimée des paramètres, toutes les entrées correspondantes dans le tableau `Values` de **toutes** les traductions sont immédiatement purgées.
4. **Tri Alphabétique** : Les traductions sont automatiquement triées par leur propriété `Name` lors de la sauvegarde.

## Comportement de l'Application (Interopérabilité)

Lors de l'ouverture d'un fichier, le `FileService` est capable de comprendre plusieurs formats pour assurer la rétrocompatibilité ou faciliter l'import :
1. **Format Natif :** Le format documenté ci-dessus (`{ "translations": [...], "_metadata": {...} }`).
2. **Format Tableau :** Si le JSON est un simple tableau d'objets (`[...]`), l'application le considérera comme la liste des traductions et autogénérera les `_metadata`.
3. **Format Objet Simple :** S'il s'agit d'un objet unique avec structure de traduction (contenant `Name` et `Values`), il sera importé comme une unique traduction.
4. **Migration & Nettoyage (RFC 5646) :** L'application détecte automatiquement les anciens codes (ex: `FR` -> `fr-CA`) et effectue un nettoyage des données corrompues (doublons de langues). Voir les [exemples de nettoyage](./data_cleanup_examples.md).
