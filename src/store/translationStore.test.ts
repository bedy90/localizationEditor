import { setActivePinia, createPinia } from 'pinia';
import { describe, it, expect, beforeEach } from 'vitest';
import { useTranslationStore } from './translationStore';

describe('Translation Store - Scénarios Complets', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    // Mock for file system or dialog if needed, though we test store logic here
  });

  describe('App - Gestion des fichiers', () => {
    it('App >> Créer un nouveau fichier', () => {
      const store = useTranslationStore();
      store.reset();
      store.filePath = 'new-file.json';
      store.isNewFile = true;
      store.initializeProjectSettings();

      expect(store.translations).toHaveLength(0);
      expect(store.isNewFile).toBe(true);
      expect(store.availableLanguages).toContainEqual(expect.objectContaining({ code: 'fr-CA' }));
    });

    it('App >> Ouvrir un fichier', () => {
      const store = useTranslationStore();
      const mockContent = JSON.stringify({
        translations: [{ Name: 'key1', Modules: [], Values: [{ LangCode: 'fr-CA', Value: 'v1' }] }],
        _metadata: { supportedLanguages: [{ code: 'fr-CA', name: 'Français (Canada)' }], availableModules: ['UI'] },
      });

      store.loadTranslations(mockContent, 'test.json');

      expect(store.translations).toHaveLength(1);
      expect(store.filePath).toBe('test.json');
      expect(store.isDirty).toBe(false);
      expect(store.availableModules).toContain('UI');
    });

    it('App >> Enregistrer le nouveau fichier', () => {
      const store = useTranslationStore();
      store.addAvailableLanguage('es-ES', 'Spanish');
      store.isDirty = true;

      const exported = store.exportToJson();
      expect(exported).toContain('"code": "es-ES"');

      store.markClean();
      expect(store.isDirty).toBe(false);
    });
  });

  describe('Settings - Configuration du projet', () => {
    it('Settings >> Ajouter une langue', () => {
      const store = useTranslationStore();
      store.addAvailableLanguage('de-DE', 'German', '🇩🇪');
      expect(store.availableLanguages.find(l => l.code === 'de-DE')).toBeDefined();
      expect(store.isDirty).toBe(true);
    });

    it('Settings >> Retirer une langue', () => {
      const store = useTranslationStore();
      store.addAvailableLanguage('fr-CA', 'French');
      store.addAvailableLanguage('de-DE', 'German');
      store.removeAvailableLanguage('de-DE');
      expect(store.availableLanguages.find(l => l.code === 'de-DE')).toBeUndefined();
      expect(store.availableLanguages).toHaveLength(1);
    });

    it('Settings >> Retirer en-US - Enregistrer - Ajouter en-US', () => {
      const store = useTranslationStore();
      store.initializeProjectSettings(); // Adds fr-CA and en-US

      // Retirer en-US
      store.removeAvailableLanguage('en-US');
      expect(store.availableLanguages.find(l => l.code === 'en-US')).toBeUndefined();

      // Simuler Enregistrer (export)
      const exported = store.exportToJson();
      expect(exported).not.toContain('"code": "en-US"');

      // Ajouter en-US à nouveau
      store.addAvailableLanguage('en-US', 'Anglais', '🇺🇸');
      expect(store.availableLanguages.find(l => l.code === 'en-US')).toBeDefined();
    });

    it('Settings >> Ajouter un module', () => {
      const store = useTranslationStore();
      store.addAvailableModule('Auth');
      expect(store.availableModules).toContain('Auth');
      expect(store.isDirty).toBe(true);
    });

    it('Settings >> Supprimer un module', () => {
      const store = useTranslationStore();
      store.addAvailableModule('Auth');
      store.removeAvailableModule('Auth');
      expect(store.availableModules).not.toContain('Auth');
    });
  });

  describe('Liste translation - Actions sur les données', () => {
    it('Liste translation >> Ajouter une traduction', () => {
      const store = useTranslationStore();
      store.addTranslation('home.title', ['UI'], [{ LangCode: 'fr-CA', Value: 'Accueil' }]);

      expect(store.translations).toHaveLength(1);
      expect(store.translations[0].Name).toBe('home.title');
      expect(store.isDirty).toBe(true);
    });

    it('Liste translation >> Modifier une traduction', () => {
      const store = useTranslationStore();
      store.addTranslation('key', [], []);
      store.editingIndex = 0;

      store.updateTranslation('key.updated', ['Core'], [{ LangCode: 'fr-CA', Value: 'Val' }]);

      expect(store.translations[0].Name).toBe('key.updated');
      expect(store.translations[0].Modules).toContain('Core');
    });

    it('Liste translation >> Supprimer une traduction', () => {
      const store = useTranslationStore();
      store.addTranslation('key1', [], []);
      store.addTranslation('key2', [], []);

      store.deleteTranslation(0);
      expect(store.translations).toHaveLength(1);
      expect(store.translations[0].Name).toBe('key2');
    });
  });

  describe('App - États et Navigation', () => {
    it('App >> Faire une modifier et tenter de quitter (isDirty)', () => {
      const store = useTranslationStore();
      expect(store.hasUnsavedChanges).toBe(false);

      store.addAvailableModule('NewModule');
      expect(store.hasUnsavedChanges).toBe(true);
    });

    it('App >> Faire une modifier et tenter de fermer le fichier', () => {
      const store = useTranslationStore();
      store.loadTranslations('{"translations":[]}', 'file.json');
      store.addTranslation('test', [], []);

      expect(store.isDirty).toBe(true);
      expect(store.filePath).toBe('file.json');

      // Dans l'app, l'utilisateur verrait une dialog.
      // Ici on vérifie juste que le store sait qu'il est "dirty".
    });
  });
});