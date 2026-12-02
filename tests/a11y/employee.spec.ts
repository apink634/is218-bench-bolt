import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { signInAs } from '../support/auth';
import { submitNewRequest } from '../support/requests';

async function scan(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations).toEqual([]);
}

test('employee queue, request details, and workflow dialogs', async ({ page }) => {
  await signInAs(page, 'customer');
  await submitNewRequest(page);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await signInAs(page, 'employee');
  await scan(page);
  await page.getByRole('link', { name: 'View details' }).click();
  await expect(page.getByRole('heading', { name: 'Status history' })).toBeVisible();
  await scan(page);
  await page.getByRole('button', { name: 'Mark Complete' }).click();
  await expect(page.getByRole('dialog', { name: 'Invalid action' })).toBeVisible();
  await scan(page);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Mark In Progress' }).click();
  await page.getByRole('button', { name: 'Mark Complete' }).click();
  await expect(page.getByRole('dialog', { name: 'Confirm completion' })).toBeVisible();
  await scan(page);
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByRole('dialog', { name: 'Repair completed' })).toBeVisible();
  await scan(page);
});
