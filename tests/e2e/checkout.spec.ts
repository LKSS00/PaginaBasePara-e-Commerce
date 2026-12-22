import { expect, test } from '@playwright/test';

test('flujo completo: catálogo → carrito → checkout mock', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Añadir al carrito' }).first().click();

  const cartButton = page.getByRole('button', { name: /Abrir carrito/ });
  await expect(cartButton).toContainText('(1)');
  await cartButton.click();

  const dialog = page.getByRole('dialog', { name: 'Tu carrito' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Mochila urbana');
  await dialog.getByRole('button', { name: 'Finalizar compra' }).click();

  await expect(page).toHaveURL(/#\/checkout/);
  const form = page.locator('form.checkout-form');
  await form.getByLabel('Nombre completo').fill('Ada Lovelace');
  await form.getByLabel('Correo electrónico').fill('ada@example.com');
  await form.getByLabel('Calle y número', { exact: true }).fill('Calle Falsa 1');
  await form.getByLabel('Ciudad', { exact: true }).fill('Madrid');
  await form.getByLabel('Código postal', { exact: true }).fill('28001');
  await form.getByLabel('País', { exact: true }).fill('España');

  await form.getByRole('button', { name: 'Continuar al pago' }).click();
  await expect(form.getByRole('group', { name: 'Facturación y pago' })).toBeVisible();

  await form.getByLabel('Número de tarjeta').fill('4242424242424242');
  await form.getByLabel('Caducidad (MM/AA)').fill('12/30');
  await form.getByLabel('Código de seguridad').fill('123');
  await form.getByRole('button', { name: 'Confirmar pedido' }).click();

  await expect(page.getByRole('heading', { name: 'Pedido confirmado' })).toBeVisible();
  await expect(page.getByText('Tu pedido de prueba se completó correctamente.')).toBeVisible();
});

test('el carrito persiste tras recargar la página', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Añadir al carrito' }).first().click();
  await page.reload();
  await expect(page.getByRole('button', { name: /Abrir carrito \(1\)/ })).toBeVisible();
});

test('la validación inline muestra mensajes traducidos y bloquea el avance', async ({ page }) => {
  await page.goto('/#/checkout');
  const form = page.locator('form.checkout-form');
  await form.getByRole('button', { name: 'Continuar al pago' }).click();

  await expect(form.locator('#name-error')).toBeVisible();
  await expect(form.locator('#name-error')).toHaveText('Este campo es obligatorio.');

  await form.getByLabel('Nombre completo').fill('Ada Lovelace');
  await form.getByLabel('Correo electrónico').fill('correo-invalido');
  await form.getByRole('button', { name: 'Continuar al pago' }).click();
  await expect(form.locator('#email-error')).toHaveText('Introduce un correo electrónico válido.');
  await expect(form.getByRole('group', { name: 'Facturación y pago' })).toBeHidden();
});

test('los subgrupos de checkout no repiten el título en el primer campo', async ({ page }) => {
  await page.goto('/#/checkout');
  const duplicates = await page.evaluate(() =>
    Array.from(document.querySelectorAll('fieldset.checkout-subfieldset'))
      .map((fieldset) => ({
        legend: fieldset.querySelector('legend')?.textContent,
        firstLabel: fieldset.querySelector('.field label')?.textContent,
      }))
      .filter(({ legend, firstLabel }) => legend === firstLabel),
  );
  expect(duplicates).toEqual([]);
});
