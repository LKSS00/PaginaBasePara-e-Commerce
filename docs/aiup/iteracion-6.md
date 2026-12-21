# Registro de iteración 6 — I6 Integraciones y documentación

- Fecha: 2026-12-21
- Estado: Completada
- Alcance: adaptadores de ejemplo, analítica por eventos y guía práctica

## 1. Especificación

Cerrar la guía de extensiones con ejemplos ejecutables de adaptadores y analítica, sin
modificar features ni el núcleo.

## 2. Diseño

`createDomainAnalytics()` implementa `Analytics` sobre un sink inyectable y
`attachAnalytics()` conecta los eventos tipados del bus sin importar las features.

## 3. Implementación y pruebas

- `src/core/analytics.ts` y `src/core/analytics.test.ts` (envío y baja).
- `docs/integrations.md` actualizada con el mapa de contratos y ejemplo de analítica.

## 4. Resultado

MVP completo: todas las features del alcance (home, catálogo, ficha, carrito y checkout)
están implementadas, probadas y documentadas. Se procede a la Fase 3 (Transition).
