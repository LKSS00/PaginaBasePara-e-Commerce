import type { Product } from '../core/contracts';

/** Datos de ejemplo multi-idioma, desacoplados de la UI y del catálogo real. */
export const products: Product[] = [
  {
    id: 'mochila-urbana',
    category: 'accesorios',
    title: { es: 'Mochila urbana', en: 'City backpack' },
    description: {
      es: 'Compartimentos organizados y material reciclado.',
      en: 'Organized compartments and recycled fabric.',
    },
    priceInMinorUnits: 7900,
    image: './images/producto-1.svg',
    imageAlt: { es: 'Mochila urbana de color azul', en: 'Blue city backpack' },
    images: [
      {
        src: './images/producto-1-detalle.svg',
        alt: {
          es: 'Detalle de los compartimentos de la mochila',
          en: 'Backpack compartments close-up',
        },
      },
    ],
    variants: [
      { id: 's', sku: 'PBE-MOCH-S', label: { es: 'Talla S', en: 'Size S' } },
      {
        id: 'm',
        sku: 'PBE-MOCH-M',
        label: { es: 'Talla M', en: 'Size M' },
        priceInMinorUnits: 8900,
      },
      {
        id: 'l',
        sku: 'PBE-MOCH-L',
        label: { es: 'Talla L', en: 'Size L' },
        priceInMinorUnits: 9900,
      },
    ],
  },
  {
    id: 'lampara-escritorio',
    category: 'iluminacion',
    title: { es: 'Lámpara de escritorio', en: 'Desk lamp' },
    description: {
      es: 'Luz cálida regulable con diseño plegable.',
      en: 'Adjustable warm light with a foldable design.',
    },
    priceInMinorUnits: 4500,
    image: './images/producto-2.svg',
    imageAlt: { es: 'Lámpara de escritorio encendida', en: 'Lit desk lamp' },
    images: [
      {
        src: './images/producto-2-detalle.svg',
        alt: { es: 'Detalle del pantallón de la lámpara', en: 'Desk lamp shade close-up' },
      },
    ],
    variants: [
      { id: 'blanco', sku: 'PBE-LAMP-BL', label: { es: 'Blanco', en: 'White' } },
      {
        id: 'negro',
        sku: 'PBE-LAMP-NE',
        label: { es: 'Negro', en: 'Black' },
        priceInMinorUnits: 4800,
      },
    ],
  },
  {
    id: 'cuaderno-a5',
    category: 'papeleria',
    title: { es: 'Cuaderno A5', en: 'A5 notebook' },
    description: {
      es: 'Papel reciclado y encuadernación rayada.',
      en: 'Recycled paper and stitched binding.',
    },
    priceInMinorUnits: 1200,
    image: './images/producto-3.svg',
    imageAlt: { es: 'Cuaderno A5 sobre una mesa', en: 'A5 notebook on a table' },
    images: [
      {
        src: './images/producto-3-detalle.svg',
        alt: { es: 'Páginas interiores del cuaderno', en: 'Notebook inner pages' },
      },
    ],
    variants: [
      { id: 'azul', sku: 'PBE-CUAD-AZ', label: { es: 'Tapa azul', en: 'Blue cover' } },
      {
        id: 'negro',
        sku: 'PBE-CUAD-NE',
        label: { es: 'Tapa negra', en: 'Black cover' },
        priceInMinorUnits: 1400,
      },
    ],
  },
  {
    id: 'bolsa-portatil',
    category: 'accesorios',
    title: { es: 'Bolsa para portátil', en: 'Laptop sleeve' },
    description: {
      es: 'Interior acolchado y cierre resistente al agua.',
      en: 'Padded lining and water-resistant zipper.',
    },
    priceInMinorUnits: 5900,
    image: './images/producto-4.svg',
    imageAlt: { es: 'Bolsa morada para portátil', en: 'Purple laptop sleeve' },
  },
  {
    id: 'feston-led',
    category: 'iluminacion',
    title: { es: 'Festón LED', en: 'LED string lights' },
    description: {
      es: 'Luz cálida de bajo consumo para interiores y exteriores.',
      en: 'Low-consumption warm light for indoor and outdoor use.',
    },
    priceInMinorUnits: 2400,
    image: './images/producto-5.svg',
    imageAlt: { es: 'Festón LED encendido', en: 'Lit LED string lights' },
  },
  {
    id: 'set-boligrafos',
    category: 'papeleria',
    title: { es: 'Set de bolígrafos', en: 'Pen set' },
    description: {
      es: 'Tres colores con tinta de secado rápido.',
      en: 'Three colours with quick-drying ink.',
    },
    priceInMinorUnits: 900,
    image: './images/producto-6.svg',
    imageAlt: { es: 'Tres bolígrafos de colores', en: 'Three coloured pens' },
  },
];
