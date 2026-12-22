# Registro de iteración 9 — Checkout en dos pasos

- Fecha: 2026-12-22
- Estado: Completada
- Alcance: checkout por pasos, dirección de facturación separada, validación inline traducida y resumen persistente

## 1. Especificación

Completar el checkout mock sin pasarela real: guiar el formulario en dos pasos, permitir
facturación distinta de entrega, mostrar errores traducidos junto a cada campo y conservar
el resumen y el borrador entre pasos/recargas sin almacenar datos de tarjeta.

## 2. Diseño

- Un único `<form>` con dos `<fieldset>` (`checkout-step`) y una lista `<ol>` de pasos con
  `aria-current="step"`; los controles del paso inactivo se deshabilitan para excluirlos de
  validación y orden de tabulación.
- `validateFields()` usa `checkValidity()`, aplica `setCustomValidity()` con el mensaje del
  diccionario activo, marca `aria-invalid` y `data-invalid` y enfoca el primer campo inválido.
- Borrador en `localStorage` (`pbe-checkout-draft`) limitado a campos `data-draft`
  (contacto, entrega y facturación); nunca se guardan `cc-number`, `cc-exp` ni `cc-csc`.
- Resumen `<aside>` sticky en layouts amplios y eliminado tras la confirmación.
- `[hidden] { display: none !important; }` en la base para garantizar que los pasos
  inactivos no se rendericen aunque tengan `display: grid`.

## 3. Implementación

- `src/features/checkout/checkout-page.ts` reescrito con pasos, facturación condicional y
  validación traducida.
- Nuevas claves i18n en `src/content/i18n/es.json` y `en.json`.
- Estilos de pasos, sub-fieldsets, checkbox y estado inválido en `src/styles/components.css`.

## 4. Pruebas

- 49/49 pruebas no-e2e en 10 archivos (incluye navegación de pasos, facturación separada,
  mensajes traducidos, borrador sin datos sensibles y confirmación).
- 8/8 pruebas e2e (incluye flujo por pasos y validación inline traducida).
- `format:check`, `lint`, `typecheck` y `build` correctos; axe sin violaciones.

## 5. Documentación

- `CHANGELOG.md`, `docs/testing.md`, `docs/aiup/backlog.md` y este registro.
