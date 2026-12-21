import es from '../content/i18n/es.json';
import en from '../content/i18n/en.json';
import type { Market } from './contracts';

const dictionaries = { es, en } as const;

export type LocaleCode = keyof typeof dictionaries;
export type MessageKey = keyof (typeof dictionaries)['es'];

/**
 * Devuelve una función de traducción para el idioma dado.
 * Si falta una clave, cae al español (locale por defecto de la plantilla) y nunca al key crudo.
 */
export function createTranslator(locale: string): (key: MessageKey) => string {
  const base = dictionaries[locale as LocaleCode] ?? dictionaries.es;
  return (key: MessageKey) => (base[key] ?? dictionaries.es[key]) as string;
}

/** Formateador de dinero por mercado, usando Intl (sin dependencias). */
export function formatPrice(amountInMinorUnits: number, market: Market): string {
  return new Intl.NumberFormat(market.locale, {
    style: 'currency',
    currency: market.currency,
  }).format(amountInMinorUnits / 100);
}

/** Texto localizado con fallback al primer idioma disponible. */
export function localized(value: Record<string, string>, locale: string): string {
  return value[locale] ?? value.es ?? Object.values(value)[0] ?? '';
}
