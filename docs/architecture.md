# Arquitectura

## 1. Propósito

La plantilla separa la composición de páginas de la lógica de dominio y de la UI reutilizable.
El objetivo es que una nueva idea (sección, integración, proveedor o mercado) se incorpore mediante
configuración, registro o adaptadores, sin modificar los módulos estables.

## 2. Capas y reglas de dependencia

```text
app/ ──▶ sections/ ──▶ features/ (futuro) ──▶ components/ ──▶ core/
                                                   │
                                                   └──▶ styles/, content/
```

La dependencia apota siempre hacia el interior (`core` no importa de capas superiores).

| Capa          | Responsabilidad                                                | No debe                                   |
| ------------- | -------------------------------------------------------------- | ----------------------------------------- |
| `app/`        | Ensamblar la página a partir de configuración                  | Contener lógica de dominio                |
| `sections/`   | Bloques visibles de una página                                 | Definir contratos globales                |
| `components/` | UI atómica, estados y eventos nativos                          | Importar dominio (`core/cart`, `content`) |
| `core/`       | Contratos, config, i18n, registry, event-bus, adaptadores base | Conocer páginas concretas                 |
| `styles/`     | Tokens y sistema visual                                        | Hardcodear colores en componentes         |
| `content/`    | Datos y copys por idioma                                       | Contener comportamiento                   |

> En la versión 0.1.0 las features aún están representadas por módulos de `core` + secciones.
> La carpeta `features/` se introduce en la Fase 2 cuando se implementen catálogo, carrito y
> checkout con estado propio.

## 3. Mecanismos de extensión

### 3.1 Configuración central

`src/site.config.ts` declara mercados, idiomas, secciones y feature flags. `renderPage()` valida
la configuración y compone el DOM a partir de `config.sections`.

### 3.2 Section registry

`SectionRegistry` asocia un `type` con un renderizador. Una sección nueva se añade con
`registry.register('mi-seccion', renderer)`; las secciones existentes no se modifican.

### 3.3 Puertos y adaptadores

Los contratos en `core/contracts.ts` definen `CatalogProvider`, `CartStore`,
`PaymentProvider` y `Analytics`. Las implementaciones iniciales son `mock/local`.
Sustituir un proveedor implica crear un adaptador que cumpla el contrato y cambiar su
instanciación, sin alterar la UI.

### 3.4 Eventos de dominio

`EventBus` publica eventos tipados (`cart:item-added`, `checkout:completed`). La analítica
y las integraciones se suscriben sin introducir dependencias directas entre features.

### 3.5 Contrato de producto extensible

`Product` admite campos opcionales `category`, `images` y `variants` (`ProductVariant` con
`sku`, etiquetas localizadas y precio opcional). Las features los consumen con degradación
segura, de modo que un catálogo simple sigue funcionando sin ellos.

### 3.6 Theming

`styles/tokens.css` define tokens en tres niveles (literal, semántico y de UI) con
`light-dark()` y `color-scheme`. Una nueva marca se aplica sobreescribiendo tokens
(`[data-theme='brand']`), no componentes.

## 4. Flujo de datos (versión actual)

1. `main.ts` importa estilos y llama a `renderPage(root)`.
2. `renderPage()` valida configuración, fija `lang/dir/data-market` y prepara textos.
3. El registry renderiza cada sección en orden.
4. `product-grid` construye tarjetas con datos de `content/products.ts` y precios `Intl`.
5. El botón de cada tarjeta invoca `cart.add()`; el evento resultante se publica en el bus.

## 5. Decisiones de frontend

- HTML semántico y controles nativos (`button`, `select`, `a`, `article`).
- CSS con capas explícitas: `reset < base < theme < components < utilities`.
- Grid con `repeat(auto-fit, minmax(...))` y container queries a nivel de tarjeta.
- `aspect-ratio` en imágenes para evitar CLS; `clamp()` para tipografía fluida.
- `prefers-reduced-motion` y `:focus-visible` desde la base.
- Sin dependencias de UI; solo APIs de la plataforma.

Estas decisiones provienen de las guías `css`, `css-layout`, `card` y `responsive-design`
de Modern Web Guidance, consultadas antes de la implementación.

## 6. Motion

- Animaciones breves (150–300 ms) y con propósito: hover/foco, entrada de secciones y
  transición de apertura de diálogos.
- Solo se animan `transform` y `opacity` (propiedades compositor-friendly).
- Easing natural (`cubic-bezier(0.2, 0.8, 0.2, 1)` / ease-out) definido en tokens.
- `prefers-reduced-motion: reduce` desactiva animaciones/transiciones y mantiene estados visibles.
- No se anima layout (`width/height/margin`) ni se aplican efectos decorativos continuos.
- El cambio de tema usa View Transitions API (`toggleThemeAnimated`): fundido de snapshots por
  `opacity` (`--motion-base`), sin transiciones de color ni salto brusco, y con degradación
  instantánea si el navegador no la soporta o hay `prefers-reduced-motion: reduce`.
