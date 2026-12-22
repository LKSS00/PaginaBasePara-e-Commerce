# Registro de iteración 11 — Catálogo JSON/API y manejo de errores

- Fecha: 2026-12-22
- Estado: Completada
- Alcance: adaptador HTTP para `CatalogProvider`, ejemplo JSON y estados de error accesibles

## 1. Especificación

Permitir conectar la plantilla a un catálogo real sin modificar features ni componentes,
manteniendo el mock local como valor por defecto y gestionando fallos de red de forma
accesible.

## 2. Diseño

- `createHttpCatalogProvider(url, fetchImpl?)` implementa `CatalogProvider` sobre `fetch`
  y valida cada entrada con `isProduct()` antes de entregarla a la UI.
- `src/app/services.ts` selecciona el adaptador HTTP cuando está definido
  `VITE_CATALOG_URL`; `.env.example` documenta la activación.
- `catalog-page.ts` y `product-page.ts` capturan rechazos, limpian `aria-busy` y muestran
  un mensaje `role="alert"` traducido (`catalog.error`, `product.error`).

## 3. Implementación

- `src/core/catalog.ts`, `src/app/services.ts`, `public/data/catalog.json`, `.env.example`.
- Claves i18n nuevas en `es.json` y `en.json`; ramas `.catch()` en catálogo y ficha.
- Guía práctica ampliada en `docs/integrations.md`.

## 4. Pruebas

- 58/58 pruebas no-e2e en 10 archivos (contrato HTTP, validación, JSON de ejemplo y
  estados de error de catálogo y ficha).
- 10/10 pruebas e2e sin regresiones.
- `format:check`, `lint`, `typecheck` y `build` correctos.

## 5. Documentación

- `CHANGELOG.md`, `docs/testing.md`, `docs/aiup/backlog.md`, `docs/integrations.md` y este registro.
