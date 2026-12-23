import { expect, test, type Page } from '@playwright/test';

/** A code can be sent once a minute, so every run needs its own phone. */
const newPhone = () => `+380 67 ${String(Date.now()).slice(-7)}`;

/** The phone is already filled in after an order. */
const signIn = async (page: Page) => {
  await page.getByRole('button', { name: 'Отримати код' }).click();
  await page.getByLabel('Код із SMS').fill(await page.getByRole('status').locator('strong').innerText());
  await page.getByRole('button', { name: 'Увійти' }).click();
};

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
  await page.getByRole('textbox', { name: 'Телефон' }).fill(newPhone());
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
  await admin.getByRole('button', { name: 'Зберегти' }).click();
  await expect(row).toContainText('В роботі');

  await page.getByRole('main').getByRole('link', { name: 'Мій кабінет' }).click();
  await signIn(page);
  const order = page.getByRole('article', { name: `Замовлення ${orderNumber}` });
  await expect(order.getByText('Виготовляється')).toBeVisible();
  await order.getByLabel('Повідомлення').fill('Зробіть висоту 110 см');
  await order.getByRole('button', { name: 'Надіслати' }).click();
  await expect(order.getByText('Зробіть висоту 110 см')).toBeVisible();

  await expect(row).toContainText('Нове повідомлення');
  await row.getByTitle('Редагувати').click();
  await expect(admin.getByText('Зробіть висоту 110 см')).toBeVisible();
  await admin.getByLabel('Повідомлення').fill('Зробимо');
  await admin.getByRole('button', { name: 'Надіслати' }).click();
  await admin.getByRole('button', { name: 'Назад до списку' }).click();
  await expect(row).not.toContainText('Нове повідомлення');

  await page.reload();
  await expect(order.getByText('Зробимо')).toBeVisible();
});

test('a customer pays online: the bank refuses, the second card works, the admin sees the payment', async ({ page, browser }) => {
  await page.goto('/');
  await page.getByRole('link', { name: "Пам'ятник «Модерн»" }).click();
  await page.getByRole('button', { name: 'Додати в кошик', exact: true }).click();
  await page.goto('/checkout');
  await page.getByLabel("Ім'я та прізвище").fill('Іван Онлайн');
  await page.getByRole('textbox', { name: 'Телефон' }).fill(newPhone());
  await page.getByLabel('Самовивіз із майстерні').check();
  await page.getByLabel('Карткою онлайн').check();
  await page.getByRole('button', { name: 'Перейти до оплати' }).click();

  await page.getByRole('button', { name: /відмова банку/ }).click();
  await page.getByRole('button', { name: /^Оплатити/ }).click();
  await expect(page.getByRole('heading', { name: 'Оплата не пройшла' })).toBeVisible();

  await page.getByRole('button', { name: 'Спробувати ще раз' }).click();
  await page.getByRole('button', { name: /успішна оплата/ }).click();
  await page.getByRole('button', { name: /^Оплатити/ }).click();
  await expect(page.getByRole('heading', { name: 'Оплачено' })).toBeVisible();
  const orderNumber = await page.getByText(/^GS-/).innerText();

  await page.getByRole('status').getByRole('link', { name: 'Мій кабінет' }).click();
  await signIn(page);
  const order = page.getByRole('article', { name: `Замовлення ${orderNumber}` });
  await expect(order.getByText('Оплачено')).toBeVisible();
  await expect(order.getByRole('button', { name: 'Оплатити' })).toBeHidden();

  const admin = await browser.newPage();
  await admin.goto('/admin?tab=orders');
  await admin.getByLabel('Логін').fill('admin');
  await admin.getByLabel('Пароль').fill('e2e-password');
  await admin.getByRole('button', { name: 'Увійти' }).click();
  await admin.getByRole('button', { name: /Замовлення/ }).click();
  const row = admin.getByRole('row').filter({ hasText: orderNumber });
  await expect(row).toContainText('Оплачено');
  await expect(row.getByTitle('Оплачене замовлення не можна видалити')).toBeDisabled();
});

test('a visitor asks for a call from any page, the admin gets the request', async ({ page, browser }) => {
  const visitor = `Ганна ${Date.now()}`;
  await page.goto('/contacts');
  await page.getByRole('button', { name: 'Замовити дзвінок' }).click();
  const dialog = page.getByRole('dialog', { name: 'Замовити дзвінок' });
  await dialog.getByLabel("Ваше ім'я").fill(visitor);
  await dialog.getByLabel('Номер телефону').fill('+380 50 111 22 55');
  await dialog.getByRole('button', { name: 'Надіслати' }).click();
  await expect(dialog.getByRole('status')).toContainText('Дякуємо');
  await dialog.getByRole('button', { name: 'Закрити' }).click();
  await expect(dialog).toBeHidden();

  const admin = await browser.newPage();
  await admin.goto('/admin');
  await admin.getByLabel('Логін').fill('admin');
  await admin.getByLabel('Пароль').fill('e2e-password');
  await admin.getByRole('button', { name: 'Увійти' }).click();
  await admin.getByRole('button', { name: /Повідомлення/ }).click();
  await admin.getByRole('row').filter({ hasText: visitor }).click();
  await expect(admin.getByText('Прошу зателефонувати мені.')).toBeVisible();
});
