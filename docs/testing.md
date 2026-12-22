# Estrategia de pruebas

## 1. Principio

Todo incremento AIUP se considera terminado únicamente cuando sus pruebas pasan y su
documentación está actualizada. Las pruebas verifican comportamiento observable, no
detalles de implementación.

## 2. Stack

| Herramienta         | Uso                                          |
| ------------------- | -------------------------------------------- |
| Vitest              | Ejecutor de tests unitarios y de componentes |
| happy-dom           | DOM simulado para componentes y features     |
| axe-core            | Verificación automatizada de accesibilidad   |
| Playwright          | Pruebas end-to-end del flujo crítico         |
| ESLint + TypeScript | Verificación estática (calidad y tipos)      |

## 3. Niveles

### Unitarios (`src/**/*.test.ts`)

Cubren lógica pura y adaptadores de `core`: configuración, mercados, i18n y formato
monetario, catálogo, carrito, pagos, analítica, event-bus y section registry.

### Componentes (`src/components/*.test.ts`)

Verifican para cada componente:

- render y estructura semántica;
- variantes y props;
- interacciones nativas (click, teclado);
- atributos de accesibilidad (`alt`, roles, nombres accesibles);
- ausencia de violaciones axe para el estado principal.

### Integración (`tests/unit/` y features)

`render-page.test.ts` comprueba landmarks, idioma, dirección y composición por ruta.
Las features incluyen catálogo, producto, carrito y checkout con sus propios tests de
comportamiento y axe.

### End-to-end (`tests/e2e/`)

1. Portada y adición al carrito.
2. Búsqueda → catálogo con migas de pan.
3. Ficha de producto y diálogo de ampliación.
4. Flujo completo: catálogo → carrito → checkout → confirmación.
5. Persistencia del carrito tras recarga.
6. Facetas por categoría y paginación compartible.
7. Galería múltiple y variantes con SKU/precio.
8. Layout responsivo sin desbordamiento, etiquetas de checkout y transición de tema.

Playwright inicia el servidor de preview sobre el build de producción.

## 4. Convenciones

- Nombres descriptivos en español: «el carrito suma y emite eventos de dominio».
- Arrange–Act–Assert.
- Sin peticiones de red: catálogo y pagos son mocks.
- Las comprobaciones de accesibilidad usan `expectNoA11yViolations` de `tests/setup.ts`.
- `beforeEach`/`afterEach` limpian `localStorage` y el DOM para evitar falsos positivos.
- Los tests se ubican junto al módulo (`*.test.ts`) o en `tests/unit`.

## 5. Comandos

```bash
npm test          # todos los tests no-e2e
npm run test:e2e  # requiere npx playwright install chromium
npm run lint
npm run typecheck
```

## 6. Estado actual

- 60 pruebas no-e2e en 10 archivos (todas verdes).
- 13 pruebas e2e del flujo crítico y layout (verdes).
- Verificación axe integrada en componentes, features y composición de página.
