import type { Market, SiteConfig } from './contracts';

/** Valida la configuración en tiempo de ejecución para fallar temprano y con mensaje claro. */
export function validateConfig(config: SiteConfig): SiteConfig {
  if (!config.markets.some((market) => market.code === config.defaultMarket)) {
    throw new Error(`Mercado por defecto "${config.defaultMarket}" no existe en config.markets`);
  }
  if (!config.locales.some((locale) => locale.code === config.defaultLocale)) {
    throw new Error(`Idioma por defecto "${config.defaultLocale}" no existe en config.locales`);
  }
  const types = new Set<string>();
  for (const section of config.sections) {
    if (types.has(section.type)) {
      throw new Error(`Sección duplicada "${section.type}": usa otra configuración de props`);
    }
    types.add(section.type);
  }
  return config;
}

/** Busca el mercado activo; cae al mercado por defecto si el código no existe. */
export function resolveMarket(config: SiteConfig, code: string | null): Market {
  return (
    config.markets.find((market) => market.code === code) ??
    config.markets.find((market) => market.code === config.defaultMarket)!
  );
}
