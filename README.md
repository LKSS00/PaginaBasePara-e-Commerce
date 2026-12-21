# Página Base para e-Commerce

Plantilla de partida para proyectos de comercio electrónico. Proporciona una base extensible,
accesible y configurable por mercado e idioma, concebida para incorporar nuevas ideas e
integraciones sin refactorizar el núcleo.

El proyecto se desarrolla mediante **AIUP (Artificial Intelligence Unified Process)**:
los agentes de IA ejecutan el ciclo de especificación, diseño, implementación, pruebas,
documentación y revisión; la persona responsable aprueba cada gate.

Las decisiones de frontend se guían por **Modern Web Guidance** de Google
(`GoogleChrome/modern-web-guidance`): HTML semántico, CSS moderno, APIs nativas,
accesibilidad y rendimiento por defecto.

## Alcance actual (v0.1.0)

- Portada compuesta por secciones registradas (`hero`, `product-grid`).
- Catálogo de ejemplo con tarjetas accesibles y contenido multi-idioma.
- Configuración central de mercados, idiomas, secciones y feature flags.
- Gestor de eventos de dominio y carrito enMemory (sustituible por backend).
- Cambio de tema claro/oscuro y selector de idioma funcional.
- Pruebas unitarias, de componentes, de integración y end-to-end.
- Documentación técnica formal y registro de decisiones (ADR).

> El carrito es una demostración del contrato `CartStore`; checkout, pagos y CMS se
> añadirán en iteraciones posteriores mediante adaptadores.

## Requisitos

- Node.js 22 o superior (se recomienda 22 LTS).
- npm 10 o superior.

## Instalación y ejecución

```bash
npm ci
npm run dev            # servidor de desarrollo
npm test               # unitarias + componentes + integración
npm run test:e2e       # flujo crítico con Playwright (requiere npx playwright install chromium)
npm run lint
npm run typecheck
npm run build
```

## Estructura

```text
src/
  app/          composición de página (renderPage)
  components/   UI reutilizable y agnóstica del dominio
  content/      textos e datos de ejemplo por idioma
  core/         contratos, configuración, i18n, event-bus, catálogo y carrito
  sections/     bloques registrables que componen la portada
  styles/       tokens, base y componentes (capas CSS)
tests/
  setup.ts      utilidad de accesibilidad con axe-core
  unit/         integración de composición de página
  e2e/          flujo crítico con Playwright
docs/           arquitectura, pruebas, integraciones, i18n, ADRs, componentes y registro AIUP
```

## Extensión

Para añadir una sección o una integración, consulte [docs/integrations.md](docs/integrations.md).
El principio rector es: **registrar o implementar un adaptador, nunca editar el núcleo**.

## Documentación

- [Arquitectura](docs/architecture.md)
- [Estrategia de pruebas](docs/testing.md)
- [Guía de integraciones](docs/integrations.md)
- [Internacionalización](docs/i18n.md)
- [Componentes](docs/components/)
- [Registro AIUP](docs/aiup/)
- [Decisiones arquitectónicas](docs/adr/)
- [Contribución](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)

## Licencia

Pendiente de definir. No se distribuye bajo licencia explícita hasta nueva decisión registrada en ADR.
