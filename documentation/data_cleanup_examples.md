# Exemples de Nettoyage et Migration de Données

Ce document illustre la manière dont l'application transforme et "répare" vos fichiers de traduction lors de l'ouverture ou de la manipulation.

## 1. Migration vers RFC 5646

Lorsqu'un fichier utilise d'anciens codes de langue (ex: `FR`, `EN-US`), l'application les convertit automatiquement vers le standard RFC 5646.

### Avant (Données brutes)
```json
{
  "Values": [
    { "LangCode": "FR", "Value": "Connexion" },
    { "LangCode": "EN-US", "Value": "Login" }
  ]
}
```

### Après (Automatique à l'import)
```json
{
  "Values": [
    { "LangCode": "fr-CA", "Value": "Connexion" },
    { "LangCode": "en-US", "Value": "Login" }
  ]
}
```

---

## 2. Suppression des Doublons (Dédoublonnage)

Si un fichier JSON contient par erreur plusieurs fois le même `LangCode` pour une traduction (souvent suite à des fusions Git malheureuses ou des éditions manuelles), l'application ne conserve que la dernière valeur.

### Avant (Fichier corrompu)
```json
{
  "Name": "TITLE",
  "Values": [
    { "LangCode": "fr-CA", "Value": "Ancien Titre" },
    { "LangCode": "en-US", "Value": "Title" },
    { "LangCode": "fr-CA", "Value": "Nouveau Titre" }
  ]
}
```

### Après (Nettoyé)
```json
{
  "Name": "TITLE",
  "Values": [
    { "LangCode": "en-US", "Value": "Title" },
    { "LangCode": "fr-CA", "Value": "Nouveau Titre" }
  ]
}
```

---

## 3. Suppression en Cascade

Lorsqu'une langue est supprimée via l'interface des **Paramètres**, elle est retirée du projet entier.

### Cas d'usage :
1. Vous avez `fr-CA`, `en-US` et `es-ES`.
2. Vous décidez de ne plus supporter l'Espagnol.
3. Vous supprimez `es-ES` dans les Paramètres.
4. **Résultat** : Toutes les entrées `{ "LangCode": "es-ES", "Value": "..." }` sont supprimées de toutes vos clés de traduction.

---

## 4. Minimum une Langue

L'application interdit d'avoir un projet sans aucune langue.

- Si vous tentez de supprimer la dernière langue restante, un message d'erreur s'affichera :
  > *Impossible de supprimer la dernière langue. Le projet doit contenir au moins une langue.*

Cela garantit que la structure JSON reste toujours valide et exploitable par vos applications.
