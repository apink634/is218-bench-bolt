import type { Role } from './domain/types';

export const passwords = {
  customer: 'customer123',
  employee: 'employee123',
} as const satisfies Record<Role, string>;

export const storageKeys = {
  requests: 'bikeRepair.v1.requests',
  trackingCounter: 'bikeRepair.v1.trackingCounter',
  session: 'bikeRepair.v1.session',
} as const;

export const timeZone = 'America/New_York';
