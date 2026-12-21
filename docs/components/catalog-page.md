# Catálogo (feature)

## Propósito

Página de catálogo con proveedor por contrato, filtro por texto, orden por precio y estados
accesibles de carga y vacío. Forma parte de la Fase 2 (I3).

## API

| Opción     | Tipo                          | Descripción                                   |
| ---------- | ----------------------------- | --------------------------------------------- |
| `provider` | `CatalogProvider`             | Fuente de datos (mock actual, CMS/API futuro) |
| `query`    | `string`                      | Término de búsqueda activo                    |
| `sort`     | `SortOption`                  | `featured`, `price-asc` o `price-desc`        |
| `locale`   | `string`                      | Idioma para resolver textos                   |
| `market`   | `Market`                      | Mercado para formatear precios                |
| `t`        | `(key: MessageKey) => string` | Traductor                                     |
| `onAdd`    | `(product: Product) => void`  | Acción del carrito                            |

## Comportamiento

- `filterProducts()` es una función pura: normaliza acentos y mayúsculas, filtra sobre
  todos los idiomas del producto y ordena sin mutar la entrada.
- Durante la carga, el grid mantiene las tarjetas reales con `aria-busy="true"`,
  `aria-hidden="true"` e `inert`; el skeleton aplica estilos a esos mismos elementos.
- `role="status"` anuncia la carga. Sin resultados, se muestra un estado vacío accesible.
- El título usa patrón de enlace estirado: `a.product-card__link::after` cubre la tarjeta
  y los controles conservan `z-index` para seguir siendo operables.

## Accesibilidad y guías

- Modern Web Guidance: `skeleton`, `card`, `css-layout`, `responsive-design`.
- El skeleton respeta `prefers-reduced-motion` y `forced-colors`.
- Sin violaciones axe en la página completa (ver tests de composición).

## Pruebas asociadas

- `src/features/catalog/catalog.test.ts`: filtro, orden, skeleton, estado vacío y detalle.
- `src/components/components.test.ts`: enlace estirado.
- `tests/e2e/home.spec.ts`: búsqueda → catálogo.
