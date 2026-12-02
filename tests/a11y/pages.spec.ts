import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { signInAs } from '../support/auth';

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

test('narrow mobile layout', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('./');
  await expectNoViolations(page);
  await signInAs(page, 'customer');
  await expectNoViolations(page);
});
