# Breadcrumbs

## Propósito

Indican la posición de la persona en la jerarquía del sitio y permiten volver a los
ancestros. Se implementan con `nav > ol > li > a`, siguiendo la guía `breadcrumbs`
de Modern Web Guidance.

## API

| Opción          | Tipo     | Descripción                                |
| --------------- | -------- | ------------------------------------------ |
| `route`         | `Route`  | Ruta actual, usada para construir la migas |
| `homeLabel`     | `string` | Etiqueta del primer enlace                 |
| `catalogLabel`  | `string` | Etiqueta del nivel catálogo                |
| `productLabel`  | `string` | Etiqueta del nivel producto                |
| `checkoutLabel` | `string` | Etiqueta del nivel checkout                |

## Accesibilidad

- `<nav aria-label="Breadcrumbs">` con lista ordenada (`ol`).
- El último elemento conserva su enlace y expone `aria-current="page"`.
- Los separadores se generan en CSS con `content: '/' / ''`, por lo que no se anuncian.

## Pruebas asociadas

`tests/unit/shell.test.ts` comprueba la estructura, el estado actual y axe.
