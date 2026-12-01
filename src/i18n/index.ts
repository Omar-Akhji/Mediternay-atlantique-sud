import deJson from "@/content/i18n/de.json";
import enJson from "@/content/i18n/en.json";
import esJson from "@/content/i18n/es.json";
import frJson from "@/content/i18n/fr.json";

import { resolveLocale, type Locale } from "./config.ts";
import type { TranslationDictionary } from "./schema.ts";

const DICTIONARIES: Record<Locale, TranslationDictionary> = {
  en: enJson,
  fr: frJson,
  es: esJson,
  de: deJson,
};

/** Return the strongly typed JSON translation dictionary for the given locale. */
export function getTranslations(locale: string | undefined): TranslationDictionary {
  return DICTIONARIES[resolveLocale(locale)];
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
export type { HeroSlideTranslation, TranslationDictionary } from "./schema.ts";
