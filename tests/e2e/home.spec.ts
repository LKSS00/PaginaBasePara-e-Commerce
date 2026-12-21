import { expect, test } from '@playwright/test';

test('la portada carga y permite añadir un producto al carrito', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Productos destacados' })).toBeVisible();

  const addButton = page.getByRole('button', { name: 'Añadir al carrito' }).first();
  await expect(addButton).toBeEnabled();
  await addButton.click();
  await expect(page.locator('.product-card__price').first()).toBeVisible();
});
