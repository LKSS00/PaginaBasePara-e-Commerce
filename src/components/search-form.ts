import { catalogHref } from '../app/router';

/** Formulario de búsqueda nativo: type=search, label oculto y enterkeyhint=search. */
export function createSearchForm(options: {
  label: string;
  placeholder: string;
  submitLabel: string;
  value?: string;
}): HTMLFormElement {
  const form = document.createElement('form');
  form.className = 'search-form';
  form.setAttribute('role', 'search');

  const label = document.createElement('label');
  label.className = 'visually-hidden';
  label.htmlFor = 'site-search';
  label.textContent = options.label;

  const input = document.createElement('input');
  input.type = 'search';
  input.id = 'site-search';
  input.name = 'q';
  input.placeholder = options.placeholder;
  input.value = options.value ?? '';
  input.enterKeyHint = 'search';
  input.autocomplete = 'off';

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'ui-button';
  button.dataset.variant = 'secondary';
  button.textContent = options.submitLabel;

  form.append(label, input, button);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    location.hash = catalogHref(input.value.trim());
  });
  return form;
}
