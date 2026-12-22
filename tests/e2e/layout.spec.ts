import { expect, test } from '@playwright/test';

test('la cabecera no desborda y el campo de búsqueda conserva espacio legible', async ({
  page,
}) => {
  for (const width of [1440, 1280, 960, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const metrics = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      searchWidth: Math.round(
        document.querySelector('.search-form input')!.getBoundingClientRect().width,
      ),
    }));
    expect(metrics.overflow, `desbordamiento horizontal a ${width}px`).toBe(false);
    expect(metrics.searchWidth, `búsqueda recortada a ${width}px`).toBeGreaterThanOrEqual(100);
  }
});

test('el cambio de tema usa una transición de fundido y persiste', async ({ page }) => {
  await page.addInitScript(() => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
    const original = doc.startViewTransition?.bind(doc);
    (window as unknown as { __transitions: number }).__transitions = 0;
    if (original) {
      doc.startViewTransition = (cb: () => void) => {
        (window as unknown as { __transitions: number }).__transitions += 1;
        return original(cb);
      };
    }
  });

  await page.goto('/');
  const themeButton = page.getByRole('button', { name: 'Cambiar tema' });
  await themeButton.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(
    await page.evaluate(() => (window as unknown as { __transitions: number }).__transitions),
  ).toBe(1);

  await themeButton.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
