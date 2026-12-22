# Despliegue

La plantilla genera un sitio estático en `dist/` y no requiere servidor ni reescrituras:
el enrutado usa hash (`#/...`, ADR-0002) y Vite compila con `base: './'` para funcionar
tanto en la raíz de un dominio como en una subruta de GitHub Pages.

## GitHub Pages (automatizado)

1. En el repositorio, abrir **Settings → Pages → Build and deployment**.
2. Seleccionar **Source: GitHub Actions**.
3. Cada push a `main` (o ejecución manual de _Deploy a GitHub Pages_) ejecuta
   `.github/workflows/deploy.yml`: verifica formato, lint, tipos y tests, compila y
   publica `dist/` mediante `actions/deploy-pages`.
4. La URL publicada aparece en **Settings → Pages** y en el resumen del workflow.

No es necesario crear un `CNAME` ni un archivo `.nojekyll`: el artefacto se sirve tal
cual. Para dominio personalizado, configurarlo en **Settings → Pages → Custom domain**.

## Verificación local del build

```bash
npm ci
npm run build
npm run preview
```

Comprobar que cargan los estilos, las imágenes de `public/images/` y las rutas
`#/catalogo`, `#/producto/mochila-urbana` y `#/checkout`.

## Catálogo externo en producción

Si se activa `VITE_CATALOG_URL` (por ejemplo `./data/catalog.json`), definirla como
**Repository variable** en **Settings → Secrets and variables → Actions → Variables** o
en un `.env` local para desarrollo. La ruta debe ser accesible desde el sitio publicado;
se recomienda una ruta relativa al documento (`./data/catalog.json`) para compatibilidad
con subrutas. Si la variable no está definida, se usa el catálogo mock incluido.

## Consideraciones

- El pago y el carrito son locales (simulación); un backend real requiere sustituir los
  adaptadores `CartStore` y `PaymentProvider` y servirlos desde el dominio configurado.
- El workflow de CI (`.github/workflows/ci.yml`) ejecuta además Playwright en cada push;
  el de despliegue se centra en las comprobaciones rápidas y la publicación.
