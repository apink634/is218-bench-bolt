import { passwords } from '../config';
import { normalizeUsername, type Role, type UserSession } from '../domain/types';
import type { SessionStore } from '../storage/SessionStore';

export class AuthService {
  constructor(private readonly sessions: SessionStore) {}

  signIn(username: string, password: string): UserSession {
    const normalized = normalizeUsername(username);
    if (!normalized) throw new Error('Please enter a username.');

    let role: Role;
    if (password === passwords.customer) {
      role = 'customer';
    } else if (password === passwords.employee) {
      role = 'employee';
    } else {
      throw new Error('Incorrect password.');
    }

    const user = { username: normalized, role };
    this.sessions.save(user);
    return user;
  }

  signOut(): void {
    this.sessions.clear();
  }

  currentUser(): UserSession | null {
    return this.sessions.get();
  }
}
