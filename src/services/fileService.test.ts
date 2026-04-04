import { describe, it, expect } from 'vitest';
import { FileService } from './fileService';

describe('FileService', () => {
  const mockTranslations = [
    { Name: 'auth.login', Modules: ['Auth'], Values: [{ LangCode: 'fr-CA', Value: 'Connexion' }, { LangCode: 'en-US', Value: 'Login' }] },
    { Name: 'error.404', Modules: ['Core'], Values: [{ LangCode: 'fr-CA', Value: 'Introuvable' }] },
  ];

  describe('Parsing et Stringify', () => {
    it('parse un fichier JSON avec métadonnées', () => {
      const content = JSON.stringify({
        translations: mockTranslations,
        _metadata: { supportedLanguages: [{ code: 'fr-CA', name: 'Français (Canada)' }], availableModules: ['Auth', 'Core'] },
      });
      const result = FileService.parseTranslationFile(content);
      expect(result.translations).toHaveLength(2);
      expect(result.metadata?.availableModules).toContain('Auth');
    });

    it('génère des métadonnées si elles sont absentes', () => {
      const content = JSON.stringify(mockTranslations);
      const result = FileService.parseTranslationFile(content);
      expect(result.metadata).toBeDefined();
      expect(result.metadata?.supportedLanguages.map(l => l.code)).toContain('fr-CA');
    });

    it('stringify correctement avec métadonnées', () => {
      const metadata = { supportedLanguages: [], availableModules: [] };
      const output = FileService.stringifyTranslations(mockTranslations, metadata);
      const parsed = JSON.parse(output);
      expect(parsed.translations).toHaveLength(2);
      expect(parsed._metadata).toBeDefined();
    });
  });

  describe('Filtrage', () => {
    it('filtre par nom (insensible à la casse)', () => {
      const filtered = FileService.filterTranslations(mockTranslations, { name: 'AUTH' });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].Name).toBe('auth.login');
    });

    it('filtre par module', () => {
      const filtered = FileService.filterTranslations(mockTranslations, { module: 'Core' });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].Modules).toContain('Core');
    });

    it('filtre par valeur', () => {
      const filtered = FileService.filterTranslations(mockTranslations, { value: 'Login' });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].Name).toBe('auth.login');
    });
  });

  describe('Opérations CRUD (logique pure)', () => {
    it('ajoute et trie les traductions', () => {
      const updated = FileService.addTranslation(mockTranslations, 'abc', [], []);
      expect(updated[0].Name).toBe('abc'); // Trié au début
    });

    it('gère l\'extraction des modules uniques', () => {
      const modules = FileService.getAllModules(mockTranslations);
      expect(modules).toEqual(['Auth', 'Core']);
    });
  });
});
