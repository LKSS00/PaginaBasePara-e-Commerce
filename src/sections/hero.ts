import { createButton } from '../components/button';
import type { SectionRenderer } from '../core/registry';

/** Sección de portada: composición de componentes, sin lógica de dominio. */
export const renderHero: SectionRenderer = () => {
  const section = document.createElement('section');
  section.className = 'hero';
  section.dataset.reveal = 'true';

  const heading = document.createElement('h1');
  heading.textContent = document.documentElement.dataset.heroTitle ?? '';

  const description = document.createElement('p');
  description.textContent = document.documentElement.dataset.heroDescription ?? '';

  const action = createButton({
    label: document.documentElement.dataset.heroAction ?? '',
    onClick: () => {
      location.hash = '#/catalogo';
    },
  });

  section.append(heading, description, action);
  return section;
};
