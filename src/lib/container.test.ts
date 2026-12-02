import { expect, it, vi } from 'vitest';
import { getContainer } from './container';
import { MemoryKeyValueStore } from './storage/MemoryKeyValueStore';
import { intake } from './testFixtures';

it('lazily builds one container with shared browser storage and real request IDs', () => {
  vi.stubGlobal('window', { localStorage: new MemoryKeyValueStore() });

  try {
    const container = getContainer();
    expect(getContainer()).toBe(container);
    container.auth.signIn('rider', 'customer123');
    const request = container.requests.create(intake);
    expect(request.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(container.requests.getById(request.id)).toEqual(request);
    container.auth.signOut();
  } finally {
    vi.unstubAllGlobals();
  }
});
