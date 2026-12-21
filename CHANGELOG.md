# Changelog

Todos los cambios relevantes se documentan aquí siguiendo
[Keep a Changelog](https://keepachangelog.com/es/1.1.0/) y Semantic Versioning.

## [0.1.0] - 2026-12-21

### Añadido

- Estructura base por capas (`app`, `components`, `content`, `core`, `sections`, `styles`).
- Configuración central de mercados, idiomas, secciones y feature flags.
- Contratos de catálogo, carrito, pagos y analítica.
- Catálogo mock y carrito en memoria con eventos de dominio.
- Componentes `Button` y `ProductCard` con pruebas y documentación.
- Secciones `hero` y `product-grid` montadas mediante `SectionRegistry`.
- Soporte de idioma (es/en), moneda por mercado (EUR/MXN/USD) y tema claro/oscuro.
- Pipeline de CI con formato, lint, tipos, tests unitarios, build y e2e.
- Documentación formal: arquitectura, pruebas, integraciones, i18n, ADR y registro AIUP.

### Notas

- Sin marca definida: tema neutral sustituible mediante tokens.
- Checkout y adaptadores externos quedan para la Fase 2 (AIUP).

[0.1.0]: https://github.com/LKSS00/PaginaBasePara-e-Commerce/releases/tag/v0.1.0
