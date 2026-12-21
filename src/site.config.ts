import { validateConfig } from './core/config';
import type { SiteConfig } from './core/contracts';

/** Configuración central de la plantilla: sin marca aún, por eso el nombre es neutral. */
export const siteConfig = validateConfig({
  name: 'Plantilla e-Commerce',
  defaultMarket: 'es-ES',
  defaultLocale: 'es',
  markets: [
    { code: 'es-ES', currency: 'EUR', locale: 'es-ES' },
    { code: 'mx-MX', currency: 'MXN', locale: 'es-MX' },
    { code: 'en-US', currency: 'USD', locale: 'en-US' },
  ],
  locales: [
    { code: 'es', label: 'Español', dir: 'ltr' },
    { code: 'en', label: 'English', dir: 'ltr' },
  ],
  sections: [
    { type: 'hero', props: {} },
    { type: 'product-grid', props: { limit: 3 } },
  ],
  features: {
    cart: true,
    checkout: false,
  },
} satisfies SiteConfig);
