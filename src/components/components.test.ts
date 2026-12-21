import { expectNoA11yViolations } from '../../tests/setup';
import { describe, expect, it, vi } from 'vitest';
import { createButton } from './button';
import { createProductCard } from './product-card';

const baseProps = {
  title: 'Mochila urbana',
  description: 'Material reciclado',
  price: '79,00 €',
  image: './x.svg',
  imageAlt: 'Mochila azul',
  actionLabel: 'Añadir al carrito',
};

describe('createButton', () => {
  it('usa el tipo y variante correctos y responde al click', async () => {
    const onClick = vi.fn();
    const button = createButton({ label: 'Añadir', variant: 'secondary', onClick });
    document.body.append(button);
    expect(button.type).toBe('button');
    expect(button.dataset.variant).toBe('secondary');
    button.click();
    expect(onClick).toHaveBeenCalledOnce();
    await expectNoA11yViolations(button);
  });
});

describe('createProductCard', () => {
  it('mantiene el orden semántico y atributos accesibles de la imagen', async () => {
    const card = createProductCard(baseProps);
    document.body.append(card);

    expect(card.tagName).toBe('ARTICLE');
    const children = Array.from(card.children).map((child) => child.tagName);
    expect(children).toEqual(['IMG', 'H3', 'P', 'FOOTER']);
    expect(card.querySelector('img')).toMatchObject({ alt: baseProps.imageAlt, loading: 'lazy' });
    expect(card.querySelector('img')?.getAttribute('width')).toBe('640');
    expect(card.querySelector('h3')?.textContent).toBe(baseProps.title);
    expect(card.querySelector('footer button')?.textContent).toBe(baseProps.actionLabel);
    await expectNoA11yViolations(card);
  });

  it('permite omitir la acción y no añade controles innecesarios', () => {
    const card = createProductCard({ ...baseProps, actionLabel: '' });
    expect(card.querySelector('button')).toBeNull();
    expect(card.querySelector('footer')?.textContent).toContain(baseProps.price);
  });
});

describe('ProductCard con detalle', () => {
  it('usa un enlace estirado accesible en el título', async () => {
    const card = createProductCard({
      ...baseProps,
      detailHref: '#/producto/mochila-urbana',
      detailLabel: 'Ver detalle: Mochila urbana',
    });
    document.body.append(card);
    const link = card.querySelector('.product-card__link')!;
    expect(link.getAttribute('href')).toBe('#/producto/mochila-urbana');
    expect(link.getAttribute('aria-label')).toContain('Ver detalle');
    await expectNoA11yViolations(card);
  });
});
