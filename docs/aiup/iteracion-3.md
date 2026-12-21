# Registro de iteración 3 — I3 Catálogo

- Fecha: 2026-12-21
- Estado: Completada
- Alcance: catálogo filtrable, ordenación y estados accesibles

## 1. Especificación

Sustituir el placeholder de catálogo por una página real alimentada por `CatalogProvider`,
con búsqueda activa, orden por precio, enlace al detalle y estados de carga/vacío.

## 2. Diseño

- Guía Modern Web Guidance `skeleton` aplicada al grid real (`aria-busy`, `inert`).
- `filterProducts()` aislada como función pura en `features/catalog`.
- Servicios compartidos en `app/services.ts` para evitar múltiples instancias de carrito.

## 3. Implementación

- `src/features/catalog/filter-products.ts` y `catalog-page.ts`.
- `product-card.ts` ampliado con `detailHref`/`detailLabel` (enlace estirado).
- `renderPage()` conecta la ruta `catalog` con el proveedor y el carrito.
- CSS de skeleton con `prefers-reduced-motion` y `forced-colors`.

## 4. Pruebas

- 25/25 pruebas no-e2e correctas.
- E2E: búsqueda → catálogo con migas de pan (2/2 en iteración anterior; se revalidó).
- axe: sin violaciones en tarjetas con enlace y composición.

## 5. Documentación

- `docs/components/catalog-page.md` y este registro.

## 6. Deuda

- La ficha de producto y el checkout siguen siendo placeholders (I4/I5).
- El skeleton se muestra de forma muy breve con el proveedor mock; con API real tendrá duración real.
