# Plan de trabajo AIUP

## 1. Metodología

AIUP (Artificial Intelligence Unified Process) es una metodología de desarrollo integrada
principalmente por agentes de IA. Cada incremento atraviesa seis pases:

1. **Orquestación**:specificación del incremento y criterios de aceptación.
2. **Arquitectura**: decisiones, contratos y ADR cuando procede.
3. **Implementación**: código frontend siguiendo Modern Web Guidance.
4. **Pruebas**: tests unitarios, de componente, integración y e2e según corresponda.
5. **Documentación**: TSDoc, documentos formales y registro del incremento.
6. **Revisión**: verificación de estándares, accesibilidad y gates.

El Product Owner humano aprueba el gate de cada fase.

## 2. Fases

| Fase | Nombre       | Entregable principal                           | Estado     |
| ---- | ------------ | ---------------------------------------------- | ---------- |
| 0    | Inception    | Alcance, KPIs y decisiones base                | Completada |
| 1    | Elaboration  | Esqueleto caminante, tooling, core y docs base | Completada |
| 2    | Construction | Shell, catálogo, ficha, carrito y checkout     | Pendiente  |
| 3    | Transition   | Auditoría final, release v0.1.0 y deploy       | Pendiente  |

## 3. Definition of Done

- Criterios de aceptación del incremento cumplidos.
- Tests verdes (incluyendo axe en UI).
- Documentación formal actualizada.
- Sin dependencias prohibidas entre capas.
- Sin regresiones de accesibilidad, responsive o rendimiento.
- Guías de Modern Web Guidance aplicadas y registradas.

## 4. Política de navegador

Se emplean funcionalidades Baseline _Widely Available_ sin fallback. Las funcionalidades
más recientes solo se adoptan con feature detection y degradación elegante, o mediante
decisión explícita registrada en ADR.
