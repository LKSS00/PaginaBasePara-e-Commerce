# Registro de iteración 7 — Mercado en UI y sincronización

- Fecha: 2026-12-22
- Estado: Completada
- Alcance: selector de mercado, persistencia de preferencias y sincronización entre pestañas

## 1. Especificación

Hacer visible la capacidad multi-mercado en la interfaz y completar la persistencia del
carrito más allá de una sola pestaña.

## 2. Diseño

- Preferencias locales en `src/app/preferences.ts` (tema y mercado) con degradación segura.
- El selector de mercado reutiliza `resolveMarket()` y `formatPrice()`; no duplica lógica.
- El carrito escucha el evento `storage` y refresca solo el estado local desde `localStorage`.
- Guías Modern Web Guidance aplicadas: `forms` (controles nativos) y `localization`/Intl.

## 3. Implementación

- Cabecera con selector `Mercado / Market` y persistencia de elección.
- `cart.ts` sincroniza líneas entre pestañas mediante `StorageEvent`.
- Licencia MIT añadida y documentación actualizada.

## 4. Pruebas

- 44/44 pruebas no-e2e correctas.
- 7/7 pruebas e2e correctas (mercado persistente y sincronización entre pestañas).
- Sin regresiones de formato, lint, tipos ni build.

## 5. Documentación

- `ADR-0004-licencia-mit.md`, actualización de README/i18n/integrations/backlog y este registro.
