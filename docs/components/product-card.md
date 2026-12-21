# ProductCard

## Propósito

Tarjeta de producto para catálogos y listados. Agrupa imagen, título, descripción, precio
y una acción opcional. Está inspirada en la guía `card` de Modern Web Guidance.

## API

| Opción        | Tipo         | Descripción                                        |
| ------------- | ------------ | -------------------------------------------------- |
| `title`       | `string`     | Título del producto (encabezado `h3`)              |
| `description` | `string`     | Descripción corta                                  |
| `price`       | `string`     | Precio ya formateado para el mercado               |
| `image`       | `string`     | Ruta de la imagen                                  |
| `imageAlt`    | `string`     | Texto alternativo                                  |
| `actionLabel` | `string`     | Texto del botón; si es vacío no se renderiza botón |
| `onAdd`       | `() => void` | Opcional; se invoca al pulsar el botón             |

## Estructura

```html
<article class="product-card">
  <img class="product-card__media" … />
  <h3 class="product-card__header">…</h3>
  <p class="product-card__content">…</p>
  <footer class="product-card__footer">
    <span class="product-card__price">…</span>
    <button class="ui-button" data-variant="secondary">…</button>
  </footer>
</article>
```

El orden de fuente es media → cabecera → contenido → pie. No se usan contenedores
intermedios innecesarios.

## Comportamiento visual

- Grid de una columna por defecto.
- El slot exterior (`product-grid__item`) define `container-type: inline-size`.
- Cuando el contenedor supera `26rem`, las tarjetas con imagen pasan a dos columnas
  mediante `@container` y `:has(> img)`.
- La imagen usa `aspect-ratio: 4 / 3` y `object-fit: cover` para reservar espacio y
  evitar CLS.

## Accesibilidad

- Raíz `<article>`, con encabezado semántico.
- Imagen con `alt` descriptivo proporcionado por el llamador.
- Acción independiente como `<button>` nativo, no como falso enlace.
- Sin violaciones axe en el estado estándar (verificado en pruebas).

## Pruebas asociadas

`src/components/components.test.ts` comprueba orden semántico, atributos de imagen,
texto del botón, ausencia de botón cuando `actionLabel` es vacío y accesibilidad.
