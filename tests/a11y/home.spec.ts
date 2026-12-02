import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('home page passes WCAG 2.1 AA accessibility checks', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Bike Repair Tracker' })).toBeVisible();
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  expect(violations).toEqual([]);
});
