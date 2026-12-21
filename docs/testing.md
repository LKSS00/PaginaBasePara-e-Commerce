# Estrategia de pruebas

## 1. Principio

Todo incremento AIUP se considera terminado únicamente cuando sus pruebas pasan y su
documentación está actualizada. Las pruebas verifican comportamiento observable, no
detalles de implementación.

## 2. Stack

| Herramienta         | Uso                                          |
| ------------------- | -------------------------------------------- |
| Vitest              | Ejecutor de tests unitarios y de componentes |
| happy-dom           | DOM simulado para componentes                |
| axe-core            | Verificación automatizada de accesibilidad   |
| Playwright          | Pruebas end-to-end del flujo crítico         |
| ESLint + TypeScript | Verificación estática (calidad y tipos)      |

## 3. Niveles

### Unitarios (`src/**/*.test.ts`)

Cubren lógica pura de `core`: validación de configuración, resolución de mercados,
i18n y formato monetario, catálogo mock, carrito, event-bus y section registry.

### Componentes (`src/components/*.test.ts`)

Verifican para cada componente:

- render y estructura semántica;
- variantes y props;
- interacciones nativas (click, teclado);
- atributos de accesibilidad (`alt`, roles, nombres accesibles);
- ausencia de violaciones axe para el estado principal.

### Integración (`tests/unit/render-page.test.ts`)

Comprueba que la composición respeta la configuración: landmarks, idioma, dirección,
número de secciones y productos, y accesibilidad global del árbol resultante.

### End-to-end (`tests/e2e/`)

Flujo crítico de la portada: carga, presencia de encabezados y adición de un producto.
Playwright inicia el servidor de preview sobre el build de producción.

## 4. Convenciones

- Nombres descriptivos en español: «el carrito suma y emite eventos de dominio».
- Arrange–Act–Assert.
- Sin peticiones de red: catálogo y datos son mocks.
- Las comprobaciones de accesibilidad usan `expectNoA11yViolations` de `tests/setup.ts`.
- Los tests se ubican junto al módulo (`*.test.ts`) o en `tests/unit`.

## 5. Comandos

```bash
npm test          # todos los tests no-e2e
npm run test:e2e  # requiere npx playwright install chromium
npm run lint
npm run typecheck
```

## 6. Estado actual

- 13 pruebas no-e2e en 3 archivos (todas verdes).
- 1 prueba e2e del flujo de portada (verde).
- Verificación axe integrada en componentes y composición de página.
