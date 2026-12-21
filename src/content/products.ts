import type { Product } from '../core/contracts';

/** Datos de ejemplo multi-idioma, desacoplados de la UI y del catálogo real. */
export const products: Product[] = [
  {
    id: 'mochila-urbana',
    title: { es: 'Mochila urbana', en: 'City backpack' },
    description: {
      es: 'Compartimentos organizados y material reciclado.',
      en: 'Organized compartments and recycled fabric.',
    },
    priceInMinorUnits: 7900,
    image: './images/producto-1.svg',
    imageAlt: { es: 'Mochila urbana de color azul', en: 'Blue city backpack' },
  },
  {
    id: 'lampara-escritorio',
    title: { es: 'Lámpara de escritorio', en: 'Desk lamp' },
    description: {
      es: 'Luz cálida regulable con diseño plegable.',
      en: 'Adjustable warm light with a foldable design.',
    },
    priceInMinorUnits: 4500,
    image: './images/producto-2.svg',
    imageAlt: { es: 'Lámpara de escritorio encendida', en: 'Lit desk lamp' },
  },
  {
    id: 'cuaderno-a5',
    title: { es: 'Cuaderno A5', en: 'A5 notebook' },
    description: {
      es: 'Papel reciclado y encuadernación rayada.',
      en: 'Recycled paper and stitched binding.',
    },
    priceInMinorUnits: 1200,
    image: './images/producto-3.svg',
    imageAlt: { es: 'Cuaderno A5 sobre una mesa', en: 'A5 notebook on a table' },
  },
];
