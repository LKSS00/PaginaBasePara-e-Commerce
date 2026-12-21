import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import { renderPage } from './app/render-page';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('No se encontró el elemento #app');

renderPage(root);
window.addEventListener('hashchange', () => renderPage(root));
