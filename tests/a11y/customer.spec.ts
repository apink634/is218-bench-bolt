import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { signInAs } from '../support/auth';
import { fillRequestForm, setStoredStatus, submitNewRequest } from '../support/requests';

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations).toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await signInAs(page, 'customer');
});

test('empty dashboard and blank intake form', async ({ page }) => {
  await expectNoViolations(page);
  await page.getByRole('link', { name: 'New repair request' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tell us about your bike.' })).toBeVisible();
  await expectNoViolations(page);
});

test('intake form with the incomplete pop-up and with inline errors', async ({ page }) => {
  await page.getByRole('link', { name: 'New repair request' }).click();
  await page.getByRole('button', { name: 'Submit request' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expectNoViolations(page);

  await page.getByRole('button', { name: 'OK' }).click();
  await fillRequestForm(page, { phone: '1', email: 'x' });
  await page.getByRole('button', { name: 'Submit request' }).click();
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  await expectNoViolations(page);
});

test('dashboard with requests, the edit form and the lock pop-up', async ({ page }) => {
  await submitNewRequest(page);
  await submitNewRequest(page, { repairItem: 'Road bike' });
  await setStoredStatus(page, '000001', 'in_progress');
  await expectNoViolations(page);

  await page.getByRole('button', { name: 'Edit request 000002' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expectNoViolations(page);

  await page.getByRole('link', { name: 'Cancel' }).click();
  await page.getByRole('button', { name: 'Edit request 000001' }).click({ force: true });
  await expect(page.getByRole('dialog')).toBeVisible();
  await expectNoViolations(page);
});

test('mobile dashboard and form', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await submitNewRequest(page);
  await expectNoViolations(page);
  await page.getByRole('link', { name: 'New repair request' }).click();
  await expectNoViolations(page);
});
