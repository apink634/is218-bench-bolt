import { expect, test } from '@playwright/test';
import { signIn, signInAs } from '../support/auth';

test('customer password opens the customer dashboard', async ({ page }) => {
  await signInAs(page, 'customer', 'Alex');
  await expect(page.getByRole('heading', { level: 1, name: 'Hi, Alex' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'My repairs' })).toHaveAttribute('aria-current', 'page');
});

test('employee password opens the employee dashboard', async ({ page }) => {
  await signInAs(page, 'employee', 'sam');
  await expect(page.getByRole('heading', { level: 1, name: /, Sam$/ })).toBeVisible();
  await page.getByRole('link', { name: 'Earnings' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Earnings' })).toBeVisible();
});

test('shows the sign-in errors', async ({ page }) => {
  await signIn(page, '   ', 'customer123');
  await expect(page.getByRole('alert')).toHaveText('Please enter a username.');

  await signIn(page, 'alex', 'wrong');
  await expect(page.getByRole('alert')).toHaveText('Incorrect password.');
  await expect(page).toHaveURL(/\/$/);
});

test('stays signed in after reopening and signs out', async ({ page }) => {
  await signInAs(page, 'customer');
  await page.goto('./');
  await expect(page).toHaveURL(/\/customer$/);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Hi, Alex' })).toBeVisible();

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in to your workshop' })).toBeVisible();
  await page.goto('customer');
  await expect(page).toHaveURL(/\/$/);
});

test('route guards keep each role in its own area', async ({ page }) => {
  await page.goto('employee');
  await expect(page.getByRole('heading', { name: 'Sign in to your workshop' })).toBeVisible();

  await signInAs(page, 'customer');
  await page.goto('employee/earnings');
  await expect(page).toHaveURL(/\/customer$/);

  await page.getByRole('button', { name: 'Sign out' }).click();
  await signInAs(page, 'employee');
  await page.goto('customer');
  await expect(page).toHaveURL(/\/employee$/);
});
