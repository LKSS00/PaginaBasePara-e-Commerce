# Registro de iteración 12 — Despliegue en GitHub Pages

- Fecha: 2026-12-22
- Estado: Completada
- Alcance: workflow de publicación estática y documentación de despliegue

## 1. Especificación

Publicar el build de producción de forma reproducible en GitHub Pages sin configuración
de servidor ni reescrituras, manteniendo los quality gates del proyecto.

## 2. Diseño

- `.github/workflows/deploy.yml` se activa en push a `main` y manualmente
  (`workflow_dispatch`), con permisos mínimos `pages: write` / `id-token: write`.
- Reutiliza `base: './'` y el enrutado hash (ADR-0002), por lo que funciona en
  subrutas sin `CNAME` ni `.nojekyll`.
- La verificación previa ejecuta `format:check`, `lint`, `typecheck`, `npm test` y
  `npm run build` antes de subir `dist/` como artefacto de Pages.
- `VITE_CATALOG_URL` se documenta como variable de repositorio con ruta relativa.

## 3. Implementación

- Workflow `.github/workflows/deploy.yml` y guía `docs/deploy.md`.
- Enlace en `README.md`, ajuste de `.env.example` y `docs/integrations.md` a rutas relativas.

## 4. Pruebas

- Sin cambios de código de aplicación: se verifica la suite completa sin regresiones
  (`format:check`, `lint`, `typecheck`, 58/58 unitarias, `build`, 10/10 e2e).
- Validación YAML del workflow mediante parser estándar.

## 5. Documentación

- `CHANGELOG.md`, `docs/deploy.md`, `README.md`, `docs/aiup/backlog.md` y este registro.
