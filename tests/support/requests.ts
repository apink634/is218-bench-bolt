import { expect, type Page } from '@playwright/test';

export interface RequestInput {
  phone?: string;
  email?: string;
  repairItem?: string;
  repairTypes?: string[];
  description?: string;
  payment?: 'Card' | 'Cash';
}

const defaults: Required<RequestInput> = {
  phone: '(973) 555-0199',
  email: 'alex@example.com',
  repairItem: 'Trek FX 2 hybrid bike',
  repairTypes: ['Brakes', 'Tune-up / general maintenance'],
  description: 'Brakes squeal and the bike needs a general check.',
  payment: 'Card',
};

/** Fills the intake form. No photo is attached: every flow must work without one. */
export async function fillRequestForm(page: Page, input: RequestInput = {}): Promise<void> {
  const values = { ...defaults, ...input };
  await page.getByLabel('Phone number').fill(values.phone);
  await page.getByLabel('Email').fill(values.email);
  await page.getByLabel('Repair item').fill(values.repairItem);
  for (const type of values.repairTypes) {
    await page.getByRole('checkbox', { name: new RegExp(`^${escape(type)}`) }).check();
  }
  await page.getByLabel('Description of repair needed').fill(values.description);
  await page.getByRole('radio', { name: values.payment }).check();
}

export async function submitNewRequest(page: Page, input: RequestInput = {}): Promise<void> {
  await page.getByRole('link', { name: 'New repair request' }).click();
  await fillRequestForm(page, input);
  await page.getByRole('button', { name: 'Submit request' }).click();
  await expect(page).toHaveURL(/\/customer$/);
}

/** Simulates the employee moving a request on (the employee screens arrive in Phase 5). */
export async function setStoredStatus(page: Page, trackingNumber: string, status: string): Promise<void> {
  await page.evaluate(
    ([tracking, next]) => {
      const key = 'bikeRepair.v1.requests';
      const requests = JSON.parse(localStorage.getItem(key) ?? '[]');
      for (const request of requests) {
        if (request.trackingNumber === tracking) {
          request.status = next;
          request.statusHistory.push({ status: next, at: new Date().toISOString() });
        }
      }
      localStorage.setItem(key, JSON.stringify(requests));
    },
    [trackingNumber, status],
  );
  await page.reload();
}

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}
