# Registro de iteración 2 — I2 Shell de tienda

- Fecha: 2026-12-21
- Estado: Completada
- Alcance: navegación, búsqueda, migas de pan, footer y tema persistente

## 1. Especificación

Dotar a la plantilla de un Shell reutilizable para todas las rutas, con navegación
accesible, búsqueda funcional y persistencia de la preferencia de tema.

## 2. Diseño

- Router hash documentado en `ADR-0002`.
- Guías Modern Web Guidance consultadas: `navbar`, `breadcrumbs`, `dialog`, `forms`
  (`autofill-payment-form`, `required-field-feedback`).
- Componentes nuevos: `Breadcrumbs`, `SearchForm`.

## 3. Implementación

- `src/app/router.ts` con `parseRoute`, `catalogHref` y `productHref`.
- `renderPage()` acepta una ruta, renderiza breadcrumbs, navegación, búsqueda, carrito,
  tema y selector de idioma; actualiza `document.title`.
- Tema persistido en `localStorage` con degradación segura.
- Enlace de salto al contenido que no altera la ruta.
- Ensanchamiento del diccionario i18n para todas las pantallas planificadas.

## 4. Pruebas

- Unitarias/de componentes: 19/19 correctas (incluye router, breadcrumbs, búsqueda y tema).
- E2E: 2/2 correctas (portada y búsqueda con migas de pan).
- axe: sin violaciones en breadcrumbs y página completa.

## 5. Documentación

- `docs/components/breadcrumbs.md`, `docs/components/search-form.md`,
  `docs/adr/ADR-0002-enrutado-hash.md` y este registro.

## 6. Deuda

- Las rutas de catálogo, producto y checkout muestran placeholders hasta I3–I5.
- El botón de carrito navega temporalmente a checkout; se sustituirá por el drawer en I5.
