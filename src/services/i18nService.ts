import { TranslationFile } from '../models/translation';

export class I18nService {
  /**
   * Convert tool-formatted JSON to vue-i18n messages
   */
  static convertToMessages(data: TranslationFile): Record<string, Record<string, string>> {
    const messages: Record<string, Record<string, string>> = {};

    if (!data || !data.translations) {
      console.warn('I18nService: Invalid translation data format');
      return messages;
    }

    data.translations.forEach(translation => {
      const key = translation.Name;
      translation.Values.forEach(val => {
        if (!val.LangCode) return;
        const lang = val.LangCode.toLowerCase();

        if (!messages[lang]) {
          messages[lang] = {};
        }
        messages[lang][key] = val.Value;

        // Also add base language as alias (e.g. fr-ca -> fr)
        const baseLang = lang.split('-')[0];
        if (!messages[baseLang]) {
          messages[baseLang] = {};
        }
        if (!messages[baseLang][key]) {
          messages[baseLang][key] = val.Value;
        }
      });
    });

    return messages;
  }

  /**
   * Create a default translation file in tool format if it doesn't exist
   */
  static createDefaultTranslations(): TranslationFile {
    return {
      _metadata: {
        supportedLanguages: [
          { code: 'fr-CA', name: 'Français (Canada)' },
          { code: 'en-US', name: 'Anglais (États-Unis)' },
        ],
        availableModules: ['App'],
      },
      translations: [
        {
          Name: 'appTitle',
          Modules: ['App'],
          Values: [
            { LangCode: 'fr-CA', Value: 'Gestionnaire de Localisation' },
            { LangCode: 'en-US', Value: 'Localization Manager' },
          ],
        },
        {
          Name: 'appLanguage',
          Modules: ['App'],
          Values: [
            { LangCode: 'fr-CA', Value: 'Langue' },
            { LangCode: 'en-US', Value: 'Language' },
          ],
        },
        {
          Name: 'appWelcome',
          Modules: ['App'],
          Values: [
            { LangCode: 'fr-CA', Value: 'Bienvenue dans l\'éditeur de localisation' },
            { LangCode: 'en-US', Value: 'Welcome to the localization editor' },
          ],
        },
        {
          Name: 'lblManageEase',
          Modules: ['App'],
          Values: [
            { LangCode: 'fr-CA', Value: 'Gérez vos fichiers de traduction en toute simplicité' },
            { LangCode: 'en-US', Value: 'Manage your translation files with ease' },
          ],
        },
      ],
    };
  }
}
