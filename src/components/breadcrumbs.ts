import type { Route } from '../app/router';
import { catalogHref } from '../app/router';

interface Crumb {
  label: string;
  href?: string;
}

/** Migas de pan siguiendo Modern Web Guidance: nav > ol > li > a con aria-current. */
export function createBreadcrumbs(options: {
  route: Route;
  homeLabel: string;
  catalogLabel: string;
  productLabel: string;
  checkoutLabel: string;
}): HTMLElement {
  const { route, homeLabel, catalogLabel, productLabel, checkoutLabel } = options;
  const crumbs: Crumb[] = [{ label: homeLabel, href: '#/' }];

  if (route.name === 'catalog') crumbs.push({ label: catalogLabel });
  if (route.name === 'product') {
    crumbs.push({ label: catalogLabel, href: catalogHref() }, { label: productLabel });
  }
  if (route.name === 'checkout') crumbs.push({ label: checkoutLabel });

  const nav = document.createElement('nav');
  nav.className = 'breadcrumbs';
  nav.setAttribute('aria-label', 'Breadcrumbs');

  const list = document.createElement('ol');
  crumbs.forEach((crumb, index) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = crumb.href ?? (index === crumbs.length - 1 ? location.hash || '#/' : '#/');
    link.textContent = crumb.label;
    if (index === crumbs.length - 1) link.setAttribute('aria-current', 'page');
    item.append(link);
    list.append(item);
  });

  nav.append(list);
  return nav;
}
