/**
 * Contratos públicos de la plantilla. Las features dependen de estos tipos, nunca
 * de implementaciones concretas (patrón puertos y adaptadores).
 */

/** Producto de catálogo, con textos localizados y precio expresado en cents. */
export interface Product {
  /** Identificador estable en todas las locales. */
  id: string;
  /** Título por código de idioma (ISO 639-1). */
  title: Record<string, string>;
  /** Descripción corta por código de idioma. */
  description: Record<string, string>;
  /** Precio en la unidad mínima de la moneda del mercado. */
  priceInMinorUnits: number;
  /** Ruta de imagen (placeholder en el MVP). */
  image: string;
  /** Texto alternativo por idioma. */
  imageAlt: Record<string, string>;
}

/** Línea del carrito con cantidad agregada. */
export interface CartLine {
  product: Product;
  quantity: number;
}

/** Configuración de un mercado (país/moneda/región). */
export interface Market {
  code: string;
  currency: string;
  locale: string;
}

/** Configuración de un idioma soportado. */
export interface Locale {
  code: string;
  label: string;
  dir: 'ltr' | 'rtl';
}

/** Configuración global del sitio; se carga desde `site.config.ts`. */
export interface SiteConfig {
  name: string;
  defaultMarket: string;
  defaultLocale: string;
  markets: Market[];
  locales: Locale[];
  /** Secciones de la portada, en orden, con sus propiedades. */
  sections: SectionDefinition[];
  /** Integraciones activadas (permiten añadir capacidades sin tocar el núcleo). */
  features: Record<string, boolean>;
}

/** Definición de una sección en la composición de una página. */
export interface SectionDefinition {
  /** Tipo registrado en el section registry. */
  type: string;
  /** Propiedades pasadas al renderizador de la sección. */
  props: Record<string, unknown>;
}

/** Contrato de acceso al catálogo (sustituible por CMS/API real). */
export interface CatalogProvider {
  listProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
}

/** Contrato de carrito (sustituible por backend). */
export interface CartStore {
  add(product: Product): void;
  remove(productId: string): void;
  setQuantity(productId: string, quantity: number): void;
  clear(): void;
  /** Productos expandidos por cantidad (compatibilidad con la API inicial). */
  items(): Product[];
  /** Líneas agrupadas por producto. */
  lines(): CartLine[];
  total(): number;
  /** Suscripción a cambios de estado; devuelve una función de baja. */
  onChange(listener: () => void): () => void;
}

/** Contrato de proveedor de pagos (mock por defecto). */
export interface PaymentProvider {
  charge(amountInMinorUnits: number, currency: string): Promise<{ ok: boolean; id: string }>;
}

/** Contrato de analítica (sustituible por GA, Plausible, etc.). */
export interface Analytics {
  track(event: string, payload?: Record<string, unknown>): void;
}

/** Eventos de dominio publicados en el event-bus. */
export interface DomainEvents {
  'cart:item-added': { productId: string };
  'cart:changed': { count: number; total: number };
  'checkout:completed': { total: number; currency: string };
}

export type DomainEventName = keyof DomainEvents;
