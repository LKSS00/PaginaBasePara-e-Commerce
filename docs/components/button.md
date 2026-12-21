# Button

## Propósito

Botón nativo reutilizable para acciones de la plantilla. No contiene lógica de negocio:
solo define apariencia, tipo HTML y la conexión opcional a un manejador de evento.

## API

| Opción    | Tipo                       | Obligatoria                | Descripción                      |
| --------- | -------------------------- | -------------------------- | -------------------------------- |
| `label`   | `string`                   | Sí                         | Texto visible y nombre accesible |
| `variant` | `'primary' \| 'secondary'` | No (por defecto `primary`) | Variante visual                  |
| `type`    | `'button' \| 'submit'`     | No (por defecto `button`)  | Tipo nativo del botón            |
| `onClick` | `() => void`               | No                         | Manejador del evento click       |

## Estados

- Habilitado (por defecto).
- Deshabilitado: opacidad reducida y cursor `not-allowed` (cuando se aplica `disabled`).
- Hover: cambio sutil de brillo, solo si no está deshabilitado.
- Foco: anillo visible mediante `:focus-visible`.

## Accesibilidad

- Se utiliza `<button>`, por lo que es operable con teclado y tareas por defecto.
- El nombre accesible equivale al texto visible.
- El foco nunca se elimina sin alternativa visual.

## Ejemplo

```ts
const button = createButton({
  label: 'Añadir al carrito',
  variant: 'secondary',
  onClick: () => cart.add(product),
});
```

## Pruebas asociadas

`src/components/components.test.ts` verifica tipo, variante, click y ausencia de
violaciones de accesibilidad.
