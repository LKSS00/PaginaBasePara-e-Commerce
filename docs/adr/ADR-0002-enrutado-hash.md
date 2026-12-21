# ADR-0002: Enrutado basado en hash

- Estado: Aceptado
- Fecha: 2026-12-21

## Contexto

La plantilla debe funcionar como sitio estático en GitHub Pages u otros hosts sin
configurar reescrituras de servidor. Se necesitan rutas para portada, catálogo, ficha de
producto y checkout, manteniendo el historial del navegador.

## Decisión

Emplear un router mínimo basado en `location.hash` (`#/`, `#/catalogo`, `#/producto/:id`,
`#/checkout`). `renderPage()` recibe la ruta parseada y un único listener `hashchange`
provoca el rerender.

## Consecuencias

- Positivas: despliegue estático sin configuración; enlaces profundos copiables; sin dependencias.
- Negativas: URLs con `#` menos semánticas que rutas limpias; se mitiga con enlaces internos
  generados por helpers (`catalogHref`, `productHref`).
- El enlace “saltar al contenido” intercepta su evento para no alterar la ruta.

## Alternativa descartada

History API: requiere reescritura a `index.html` en el servidor y añade complejidad sin
beneficio para una plantilla estática.
