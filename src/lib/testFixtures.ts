import type { RepairIntake, RepairRequest } from './domain/types';

export const intake = {
  phone: '(973) 555-0199',
  email: 'rider@example.test',
  repairItem: 'Hybrid bike',
  repairTypes: ['flat_tire'],
  description: 'Rear tire is flat',
  paymentType: 'card',
} as const satisfies RepairIntake;

export const submittedAt = '2026-12-01T15:00:00.000Z';

export function repairRequest(overrides: Partial<RepairRequest> = {}): RepairRequest {
  return {
    ...intake,
    repairTypes: [...intake.repairTypes],
    id: 'first',
    trackingNumber: '000001',
    username: 'rider',
    dateRequested: submittedAt,
    photoFileName: null,
    totalCents: 2750,
    status: 'requested',
    statusHistory: [{ status: 'requested', at: submittedAt }],
    completionPhotoFileName: null,
    completedAt: null,
    updatedAt: submittedAt,
    ...overrides,
  };
}
