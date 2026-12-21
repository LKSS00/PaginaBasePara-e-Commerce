# SearchForm

## Propósito

Formulario de búsqueda del Shell. Envía el término a la ruta `#/catalogo` mediante el router.

## API

| Opción        | Tipo     | Descripción                                     |
| ------------- | -------- | ----------------------------------------------- |
| `label`       | `string` | Etiqueta oculta del campo                       |
| `placeholder` | `string` | Pista visible opcional                          |
| `submitLabel` | `string` | Texto del botón de envío                        |
| `value`       | `string` | Valor inicial (por ejemplo, la consulta activa) |

## Accesibilidad

- `<form role="search">` con `<label>` asociado al input.
- `input type="search"` y `enterkeyhint="search"`.
- Botón nativo `type="submit"` con texto descriptivo.

## Comportamiento

El envío previene la recarga, normaliza el término y asigna `location.hash` con
`catalogHref(query)`. El listener `hashchange` del punto de entrada vuelve a renderizar la página.

## Pruebas asociadas

`tests/unit/shell.test.ts` verifica la navegación; `tests/e2e/home.spec.ts` comprueba
el flujo completo en el navegador.
