# Guía de integraciones y extensiones

Este documento describe cómo incorporar nuevas capacidades sin modificar el núcleo.

## 1. Añadir una sección

1. Crear el renderizador en `src/sections/<nombre>.ts` con firma `SectionRenderer`.
2. Registrarlo en `renderPage()` mediante `registry.register('<nombre>', renderX)`.
3. Añadir una entrada a `siteConfig.sections` con `type` y `props`.
4. Documentar la sección en `docs/components/` o en su propio archivo.
5. Añadir una prueba que verifique el render y su accesibilidad.

No es necesario modificar `core/registry.ts` ni las secciones existentes.

## 2. Añadir un idioma

1. Crear `src/content/i18n/<codigo>.json` con las mismas claves que `es.json`.
2. Ampliar `siteConfig.locales` con `code`, `label` y `dir`.
3. Añadir las traducciones de productos/copy en `src/content/products.ts`.
4. Ejecutar tests: `createTranslator` cae al español si falta una clave.

El selector de idioma de la cabecera vuelve a renderizar la página con el nuevo locale.

## 3. Añadir un mercado

1. Añadir una entrada a `siteConfig.markets` con `code`, `currency` y `locale`.
2. `formatPrice()` usa `Intl.NumberFormat` con esos valores; no se requieren cambios en UI.
3. La cabecera ya incluye un selector de mercado que persiste la elección y recalcula precios.

## 4. Sustituir un proveedor

| Contrato          | Implementación actual                            | Sustitución prevista       |
| ----------------- | ------------------------------------------------ | -------------------------- |
| `CatalogProvider` | `createMockCatalogProvider` en `core/catalog.ts` | CMS o API REST/GraphQL     |
| `CartStore`       | `createCartStore` en `core/cart.ts`              | Backend con persistencia   |
| `PaymentProvider` | `createMockPaymentProvider` en `core/payment.ts` | Stripe u otra pasarela     |
| `Analytics`       | `createDomainAnalytics` en `core/analytics.ts`   | GA/Plausible vía event-bus |

Procedimiento: implementar la interfaz, instanciar el adaptador en `src/app/services.ts` y
añadir un test de contrato. La UI solo conoce los tipos de `core/contracts.ts`.

### Catálogo JSON/API sin tocar la UI

La plantilla incluye `createHttpCatalogProvider(url, fetchImpl?)` en `src/core/catalog.ts`,
que consume un endpoint JSON que devuelve un array de `Product` y descarta entradas que no
cumplan la forma mínima (`isProduct`). `getProduct(id)` filtra sobre ese listado.

Ejemplo incluido en `public/data/catalog.json` (activable sin cambiar código):

```bash
cp .env.example .env
# descomentar: VITE_CATALOG_URL=./data/catalog.json
npm run dev
```

O alternativamente, para un backend propio:

```ts
// src/app/services.ts
export const catalogProvider = createHttpCatalogProvider('/api/products');
```

Si el proveedor rechaza la petición, catálogo y ficha muestran un mensaje accesible
(`role="alert"`) traducido y liberan el estado de carga, en lugar de quedarse en skeleton.

### Analítica sin acoplamiento

```ts
import { attachAnalytics, createDomainAnalytics } from '../core/analytics';

const analytics = createDomainAnalytics((event, payload) => myTracker.send(event, payload));
const detach = attachAnalytics(analytics); // devuelve una función de baja
```

Las features publican eventos tipados (`cart:item-added`, `cart:changed`,
`checkout:completed`); la analítica se suscribe sin importarlas.

## 5. Feature flags

`siteConfig.features` permite activar capacidades. La sección o feature correspondiente
debe consultar el flag en la composición, no dentro de `core`.

## 6. Reglas de oro

- Si un cambio obliga a editar tres features existentes, el diseño está mal acoplado.
- Los textos visibles nunca se hardcodean en componentes.
- Los estilos nuevos usan tokens; si no existe token, se añade en `tokens.css`.
- Toda extensión nueva incorpora prueba y documentación en el mismo incremento AIUP.
