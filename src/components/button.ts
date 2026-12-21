import type { ButtonVariant } from './types';

/**
 * Botón nativo reutilizable. No gestiona estado de dominio: solo propósito visual
 * y accesibilidad (tipado de atributos nativos).
 */
export function createButton(options: {
  label: string;
  variant?: ButtonVariant;
  type?: 'button' | 'submit';
  onClick?: () => void;
}): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = options.type ?? 'button';
  button.className = 'ui-button';
  button.dataset.variant = options.variant ?? 'primary';
  button.textContent = options.label;
  if (options.onClick) button.addEventListener('click', options.onClick);
  return button;
}
