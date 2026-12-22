import { expect, test } from '@playwright/test';

test('el selector de mercado reformatea los precios y persiste la elección', async ({ page }) => {
  await page.goto('/');
  const price = page.locator('.product-card__price').first();
  const before = await price.textContent();

  await page.getByLabel('Mercado / Market').selectOption('mx-MX');

  await expect(page.locator('html')).toHaveAttribute('data-market', 'mx-MX');
  expect(await price.textContent()).not.toBe(before);
  await expect(page.getByLabel('Mercado / Market')).toHaveValue('mx-MX');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-market', 'mx-MX');
});

test('el carrito se sincroniza entre pestañas', async ({ context, page }) => {
  await page.goto('/');
  const second = await context.newPage();
  await second.goto('/');

  await page.getByRole('button', { name: 'Añadir al carrito' }).first().click();

  await expect(second.getByRole('button', { name: /Abrir carrito \(1\)/ })).toBeVisible();
  await second.close();
});
