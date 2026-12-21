export type ButtonVariant = 'primary' | 'secondary';

export interface ProductCardOptions {
  title: string;
  description: string;
  price: string;
  image: string;
  imageAlt: string;
  actionLabel: string;
  /** Enlace opcional al detalle; se usa con el patrón de link estirado. */
  detailHref?: string;
  detailLabel?: string;
  onAdd?: () => void;
}
