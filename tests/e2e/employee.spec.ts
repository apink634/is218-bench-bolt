import { expect, test } from '@playwright/test';
import { signInAs } from '../support/auth';
import { submitNewRequest } from '../support/requests';

test('employee sorts requests, rejects skips, and completes repairs with and without photos', async ({ page }) => {
  await signInAs(page, 'customer');
  await submitNewRequest(page, { repairItem: 'First bike' });
  await submitNewRequest(page, { repairItem: 'Second bike' });
  await page.getByRole('button', { name: 'Sign out' }).click();
  await signInAs(page, 'employee');

  const status = page.getByRole('navigation', { name: 'Request status' });
  const first = page.getByRole('article', { name: 'First bike' });
  await expect(page.getByRole('article').first()).toHaveAccessibleName('First bike');
  await status.getByRole('link', { name: 'Overdue 0' }).click();
  await expect(page.getByText('No overdue requests.')).toBeVisible();
  await status.getByRole('link', { name: 'Requested 2' }).click();
  await first.getByRole('button', { name: 'Mark Complete' }).click();
  await expect(page.getByRole('dialog')).toContainText('Invalid action: please move this request to In Progress first.');
  await page.getByRole('button', { name: 'OK' }).click();
  await expect(status.getByRole('link', { name: 'Requested 2' })).toBeVisible();

  await first.getByRole('link', { name: 'View details' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'First bike' })).toBeVisible();
  await page.getByRole('button', { name: 'Mark In Progress' }).click();
  await page.getByRole('button', { name: 'Mark Complete' }).click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('button', { name: 'Mark Complete' })).toBeFocused();
  await page.getByRole('button', { name: 'Mark Complete' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByRole('dialog')).toContainText('Customer has been notified of repair completion.');
  await page.getByRole('button', { name: 'OK' }).click();
  await expect(page.getByRole('region', { name: 'Status history' })).toContainText('Complete');
  await expect(page.getByText('None', { exact: true })).toHaveCount(2);

  await page.getByRole('link', { name: 'Back to dashboard' }).click();
  await expect(status).toBeVisible();
  await page.getByRole('article', { name: 'Second bike' }).getByRole('button', { name: 'Mark In Progress' }).click();
  await status.getByRole('link', { name: 'In Progress 1' }).click();
  await page.getByRole('button', { name: 'Mark Complete' }).click();
  await page.getByLabel('Upload photo of repair (optional)').setInputFiles({
    name: 'repair.png',
    mimeType: 'image/png',
    buffer: Buffer.from('demo'),
  });
  await page.getByRole('button', { name: 'Confirm' }).click();
  await page.getByRole('button', { name: 'OK' }).click();
  await status.getByRole('link', { name: 'Complete 2' }).click();
  await page.getByRole('article', { name: 'Second bike' }).getByRole('link', { name: 'View details' }).click();
  await expect(page.getByText('repair.png', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await signInAs(page, 'customer');
  await expect(page.getByText('Complete', { exact: true })).toHaveCount(2);
});
