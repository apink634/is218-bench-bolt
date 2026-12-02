import { expect, test } from '@playwright/test';
import { signInAs } from '../support/auth';
import { fillRequestForm, setStoredStatus, submitNewRequest } from '../support/requests';

const locked =
  'Change request no longer possible as the repair order is being processed. Please contact the store for assistance.';

test.beforeEach(async ({ page }) => {
  await signInAs(page, 'customer');
});

test('starts with an empty history', async ({ page }) => {
  await expect(page.getByText('You have no repair requests yet.')).toBeVisible();
  await expect(page.getByText('0 requests')).toBeVisible();
});

test('blocks an incomplete form with the pop-up and saves nothing', async ({ page }) => {
  await page.getByRole('link', { name: 'New repair request' }).click();
  await fillRequestForm(page, { repairTypes: [], description: '' });
  await page.getByRole('button', { name: 'Submit request' }).click();

  const dialog = page.getByRole('dialog', { name: 'Missing information' });
  await expect(dialog).toContainText('All fields must be completed.');
  await dialog.getByRole('button', { name: 'OK' }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/customer\/new$/);
});

test('shows inline errors for a bad email and phone', async ({ page }) => {
  await page.getByRole('link', { name: 'New repair request' }).click();
  await fillRequestForm(page, { phone: '555', email: 'not-an-email' });
  await page.getByRole('button', { name: 'Submit request' }).click();

  await expect(page.getByText('Enter a valid 10-digit phone number.')).toBeVisible();
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  await expect(page.getByLabel('Email')).toHaveAttribute('aria-invalid', 'true');
});

test('updates the total live from the catalog prices', async ({ page }) => {
  await page.getByRole('link', { name: 'New repair request' }).click();
  await expect(page.getByText('0 services selected')).toBeVisible();

  await page.getByRole('checkbox', { name: /^Brakes/ }).check(); // $47.50
  await page.getByRole('checkbox', { name: /^Tune-up/ }).check(); // $90.00
  await expect(page.getByText('2 services selected')).toBeVisible();
  await expect(page.locator('.total-amount')).toHaveText('$137.50');

  await page.getByRole('checkbox', { name: /^Brakes/ }).uncheck();
  await expect(page.locator('.total-amount')).toHaveText('$90.00');
});

test('submits without a photo, numbers requests from 000001 and lists newest first', async ({ page }) => {
  await submitNewRequest(page, { repairItem: 'First bike' });
  await expect(page.getByRole('status')).toHaveText('Request 000001 submitted.');

  await submitNewRequest(page, { repairItem: 'Second bike', repairTypes: ['Bike assembly'] });
  await expect(page.getByRole('status')).toHaveText('Request 000002 submitted.');

  const titles = page.getByRole('article').getByRole('heading', { level: 3 });
  await expect(titles).toHaveText(['Second bike', 'First bike']);
  const newest = page.getByRole('article').first();
  await expect(newest).toContainText('000002');
  await expect(newest).toContainText('Requested');
  await expect(newest).toContainText('$100.00');
  await expect(page.getByText('2 requests')).toBeVisible();

  await page.reload();
  await expect(titles).toHaveText(['Second bike', 'First bike']);
});

test('another username sees only their own requests', async ({ page }) => {
  await submitNewRequest(page);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await signInAs(page, 'customer', 'jordan');
  await expect(page.getByText('You have no repair requests yet.')).toBeVisible();
});

test('edits a Requested request without a photo and recalculates the total', async ({ page }) => {
  await submitNewRequest(page);
  await page.getByRole('button', { name: 'Edit request 000001' }).click();

  await expect(page.getByLabel('Repair item')).toHaveValue('Trek FX 2 hybrid bike');
  await page.getByLabel('Repair item').fill('Trek FX 2, now with a bent wheel');
  await page.getByRole('checkbox', { name: /^Wheel \/ spoke/ }).check(); // + $50.00
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByRole('status')).toHaveText('Request 000001 updated.');
  const card = page.getByRole('article');
  await expect(card).toHaveCount(1);
  await expect(card).toContainText('Trek FX 2, now with a bent wheel');
  await expect(card).toContainText('000001');
  await expect(card).toContainText('$187.50');
});

test('locks editing once a request is In Progress', async ({ page }) => {
  await submitNewRequest(page);
  await setStoredStatus(page, '000001', 'in_progress');

  const edit = page.getByRole('button', { name: 'Edit request 000001' });
  await expect(edit).toHaveAttribute('aria-disabled', 'true');
  // aria-disabled buttons stay clickable for people; Playwright needs force to click them.
  await edit.click({ force: true });
  const dialog = page.getByRole('dialog', { name: 'Changes unavailable' });
  await expect(dialog).toContainText(locked);
  await dialog.getByRole('button', { name: 'OK' }).click();
  await expect(page).toHaveURL(/\/customer$/);
});

test('blocks a direct visit to the edit page of a locked request', async ({ page }) => {
  await submitNewRequest(page);
  await page.getByRole('button', { name: 'Edit request 000001' }).click();
  await expect(page).toHaveURL(/\/customer\/requests\/.+\/edit$/);
  const editUrl = page.url();
  await page.getByRole('link', { name: 'Cancel' }).click();
  await setStoredStatus(page, '000001', 'complete');

  await page.goto(editUrl);
  const dialog = page.getByRole('dialog', { name: 'Changes unavailable' });
  await expect(dialog).toContainText(locked);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/customer$/);
  await expect(page.getByRole('article')).toContainText('Complete');
});
