import { TranslationFile } from '../models/translation';

export class I18nService {
  /**
   * Convert tool-formatted JSON to vue-i18n messages
   */
  static convertToMessages(data: TranslationFile): Record<string, Record<string, string>> {
    const messages: Record<string, Record<string, string>> = {};

    data.translations.forEach(translation => {
      const key = translation.Name;
      translation.Values.forEach(val => {
        const lang = val.LangCode.toLowerCase();
        if (!messages[lang]) {
          messages[lang] = {};
        }
        messages[lang][key] = val.Value;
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
          { code: 'FR', name: 'Français' },
          { code: 'EN', name: 'English' },
        ],
        availableModules: ['App'],
      },
      translations: [
        {
          Name: 'appTitle',
          Modules: ['App'],
          Values: [
            { LangCode: 'FR', Value: 'Gestionnaire de Localisation' },
            { LangCode: 'EN', Value: 'Localization Manager' },
          ],
        },
        {
          Name: 'appLanguage',
          Modules: ['App'],
          Values: [
            { LangCode: 'FR', Value: 'Langue' },
            { LangCode: 'EN', Value: 'Language' },
          ],
        },
        {
          Name: 'appWelcome',
          Modules: ['App'],
          Values: [
            { LangCode: 'FR', Value: 'Bienvenue dans l\'éditeur de localisation' },
            { LangCode: 'EN', Value: 'Welcome to the localization editor' },
          ],
        },
      ],
    };
  }
}

