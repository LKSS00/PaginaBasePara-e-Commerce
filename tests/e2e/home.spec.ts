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

test('la búsqueda lleva al catálogo y muestra las migas de pan', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Buscar productos' }).fill('mochila');
  await page.getByRole('button', { name: 'Buscar' }).click();

  await expect(page).toHaveURL(/#\/catalogo\?q=mochila/);
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb).toBeVisible();
  await expect(breadcrumb.getByRole('link', { name: 'Catálogo' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});
