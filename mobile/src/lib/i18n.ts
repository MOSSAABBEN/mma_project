import i18n, { changeLanguage as i18nChangeLanguage } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager, DevSettings } from 'react-native';
import * as Updates from 'expo-updates';
import AsyncStorage from '@react-native-async-storage/async-storage';

import ar from '../locales/ar.json';
import fr from '../locales/fr.json';

const STORAGE_KEY = 'timetable_app_language';

const resources = {
  ar: { translation: ar },
  fr: { translation: fr },
};

// Initialize i18next with French as the default (Algerian university standard)
if (!i18n.isInitialized) {
  i18n
    .use(initReactI18next)
    .init({
      resources,
      lng: 'fr',
      fallbackLng: 'fr',
      interpolation: {
        escapeValue: false,
      },
    });

  // Check saved user preference asynchronously on startup
  AsyncStorage.getItem(STORAGE_KEY).then((savedLang) => {
    if (savedLang && (savedLang === 'ar' || savedLang === 'fr') && savedLang !== i18n.language) {
      i18nChangeLanguage(savedLang);
    }
  }).catch(() => {});
}

export const changeLanguage = async (lang: 'ar' | 'fr') => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, lang);
  } catch {}

  await i18nChangeLanguage(lang);
  const isAr = lang === 'ar';

  if (I18nManager.isRTL !== isAr) {
    I18nManager.allowRTL(isAr);
    I18nManager.forceRTL(isAr);

    try {
      // In Expo Go, Updates.isEnabled is false and reloadAsync throws an error
      if (!__DEV__ && Updates.isEnabled && typeof Updates.reloadAsync === 'function') {
        await Updates.reloadAsync();
      } else if (__DEV__ && DevSettings?.reload) {
        DevSettings.reload();
      }
    } catch {
      // In dev client or web fallback
    }
  }
};

export default i18n;
