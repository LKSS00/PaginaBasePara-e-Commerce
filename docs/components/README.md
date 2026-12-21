# Componentes

Cada componente de UI se documenta de forma individual con: propósito, API, estados,
accesibilidad y ejemplo de uso. Esta carpeta constituye el contrato visible del sistema
de diseño de la plantilla.

## Componentes documentados

- [Button](button.md)
- [ProductCard](product-card.md)
- [Breadcrumbs](breadcrumbs.md)
- [SearchForm](search-form.md)

## Convenciones

1. Los componentes son funciones factoría que devuelven elementos DOM nativos.
2. No importan dominio (`core/cart`, `content/`): reciben datos mediante parámetros.
3. Los valores visuales provienen de tokens CSS.
4. Todo componente cuenta con al menos una prueba de render/interacción y verificación axe.
5. Los cambios de API se registran en `CHANGELOG.md`.
