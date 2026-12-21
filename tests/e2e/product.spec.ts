import { expect, test } from '@playwright/test';

test('la ficha de producto muestra detalle, precio y diálogo de ampliación', async ({ page }) => {
  await page.goto('/#/producto/mochila-urbana');

  await expect(page.getByRole('heading', { level: 1, name: 'Mochila urbana' })).toBeVisible();
  await expect(page.locator('.product-details__price')).toContainText('79');
  await expect(page.getByRole('heading', { name: 'Productos relacionados' })).toBeVisible();

  const zoom = page.getByRole('button', { name: /Ver detalle: Mochila urbana/ });
  await zoom.click();
  const dialog = page.locator('dialog.product-dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Cerrar' }).click();
  await expect(dialog).toBeHidden();
});
