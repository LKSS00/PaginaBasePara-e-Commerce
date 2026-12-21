import { expectNoA11yViolations } from '../setup';
import { describe, expect, it } from 'vitest';
import { renderPage } from '../../src/app/render-page';
import { siteConfig } from '../../src/site.config';

describe('renderPage', () => {
  it('compone la portada desde la configuración y añade landmarks accesibles', async () => {
    const root = document.createElement('div');
    document.body.append(root);

    renderPage(root, siteConfig);

    expect(document.documentElement.lang).toBe('es');
    expect(document.documentElement.dir).toBe('ltr');
    expect(root.querySelector('header')).not.toBeNull();
    expect(root.querySelector('main#contenido')).not.toBeNull();
    expect(root.querySelector('footer')).not.toBeNull();
    expect(root.querySelectorAll('.product-grid__item')).toHaveLength(3);
    expect(root.querySelector('.hero h1')?.textContent).toContain('base lista');
    expect(root.querySelector('.skip-link')?.getAttribute('href')).toBe('#contenido');
    await expectNoA11yViolations(root);
  });

  it('respeta un número distinto de productos desde props de sección', () => {
    const root = document.createElement('div');
    document.body.append(root);
    renderPage(root, {
      ...siteConfig,
      sections: [
        { type: 'hero', props: {} },
        { type: 'product-grid', props: { limit: 1 } },
      ],
    });
    expect(root.querySelectorAll('.product-grid__item')).toHaveLength(1);
  });
});
