import { expect, type Page } from '@playwright/test';

export async function signIn(page: Page, username: string, password: string): Promise<void> {
  await page.goto('./');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

export async function signInAs(page: Page, role: 'customer' | 'employee', username = 'alex'): Promise<void> {
  await signIn(page, username, role === 'customer' ? 'customer123' : 'employee123');
  await expect(page).toHaveURL(new RegExp(`/${role}$`));
}
