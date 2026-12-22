import { expect, test } from '@playwright/test';

test('el catálogo pagina y filtra por categorías con enlaces compartibles', async ({ page }) => {
  await page.goto('/#/catalogo');

  await expect(page.locator('.product-grid__item')).toHaveCount(4);
  await expect(page.locator('.catalog-count')).toHaveText('6 productos');
  await expect(page.getByRole('navigation', { name: 'Paginación' })).toContainText('1 de 2');

  await page.getByRole('link', { name: 'Siguiente' }).click();
  await expect(page).toHaveURL(/#\/catalogo\?page=2/);
  await expect(page.locator('.product-grid__item')).toHaveCount(2);
  await expect(page.getByRole('navigation', { name: 'Paginación' })).toContainText('2 de 2');

  await page.getByLabel('Iluminación').check();
  await expect(page).toHaveURL(/cat=iluminacion/);
  await expect(page.locator('.product-grid__item')).toHaveCount(2);
  await expect(page.locator('.catalog-count')).toHaveText('2 productos');

  await page.getByRole('link', { name: 'Quitar filtros' }).click();
  await expect(page.locator('.product-grid__item')).toHaveCount(4);
  await expect(page.locator('.catalog-count')).toHaveText('6 productos');
});
