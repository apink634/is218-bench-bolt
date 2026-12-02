import { expect, test } from '@playwright/test';
import { signInAs } from '../support/auth';
import { submitNewRequest } from '../support/requests';

test('earnings count completed repairs and show the catalog amounts and payment breakdown', async ({ page }) => {
  await signInAs(page, 'customer');
  await submitNewRequest(page, { repairItem: 'Finished bike', repairTypes: ['Brakes', 'Flat tire / tire issue'], payment: 'Cash' });
  await submitNewRequest(page, { repairItem: 'Open bike' });
  await page.getByRole('button', { name: 'Sign out' }).click();
  await signInAs(page, 'employee');

  const earnings = page.getByRole('link', { name: 'Earnings' });
  await earnings.click();
  await expect(page.getByRole('heading', { name: 'No completed repairs yet' })).toBeVisible();
  await page.getByRole('link', { name: 'Dashboard' }).click();
  await page.getByRole('article', { name: 'Finished bike' }).getByRole('button', { name: 'Mark In Progress' }).click();
  await page.getByRole('link', { name: 'In Progress 1' }).click();
  await page.getByRole('button', { name: 'Mark Complete' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await page.getByRole('button', { name: 'OK' }).click();

  await earnings.click();
  await expect(page.getByText('Total earnings', { exact: true }).locator('..')).toContainText('$75.00');
  await expect(page.getByText('Completed jobs', { exact: true }).locator('..')).toContainText('1');
  await expect(page.getByRole('region', { name: 'Earnings trend' })).toContainText('$75.00');
  await expect(page.getByRole('row', { name: /Brakes/ })).toContainText('$47.50');
  await expect(page.getByRole('row', { name: /Flat tire/ })).toContainText('$27.50');
  const payments = page.getByRole('region', { name: 'Earnings by payment method' });
  await expect(payments.getByRole('listitem').filter({ hasText: 'Cash' })).toContainText('$75.00');
  await expect(payments.getByRole('listitem').filter({ hasText: 'Card' })).toContainText('$0.00');
});
