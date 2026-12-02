import { expect, test } from '@playwright/test';
import { signInAs } from '../support/auth';
import { submitNewRequest } from '../support/requests';

test('a photo-free repair goes from customer intake to completion and earnings', async ({ page }) => {
  const signOut = page.getByRole('button', { name: 'Sign out' });
  await signInAs(page, 'customer', 'casey');
  await submitNewRequest(page, { repairItem: 'Commuter bike', repairTypes: ['Brakes'], payment: 'Cash' });

  await signOut.click();
  await signInAs(page, 'employee', 'sam');
  await page.getByRole('article', { name: 'Commuter bike' })
    .getByRole('button', { name: 'Mark In Progress' }).click();

  await signOut.click();
  await signInAs(page, 'customer', 'casey');
  const request = page.getByRole('article');
  await expect(request).toContainText('In Progress');
  const edit = request.getByRole('button', { name: 'Edit request 000001' });
  await expect(edit).toHaveAttribute('aria-disabled', 'true');
  await edit.click({ force: true });
  const locked = page.getByRole('dialog', { name: 'Changes unavailable' });
  await expect(locked).toBeVisible();
  await locked.getByRole('button', { name: 'OK' }).click();

  await signOut.click();
  await signInAs(page, 'employee', 'sam');
  await page.getByRole('link', { name: 'In Progress 1' }).click();
  await page.getByRole('article', { name: 'Commuter bike' })
    .getByRole('button', { name: 'Mark Complete' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  const notified = page.getByRole('dialog', { name: 'Repair completed' });
  await expect(notified).toBeVisible();
  await notified.getByRole('button', { name: 'OK' }).click();

  await signOut.click();
  await signInAs(page, 'customer', 'casey');
  await expect(request).toContainText('Complete');

  await signOut.click();
  await signInAs(page, 'employee', 'sam');
  await page.getByRole('link', { name: 'Earnings' }).click();
  await expect(page.getByText('Total earnings', { exact: true }).locator('..')).toContainText('$47.50');
  await expect(page.getByText('Completed jobs', { exact: true }).locator('..')).toContainText('1');
});
