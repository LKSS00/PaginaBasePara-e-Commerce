# Registro de iteración 4 — I4 Ficha de producto

- Fecha: 2026-12-21
- Estado: Completada
- Alcance: detalle de producto, diálogo nativo y relacionados

## 1. Especificación

Sustituir el placeholder de producto por una ficha con galería, precio, descripción, CTA,
ampliación de imagen y productos relacionados.

## 2. Diseño

- Contrato `CatalogProvider` reutilizado; sin acoplamiento a datos mock dentro de la UI.
- `<dialog>` nativo siguiendo la guía `dialog` de Modern Web Guidance.
- Problemas detectados y corregidos durante QA: orden de declaración del diálogo y
  aislamiento del DOM en pruebas (evitar `main` duplicado en axe).

## 3. Implementación

- `src/features/product/product-page.ts` conectado desde `renderPage()`.
- CSS de galería, detalles y backdrop del diálogo con tokens y container query.

## 4. Pruebas

- 29/29 pruebas no-e2e correctas.
- E2E específica de ficha (detalle, precio, relacionados y diálogo).
- axe: sin violaciones en la página de producto.

## 5. Documentación

- `docs/components/product-page.md` y este registro.

## 6. Deuda

- Sin variantes de producto (talla/color): se añadirán cuando exista un número de SKU real.
- El cierre del diálogo usa la clave i18n `dialog.close` en ambos idiomas.
