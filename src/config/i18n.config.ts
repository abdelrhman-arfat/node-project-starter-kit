import i18next, { i18n as I18nInstance } from 'i18next';
import * as i18nextMiddleware from 'i18next-http-middleware';
import arTranslation from '../locales/ar/translation.json';
import enTranslation from '../locales/en/translation.json';

function initI18n(): I18nInstance {
  if (!i18next.isInitialized) {
    void i18next.use(i18nextMiddleware.LanguageDetector).init({
      fallbackLng: 'en',
      supportedLngs: ['en', 'ar'],
      preload: ['en', 'ar'],
      initAsync: false,
      resources: {
        en: { translation: enTranslation },
        ar: { translation: arTranslation },
      },
      detection: {
        order: ['header', 'querystring'],
        lookupHeader: 'accept-language',
        lookupQuerystring: 'lang',
      },
      interpolation: {
        escapeValue: false,
      },
    });
  }

  return i18next;
}

export const i18n = initI18n();
export const i18nMiddleware = i18nextMiddleware.handle(i18n);
