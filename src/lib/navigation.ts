import type { Role, UserSession } from './domain/types';

export type Area = 'public' | Role;
export type AppPath = '/' | '/customer' | '/employee';

export function homeFor(role: Role): AppPath {
  return role === 'customer' ? '/customer' : '/employee';
}

/** Where a user must be sent before viewing an area, or null when they may stay. */
export function guardRedirect(user: UserSession | null, area: Area): AppPath | null {
  if (area === 'public') return user ? homeFor(user.role) : null;
  if (!user) return '/';
  return user.role === area ? null : homeFor(user.role);
}
