# ADR-0001: Stack y arquitectura base

- Estado: Aceptado
- Fecha: 2026-12-21
- Participantes: Agentes AIUP (Arquitecto, Frontend, QA, Docs) y Product Owner

## Contexto

Se requiere una plantilla de e-commerce que sirva como punto de partida para múltiples
proyectos, mercados e idiomas, sin una marca definida y con la capacidad de incorporar
nuevas ideas e integraciones sin refactorizar el código existente. Además, el frontend
debe seguir las recomendaciones de `GoogleChrome/modern-web-guidance`.

## Decisión

1. Emplear **Vite + TypeScript (vanilla)** con HTML y CSS nativos. No se adopta un framework
   de componentes en esta fase.
2. Organizar el código en capas (`app`, `sections`, `components`, `core`, `styles`, `content`)
   con dependencias hacia `core`.
3. Usar configuración central, section registry y contratos puertos/adaptadores como
   mecanismos de extensión.
4. Definir theming con tokens CSS y `light-dark()`, sin librerías de estilos.
5. Emplear npm como gestor de paquetes y GitHub Actions para CI.
6. Adoptar Vitest + Testing Library + axe-core + Playwright como stack de pruebas.

## Consecuencias

### Positivas

- Alineación directa con las guías de la plataforma web; las recomendaciones se aplican
  sin adaptaciones propias de un framework.
- Menor superficie de dependencias y mejor rendimiento inicial (9,34 kB de JS en build).
- Portabilidad: la base puede envolverse posteriormente en otra capa (por ejemplo, islas)
  sin reescribir contratos ni componentes.
- Las pruebas y la documentación son obligatorias por diseño del proceso AIUP.

### Negativas / compensaciones

- La composición de páginas y el estado se construyen manualmente; se acepta porque el MVP
  es una plantilla pequeña y el acoplamiento a un framework encarecería futuros cambios.
- La ausencia de framework puede requerir más código explícito en features complejas; se
  mitigará introduciendo `features/` con límites claros en la Fase 2.

## Alternativa descartada

Astro/React (Opción B): descartada porque acopla la plantilla a un modelo de componentes,
routing e hidratación particular, y obliga a traducir las guías de la plataforma a
abstracciones del framework.
