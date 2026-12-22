import { expect, test } from '@playwright/test';

test('a customer buys a product, the admin processes the order, the customer sees the new status', async ({ page, browser }) => {
  // The database is kept between local runs, so the customer has to be unique.
  const customer = `Олена ${Date.now()}`;

  await page.goto('/');
  await page.getByRole('link', { name: "Пам'ятник «Класика»" }).click();
  await page.getByRole('button', { name: 'Додати в кошик', exact: true }).click();
  await page.getByRole('link', { name: 'Кошик, товарів: 1' }).click();
  await page.getByRole('button', { name: 'Збільшити кількість' }).click();
  await page.getByRole('link', { name: 'Оформити замовлення' }).click();

  await page.getByLabel("Ім'я та прізвище").fill(customer);
  await page.getByRole('textbox', { name: 'Телефон' }).fill('+380 50 111 22 33');
  await page.getByLabel('Самовивіз із майстерні').check();
  await page.getByRole('button', { name: 'Підтвердити замовлення' }).click();

  await expect(page.getByRole('heading', { name: 'Дякуємо! Замовлення прийнято' })).toBeVisible();
  const orderNumber = await page.getByText(/^GS-/).innerText();

  const admin = await browser.newPage();
  await admin.goto('/admin');
  await admin.getByLabel('Логін').fill('admin');
  await admin.getByLabel('Пароль').fill('e2e-password');
  await admin.getByRole('button', { name: 'Увійти' }).click();
  await admin.getByRole('button', { name: /Замовлення/ }).click();

  const row = admin.getByRole('row').filter({ hasText: orderNumber });
  await expect(row).toContainText(customer);
  await expect(row).toContainText('2 шт.');
  await row.getByTitle('Редагувати').click();
  await admin.getByLabel('Статус замовлення').selectOption('inProgress');
  await admin.getByRole('button', { name: '✓ Зберегти' }).click();
  await expect(row).toContainText('В роботі');

  await page.getByRole('link', { name: 'Перевірити статус' }).click();
  await page.getByRole('button', { name: 'Перевірити' }).click();
  await expect(page.getByText('Виготовляється')).toBeVisible();
});
