import { expect } from 'vitest';
import * as axe from 'axe-core';

/** Verifica accesibilidad automatizada con axe-core para un árbol/elemento dado. */
export async function expectNoA11yViolations(element: HTMLElement): Promise<void> {
  const results = await axe.run(element);
  expect(
    results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.map((node) => node.html),
    })),
  ).toEqual([]);
}
