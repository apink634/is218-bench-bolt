import { browser } from '$app/env';
import { resolve } from '$app/paths';
import { redirect } from '@sveltejs/kit';
import { getContainer } from './container';
import type { Role, UserSession } from './domain/types';
import { guardRedirect } from './navigation';

/** Used by each role's layout load: returns the signed-in user or redirects (BuildSpec §5). */
export function requireRole(role: Role): UserSession {
  const user = browser ? getContainer().auth.currentUser() : null;
  const target = guardRedirect(user, role);
  if (target || !user) redirect(307, resolve(target ?? '/'));
  return user;
}
