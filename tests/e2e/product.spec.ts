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

test('la galería cambia de vista y las variantes actualizan precio y SKU', async ({ page }) => {
  await page.goto('/#/producto/mochila-urbana');

  const thumbs = page.locator('.product-gallery__thumb');
  await expect(thumbs).toHaveCount(2);
  await thumbs.nth(1).click();
  await expect(thumbs.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.product-gallery__main')).toHaveAttribute(
    'src',
    /producto-1-detalle\.svg/,
  );

  await expect(page.locator('.product-details__sku')).toContainText('PBE-MOCH-S');
  await page.getByLabel('Variante').selectOption('m');
  await expect(page.locator('.product-details__price')).toContainText('89');
  await expect(page.locator('.product-details__sku')).toContainText('PBE-MOCH-M');

  await page.getByRole('button', { name: 'Añadir al carrito' }).click();
  await page.getByRole('button', { name: /Abrir carrito/ }).click();
  await expect(page.getByRole('dialog', { name: 'Tu carrito' })).toContainText('Talla M');
});
