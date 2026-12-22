# Registro de iteración 13 — Corrección visual, responsividad y transición de tema

- Fecha: 2026-12-22
- Estado: Completada
- Alcance: correcciones de checkout, catálogo filtrado, cabecera, layout responsivo y cambio de tema fluido

## 1. Especificación

Resolver los defectos detectados en revisión visual tras publicar los incrementos anteriores:

1. Etiqueta «Dirección de entrega» repetida de forma consecutiva en _Contacto y entrega_
   (y el mismo patrón en _Dirección de facturación_).
2. Tarjetas sobredimensionadas o imagen comprimida al filtrar el catálogo.
3. Exceso de margen lateral en pantallas amplias.
4. Pestañas de navegación apretadas y placeholder de búsqueda recortado.
5. Reflujo responsivo poco pulido con desbordamiento horizontal en anchos intermedios y móviles.
6. Cambio de tema Claro/Oscuro demasiado repentino.

## 2. Diseño

- `checkout.address` pasa a «Calle y número» y `checkout.billing.address` a
  «Calle y número de facturación» (inglés: _Street address_ / _Billing street address_),
  conservando los legendas de grupo «Dirección de entrega» y «Dirección de facturación».
- `.product-grid` cambia de `auto-fit` a `auto-fill`: conserva el ancho de tarjeta
  independientemente del número de resultados, evitando activar el layout horizontal de
  `@container product-card` con pocos resultados. La columna de imagen de ese layout pasa
  a `minmax(12rem, 38%)`.
- `--content-max` ampliado de `72rem` a `92rem` y padding lateral fluido
  `clamp(1rem, 1.5vw, 2.5rem)`.
- Cabecera: pestañas con `padding` y área activa más amplia; hasta `85rem` los controles
  forman una fila propia y ordenada, con búsqueda de ancho generoso; `flex-wrap` en
  controles y selects flexibles por debajo de `30rem`.
- `@layer reset` con `box-sizing: border-box` elimina el desbordamiento horizontal en
  cualquier viewport; las consultas de contenedor sin contenedor nominal se sustituyen por
  `@media` explícitos.
- Transición de tema con View Transitions API (`toggleThemeAnimated`): fundido de
  snapshots de `opacity` con `--motion-base` (260 ms) y `--motion-ease`, sin animar color,
  layout ni tamaño; se omite con `prefers-reduced-motion: reduce` o sin soporte del navegador.

## 3. Implementación

- `src/styles/base.css`, `tokens.css`, `components.css`; `src/app/preferences.ts` y
  `src/app/render-page.ts`; `src/content/i18n/es.json` y `en.json`.

## 4. Pruebas

- 60/60 pruebas no-e2e en 10 archivos (nuevos tests de `toggleThemeAnimated`).
- 13/13 pruebas e2e: sin etiquetas duplicadas, ancho estable de tarjetas al filtrar,
  sin desbordamiento horizontal a 1440/1280/960/390 px, búsqueda legible y fundido de tema.
- `format:check`, `lint`, `typecheck` y `build` correctos.

## 5. Documentación

- `CHANGELOG.md`, `docs/testing.md`, `docs/architecture.md`, `docs/aiup/backlog.md` y este registro.
