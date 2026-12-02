import { expect, it } from 'vitest';
import { intake } from '../testFixtures';
import { IntakeValidationError, RequestValidator } from './RequestValidator';
import type { PaymentType, RepairTypeId } from './types';

const validator: RequestValidator = new RequestValidator();

it.each([
  { phone: ' ' },
  { email: ' ' },
  { repairItem: ' ' },
  { repairTypes: [] },
  { description: ' ' },
  { paymentType: '' as const },
])('requires the intake field in %j', (override) => {
  const input = { ...intake, ...override };
  expect(validator.validate(input)).toEqual({ form: 'All fields must be completed.', fields: {} });
  expect(() => validator.assertValid(input)).toThrow('All fields must be completed.');
});

it('reports email and phone format beside the fields', () => {
  const input = { ...intake, email: 'rider@example', phone: '973-555-019' };
  expect(validator.validate(input)).toEqual({
    fields: {
      email: 'Enter a valid email address.',
      phone: 'Enter a valid 10-digit phone number.',
    },
  });
  expect(() => validator.assertValid(input)).toThrow(IntakeValidationError);
  expect(validator.validate({ ...intake, phone: 'call9735550199' }).fields.phone)
    .toBe('Enter a valid 10-digit phone number.');
});

it('accepts exactly one supported payment method and requires catalog repair types', () => {
  expect(validator.validate({ ...intake, paymentType: 'both' as PaymentType }).form).toBe('Select card or cash.');
  expect(validator.validate({ ...intake, repairTypes: ['other' as RepairTypeId] }).fields.repairTypes)
    .toBe('Select valid repair types.');
});

it('accepts valid photo-free card and cash intakes', () => {
  expect(validator.validate(intake)).toEqual({ fields: {} });
  expect(() => validator.assertValid({ ...intake, paymentType: 'cash', photoFileName: null })).not.toThrow();
});
