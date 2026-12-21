# Registro de iteración 5 — I5 Carrito y checkout mock

- Fecha: 2026-12-21
- Estado: Completada
- Alcance: carrito persistente, drawer, checkout con validación nativa y confirmación

## 1. Especificación

Completar el MVP: añadir productos al carrito desde cualquier página, ajustar cantidades,
persistir la selección, finalizar compra con formulario accesible y mostrar confirmación.

## 2. Diseño

- `CartStore` ampliado y documentado en `ADR-0003`.
- `<dialog>` nativo para el drawer, siguiendo la guía `dialog`.
- Formulario con `autocomplete`, `required` y `:user-invalid`, siguiendo
  `autofill-payment-form`, `autofill-address-form` y `required-field-feedback`.

## 3. Implementación

- `core/cart.ts`: líneas agrupadas, persistencia, eventos y suscripciones.
- `core/payment.ts`: proveedor mock por contrato.
- `features/cart/cart-drawer.ts` y `features/checkout/checkout-page.ts`.
- `renderPage()` conecta ambas features; `services.ts` expone instancias compartidas.
- CSS de drawer, resumen, campos y mensajes de error.

## 4. Pruebas

- 39/39 pruebas no-e2e correctas.
- E2E: 5/5 correctas, incluido flujo completo y persistencia tras recarga.
- axe: sin violaciones en drawer y formulario.
- QA detectó y corrigió: nombre accesible del botón de carrito y contador inicial tras recarga.

## 5. Documentación

- `docs/components/cart-drawer.md`, `docs/components/checkout-page.md`,
  `docs/adr/ADR-0003-carrito-y-pago-mock.md` y este registro.

## 6. Deuda

- Sin sincronización entre pestañas (`storage` event) ni backend de carrito.
- El pago es simulado; la pasarela real se incorporará como adaptador en una iteración futura.
