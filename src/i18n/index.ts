import type { Locale } from "./config.ts";
import { de } from "./dictionaries/de.ts";
import { en, type TranslationDictionary } from "./dictionaries/en.ts";
import { es } from "./dictionaries/es.ts";
import { fr } from "./dictionaries/fr.ts";

const DICTIONARIES: Record<Locale, TranslationDictionary> = { en, fr, es, de };

/** Return the strongly typed translation dictionary for the given locale. */
export function getTranslations(locale: Locale): TranslationDictionary {
  return DICTIONARIES[locale];
}

export {
  buildAlternates,
  compareLocalized,
  DEFAULT_LOCALE,
  formatLocaleDate,
  formatLocaleList,
  formatLocalePrice,
  formatMessage,
  formatPlural,
  getLocaleStaticPaths,
  isSupportedLocale,
  LOCALE_META,
  localizePath,
  resolveLocale,
  stripLocalePrefix,
  SUPPORTED_LOCALES,
  type Locale,
  type LocaleMeta,
  type PluralForms,
} from "./config.ts";
export type { HeroSlideTranslation, TranslationDictionary } from "./dictionaries/en.ts";
