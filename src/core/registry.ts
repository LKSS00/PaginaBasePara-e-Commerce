import type { SectionDefinition } from './contracts';

/** Renderizador de una sección: recibe props y devuelve un elemento DOM. */
export type SectionRenderer = (props: Record<string, unknown>) => HTMLElement;

/**
 * Registro de secciones. Añadir una sección nueva no requiere modificar este archivo ni las
 * secciones existentes: basta con registrar un renderer con un tipo único.
 */
export class SectionRegistry {
  private readonly renderers = new Map<string, SectionRenderer>();

  register(type: string, renderer: SectionRenderer): void {
    if (this.renderers.has(type)) {
      throw new Error(`Ya existe un renderer para la sección "${type}"`);
    }
    this.renderers.set(type, renderer);
  }

  render(section: SectionDefinition): HTMLElement {
    const renderer = this.renderers.get(section.type);
    if (!renderer) {
      throw new Error(`Sección "${section.type}" no registrada`);
    }
    return renderer(section.props);
  }

  has(type: string): boolean {
    return this.renderers.has(type);
  }
}
