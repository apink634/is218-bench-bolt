import { expect, it } from 'vitest';
import { storageKeys } from '../config';
import { MemoryKeyValueStore } from '../storage/MemoryKeyValueStore';
import { SessionStore } from '../storage/SessionStore';
import { AuthService } from './AuthService';

it.each([
  ['customer123', 'customer'],
  ['employee123', 'employee'],
])('signs in with %s and persists the normalized %s session', (password, role) => {
  const store = new MemoryKeyValueStore();
  const auth = new AuthService(new SessionStore(store));
  const expected = { username: 'rider', role };

  expect(auth.signIn('  RiDer  ', password)).toEqual(expected);
  expect(JSON.parse(store.getItem(storageKeys.session)!)).toEqual(expected);

  const reopened = new AuthService(new SessionStore(store));
  expect(reopened.currentUser()).toEqual(expected);
  reopened.signOut();
  expect(reopened.currentUser()).toBeNull();
  expect(store.getItem(storageKeys.session)).toBeNull();
});

it('rejects blank usernames and wrong passwords without creating a session', () => {
  const auth = new AuthService(new SessionStore(new MemoryKeyValueStore()));
  expect(() => auth.signIn('   ', 'customer123')).toThrow('Please enter a username.');
  expect(() => auth.signIn('rider', 'wrong')).toThrow('Incorrect password.');
  expect(auth.currentUser()).toBeNull();
});

it('treats invalid session JSON, roles, usernames and empty records as signed out', () => {
  const store = new MemoryKeyValueStore();
  const sessions = new SessionStore(store);

  for (const value of ['{bad', '[]', '{"username":"rider","role":"admin"}', '{"username":" ","role":"customer"}']) {
    store.setItem(storageKeys.session, value);
    expect(sessions.get()).toBeNull();
  }
});
