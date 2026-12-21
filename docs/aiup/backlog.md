# Backlog AIUP — Fase 2 (Construction)

Registro local de issues de trabajo. El remoto no dispone de CLI de GitHub en este entorno;
cada entrada sigue el formato de issue y se cerrará con su registro de iteración.

## I2 — Shell de tienda

- **Tipo:** feature
- **Objetivo:** navbar accesible, búsqueda (UI), breadcrumbs, footer informativo y toggle de tema.
- **Criterios:** landmarks y navegación por teclado; toggle con estado persistido; sin violaciones axe; guías `navbar`, `breadcrumbs`, `menu`, `dark-mode-toggle`, `responsive-design`.
- **Entregables:** componentes + tests + docs + actualización de `docs/aiup/`.
- **Estado:** completada (iteración 2).

## I3 — Catálogo

- **Tipo:** feature
- **Objetivo:** grid con filtros/orden, estados vacío/carga y proveedor mock por contrato.
- **Criterios:** filtros funcionales; estados accesibles; guías `card`, `skeleton`, `css-layout`, `sortable-table` si aplica.
- **Entregables:** feature `catalog/` + tests + docs.
- **Estado:** parcial (grid y tarjetas ya implementados en Fase 1).

## I4 — Ficha de producto

- **Tipo:** feature
- **Objetivo:** galería, variantes, precio, tabs de detalle, CTA añadir y quick view.
- **Criterios:** rutas por producto; diálogo nativo con foco; responsive; guías `carousel`, `tabs`, `dialog`, `motion`, `animate-to-from-top-layer`.
- **Entregables:** feature `product/` + tests + docs.
- **Estado:** pendiente.

## I5 — Carrito y checkout mock

- **Tipo:** feature
- **Objetivo:** carrito persistente, drawer/resumen, formulario con autofill y validación accesible, confirmación.
- **Criterios:** flujo e2e completo; `CartStore` y `PaymentProvider` por contrato; guías `forms/autofill-*`, `forms/validate-input-after-interaction`, `toast/dialog`.
- **Entregables:** features `cart/` y `checkout/` + tests + docs.
- **Estado:** pendiente (carrito en memoria en Fase 1).

## I6 — Integraciones y feature flags

- **Tipo:** docs/infra
- **Objetivo:** adaptadores de ejemplo, eventos de analítica y guía práctica de extensión.
- **Criterios:** cambios nuevos sin editar núcleo; documentación paso a paso.
- **Estado:** pendiente.
