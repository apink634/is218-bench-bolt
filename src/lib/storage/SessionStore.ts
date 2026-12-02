import { storageKeys } from '../config';
import { normalizeUsername, type UserSession } from '../domain/types';
import { parseStoredJson, type KeyValueStore } from './KeyValueStore';

export class SessionStore {
  constructor(private readonly store: KeyValueStore) {}

  get(): UserSession | null {
    const value = parseStoredJson(this.store.getItem(storageKeys.session));
    if (!value || typeof value !== 'object') return null;

    const { username, role } = value as Partial<UserSession>;
    if (typeof username !== 'string' || (role !== 'customer' && role !== 'employee')) return null;

    const normalized = normalizeUsername(username);
    return normalized ? { username: normalized, role } : null;
  }

  save(session: UserSession): void {
    this.store.setItem(storageKeys.session, JSON.stringify({
      username: normalizeUsername(session.username),
      role: session.role,
    }));
  }

  clear(): void {
    this.store.removeItem(storageKeys.session);
  }
}
