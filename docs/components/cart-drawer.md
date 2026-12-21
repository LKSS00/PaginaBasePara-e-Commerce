# Carrito (feature)

## Propósito

Drawer modal del carrito que muestra líneas agrupadas, permite ajustar cantidades y accede
al checkout. Implementado con `<dialog>` nativo siguiendo la guía `dialog` de Modern Web
Guidance (regla 1: interrumpe la interacción).

## API

| Opción   | Tipo                          | Descripción                        |
| -------- | ----------------------------- | ---------------------------------- |
| `cart`   | `CartStore`                   | Store por contrato (local/backend) |
| `market` | `Market`                      | Moneda y locale para importes      |
| `locale` | `string`                      | Idioma de títulos                  |
| `t`      | `(key: MessageKey) => string` | Traductor                          |

`createCartUI()` devuelve `{ button, dialog }`: el botón se coloca en la cabecera y el
diálogo se monta una sola vez por render de página.

## Estado y eventos

- `cart.onChange()` actualiza el contador del botón y, si el diálogo está abierto, su contenido.
- El store publica `cart:changed` en el event-bus para analítica/integraciones.
- Las suscripciones anteriores se cancelan al crear una nueva UI (evita fugas en rerenders).
- El carrito persiste en `localStorage` con clave `pbe-cart` y degradación segura.

## Accesibilidad

- `<dialog aria-label="Tu carrito">` con `showModal()`; cierre con botón, `Esc` y backdrop.
- Controles de cantidad con nombres accesibles descriptivos.
- `<output>` para la cantidad; estado vacío con texto visible.
- axe verificado en el diálogo abierto.

## Pruebas asociadas

`src/features/cart/cart.test.ts` y `tests/e2e/checkout.spec.ts` (flujo y persistencia).
