/**
 * Router mínimo basado en hash. Permite despliegue estático sin configuración de
 * reescrituras y mantiene el historial del navegador.
 */
export type Route =
  | { name: 'home' }
  | { name: 'catalog'; query: string; sort: 'featured' | 'price-asc' | 'price-desc' }
  | { name: 'product'; id: string }
  | { name: 'checkout' };

export type SortOption = Extract<Route, { name: 'catalog' }>['sort'];

export function parseRoute(hash: string): Route {
  const raw = hash.replace(/^#/, '') || '/';
  const [pathPart = '/', queryString = ''] = raw.split('?');
  const params = new URLSearchParams(queryString);

  if (pathPart === '/' || pathPart === '') return { name: 'home' };

  if (pathPart === '/catalogo') {
    const sort = params.get('sort');
    return {
      name: 'catalog',
      query: params.get('q') ?? '',
      sort: sort === 'price-asc' || sort === 'price-desc' ? sort : 'featured',
    };
  }

  if (pathPart.startsWith('/producto/')) {
    const id = decodeURIComponent(pathPart.slice('/producto/'.length));
    return id ? { name: 'product', id } : { name: 'home' };
  }

  if (pathPart === '/checkout') return { name: 'checkout' };
  return { name: 'home' };
}

export function catalogHref(query = '', sort: SortOption = 'featured'): string {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (sort !== 'featured') params.set('sort', sort);
  const queryString = params.toString();
  return `#/catalogo${queryString ? `?${queryString}` : ''}`;
}

export function productHref(id: string): string {
  return `#/producto/${encodeURIComponent(id)}`;
}
