# Changelog

Todos los cambios relevantes se documentan aquí siguiendo
[Keep a Changelog](https://keepachangelog.com/es/1.1.0/) y Semantic Versioning.

## [No publicado]

### Añadido

- Selector de mercado en la cabecera con persistencia y recálculo de precios (`Intl`).
- Sincronización del carrito entre pestañas mediante el evento `storage`.
- Licencia MIT (`LICENSE`) y ADR-0004.
- Microinteracciones y revelado suave respetando `prefers-reduced-motion` (transform/opacity, 180–260 ms) y estado activo de navegación.
- Checkout en dos pasos con dirección de entrega y facturación separadas, validación inline traducida, resumen sticky y borrador local de campos no sensibles.
- Catálogo con facetas por categoría, paginación compartible en la URL, galería múltiple y variantes con SKU y precio propio.
- Adaptador `createHttpCatalogProvider` activable con `VITE_CATALOG_URL`, ejemplo `public/data/catalog.json` y estados de error accesibles.
- Workflow de despliegue a GitHub Pages y guía `docs/deploy.md`.

### Corregido

- Etiquetas repetidas de dirección en el checkout y texto del primer campo de facturación.
- Tarjetas del catálogo estables al filtrar, sin imagen comprimida.
- `box-sizing: border-box` y cabecera flexible: sin desbordamiento horizontal, pestañas más cómodas y búsqueda sin recorte.

### Cambiado

- Ancho máximo de contenido ampliado a `92rem` con padding lateral fluido.
- Cambio de tema con fundido suave mediante View Transitions API, respetando `prefers-reduced-motion`.

## [0.1.0] - 2026-12-21

### Añadido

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
