import { createI18n } from 'vue-i18n';
import { I18nService } from '../services/i18nService';
import appTranslations from '../assets/locales/app-translations.json';
import { TranslationFile } from '../models/translation';

const messages = I18nService.convertToMessages(appTranslations as unknown as TranslationFile);

const i18n = createI18n({
  legacy: false, // use Composition API
  locale: 'fr-ca', // default locale
  fallbackLocale: 'en-us',
  messages,
});

export default i18n;
