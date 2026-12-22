# Registro de iteración 10 — Catálogo por facetas y ficha enriquecida

- Fecha: 2026-12-22
- Estado: Completada
- Alcance: categorías, paginación, galería múltiple y variantes con SKU

## 1. Especificación

Acercar la plantilla a un catálogo real sin acoplarla a un CMS: filtros por categoría,
paginación con estado en la URL, varias vistas por producto y selección de variantes con
SKU y precio propio.

## 2. Diseño

- `Product` se amplía de forma aditiva con `category`, `images` y `variants`
  (`ProductImage`, `ProductVariant`), sin romper adaptadores existentes.
- `filterProducts()` acepta un array opcional de categorías y `paginateProducts()`
  normaliza la página solicitada y calcula totales.
- El router conserva `cat` y `page` en el hash, de modo que filtros y página son
  compartibles y sobreviven a la recarga.
- La galería usa botones con `aria-pressed` y actualiza también la imagen del diálogo;
  la variante seleccionada ajusta precio, SKU y el producto enviado al carrito.
- Se añade un `<h2>` visualmente oculto antes de las tarjetas para mantener el orden
  de encabezados verificado por axe.

## 3. Implementación

- `src/core/contracts.ts`, `src/app/router.ts`, `src/app/render-page.ts`.
- `src/features/catalog/filter-products.ts` y `catalog-page.ts` (facetas + paginación).
- `src/features/product/product-page.ts` (galería + variantes + SKU).
- `src/content/products.ts` ampliado a 6 productos y 6 nuevos SVG en `public/images/`.
- Claves i18n nuevas en `es.json` y `en.json`; estilos en `src/styles/components.css`.

## 4. Pruebas

- 53/53 pruebas no-e2e en 10 archivos (axe incluido en catálogo y ficha).
- 10/10 pruebas e2e (facetas, paginación, galería y variantes con carrito).
- `format:check`, `lint`, `typecheck` y `build` correctos.

## 5. Documentación

- `CHANGELOG.md`, `docs/testing.md`, `docs/aiup/backlog.md` y este registro.
