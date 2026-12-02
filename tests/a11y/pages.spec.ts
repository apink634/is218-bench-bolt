import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { signInAs } from '../support/auth';
import { submitNewRequest } from '../support/requests';

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations).toEqual([]);
}

test('sign-in page, including its error state', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Sign in to your workshop' })).toBeVisible();
  await expectNoViolations(page);

  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expectNoViolations(page);
});

test('customer dashboard', async ({ page }) => {
  await signInAs(page, 'customer');
  await expectNoViolations(page);
});

test('employee dashboard and earnings', async ({ page }) => {
  await signInAs(page, 'employee');
  await expectNoViolations(page);
  await page.getByRole('link', { name: 'Earnings' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Earnings' })).toBeVisible();
  await expectNoViolations(page);
});

test('earnings chart and breakdowns on desktop and mobile', async ({ page }) => {
  await signInAs(page, 'customer');
  await submitNewRequest(page);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await signInAs(page, 'employee');
  await page.getByRole('button', { name: 'Mark In Progress' }).click();
  await page.getByRole('link', { name: 'In Progress 1' }).click();
  await page.getByRole('button', { name: 'Mark Complete' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await page.getByRole('button', { name: 'OK' }).click();
  await page.getByRole('link', { name: 'Earnings' }).click();
  await expect(page.getByRole('heading', { name: 'Earnings trend' })).toBeVisible();
  await expectNoViolations(page);
  await page.setViewportSize({ width: 360, height: 740 });
  await expectNoViolations(page);
});

test('narrow mobile layout', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('./');
  await expectNoViolations(page);
  await signInAs(page, 'customer');
  await expectNoViolations(page);
});
