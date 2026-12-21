# Ficha de producto (feature)

## Propósito

Página de detalle de un producto, alimentada por `CatalogProvider`, con galería, precio,
descripción, acción de carrito, diálogo nativo de ampliación y productos relacionados (I4).

## Estructura y comportamiento

- `<h1>` con el título localizado; actualiza la migas de pan activa.
- Galería con imagen principal y botón «Ver detalle» que abre un `<dialog>` modal nativo.
- El diálogo usa `showModal()`/`close()`, `aria-label` con el título y cierre por backdrop.
- Precio formateado con `Intl` según mercado.
- Productos relacionados renderizados con `ProductCard` sin acción redundante.

## Accesibilidad y guías

- Modern Web Guidance: `dialog` (regla 1: overlay que interrumpe), `card`, `responsive-design`.
- Sin `role="dialog"` ni `aria-modal`: el elemento nativo ya los aporta.
- Nombres accesibles en botones e imagen.
- Layout responsive con container query (`@container (min-width: 48rem)`).

## Pruebas asociadas

- `src/features/product/product.test.ts`: detalle, CTA, diálogo, no encontrado, axe y relacionados.
- `tests/e2e/product.spec.ts`: flujo real en navegador.
