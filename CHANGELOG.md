# Changelog

Todos los cambios relevantes se documentan aquí siguiendo
[Keep a Changelog](https://keepachangelog.com/es/1.1.0/) y Semantic Versioning.

## [0.1.0] - 2026-12-21

### Añadido

- Microinteracciones y revelado suave respetando `prefers-reduced-motion` (transform/opacity, 180–260 ms).

- Estructura base por capas (`app`, `components`, `content`, `core`, `features`, `sections`, `styles`).
- Configuración central de mercados, idiomas, secciones y feature flags.
- Contratos de catálogo, carrito, pagos y analítica con adaptadores mock.
- Router hash con rutas de portada, catálogo, producto y checkout.
- Shell accesible: navegación, búsqueda, breadcrumbs, footer y tema persistente.
- Catálogo filtrable/ordenable con skeleton accesible y estado vacío.
- Ficha de producto con diálogo nativo y productos relacionados.
- Carrito persistente con cantidades, drawer modal y checkout mock validado.
- Soporte de idioma (es/en), moneda por mercado (EUR/MXN/USD) y tema claro/oscuro.
- Pipeline de CI con formato, lint, tipos, tests unitarios, build y e2e.
- Documentación formal: arquitectura, pruebas, integraciones, i18n, ADR y registro AIUP.

### Notas

- Sin marca definida: tema neutral sustituible mediante tokens.
- Los pagos son simulados; la pasarela real se añadirá como adaptador.

[0.1.0]: https://github.com/LKSS00/PaginaBasePara-e-Commerce/releases/tag/v0.1.0
