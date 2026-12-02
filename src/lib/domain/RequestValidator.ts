import { RepairCatalog } from './RepairCatalog';
import type { PaymentType, RepairIntake } from './types';

type FieldErrors = Partial<Record<'phone' | 'email' | 'repairTypes', string>>;

export interface IntakeErrors {
  form?: string;
  fields: FieldErrors;
}

export class IntakeValidationError extends Error {
  constructor(readonly errors: IntakeErrors) {
    super(errors.form ?? 'Please correct the marked fields.');
  }
}

export class RequestValidator {
  validate(input: RepairIntake): IntakeErrors {
    const fields: FieldErrors = {};
    const { phone, email, repairItem, repairTypes, description, paymentType } = input;

    if (!phone.trim() || !email.trim() || !repairItem.trim() || !repairTypes.length ||
        !description.trim() || !paymentType) {
      return { form: 'All fields must be completed.', fields };
    }

    if (paymentType !== 'card' && paymentType !== 'cash') {
      return { form: 'Select card or cash.', fields };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      fields.email = 'Enter a valid email address.';
    }
    if (/[^\d\s()+.-]/.test(phone) || phone.replace(/\D/g, '').length !== 10) {
      fields.phone = 'Enter a valid 10-digit phone number.';
    }
    if (repairTypes.some((id) => !RepairCatalog.entries.some((entry) => entry.id === id))) {
      fields.repairTypes = 'Select valid repair types.';
    }
    return { fields };
  }

  assertValid(input: RepairIntake): asserts input is RepairIntake & { paymentType: PaymentType } {
    const errors = this.validate(input);
    if (errors.form || Object.keys(errors.fields).length > 0) {
      throw new IntakeValidationError(errors);
    }
  }
}
