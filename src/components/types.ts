export type ButtonVariant = 'primary' | 'secondary';

export interface ProductCardOptions {
  title: string;
  description: string;
  price: string;
  image: string;
  imageAlt: string;
  actionLabel: string;
  onAdd?: () => void;
}
