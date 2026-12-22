/**
 * Router mínimo basado en hash. Permite despliegue estático sin configuración de
 * reescrituras y mantiene el historial del navegador.
 */
export type Route =
  | { name: 'home' }
  | {
      name: 'catalog';
      query: string;
      sort: 'featured' | 'price-asc' | 'price-desc';
      categories: string[];
      page: number;
    }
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
    const categories = (params.get('cat') ?? '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    const page = Number.parseInt(params.get('page') ?? '1', 10);
    return {
      name: 'catalog',
      query: params.get('q') ?? '',
      sort: sort === 'price-asc' || sort === 'price-desc' ? sort : 'featured',
      categories,
      page: Number.isFinite(page) && page > 0 ? page : 1,
    };
  }

  if (pathPart.startsWith('/producto/')) {
    const id = decodeURIComponent(pathPart.slice('/producto/'.length));
    return id ? { name: 'product', id } : { name: 'home' };
  }

  if (pathPart === '/checkout') return { name: 'checkout' };
  return { name: 'home' };
}

export function catalogHref(
  query = '',
  sort: SortOption = 'featured',
  categories: string[] = [],
  page = 1,
): string {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (sort !== 'featured') params.set('sort', sort);
  if (categories.length > 0) params.set('cat', [...categories].sort().join(','));
  if (page > 1) params.set('page', String(page));
  const queryString = params.toString();
  return `#/catalogo${queryString ? `?${queryString}` : ''}`;
}

export function productHref(id: string): string {
  return `#/producto/${encodeURIComponent(id)}`;
}
