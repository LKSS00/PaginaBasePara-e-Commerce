# Checkout mock (feature)

## Propósito

Formulario de finalización de compra de demostración. No procesa pagos reales: valida con
APIs nativas y usa un `PaymentProvider` mock sustituible.

## Guías aplicadas

Modern Web Guidance `autofill-payment-form`, `autofill-address-form`,
`required-field-feedback` y `validate-input-after-interaction`:

- Etiquetas `<label for>` asociadas a cada control.
- `autocomplete` (`name`, `email`, `street-address`, `cc-number`, `cc-exp`, `cc-csc`) e
  `inputmode="numeric"` en tarjeta y CSC.
- Pista de formato «MM/AA» sobre el campo mediante `aria-describedby`.
- `required` + `:user-invalid`: el error aparece solo tras interacción o envío, nunca al cargar.
- Sin enmascaramiento del CSC y sin JavaScript para validación de formato.

## Flujo

1. El resumen muestra líneas y total del carrito.
2. `form.reportValidity()` bloquea envíos inválidos con UI nativa.
3. `PaymentProvider.charge()` resuelve el cobro simulado.
4. Éxito: `checkout:completed` en el bus, carrito vaciado y mensaje `role="status"`.
5. Error: mensaje visible con `role="status"` fuera de la región oculta.

## Sustitución

Cambiar `paymentProvider` en `src/app/services.ts` por un adaptador real; la UI no cambia.

## Pruebas asociadas

`src/features/checkout/checkout.test.ts` y `tests/e2e/checkout.spec.ts`.
