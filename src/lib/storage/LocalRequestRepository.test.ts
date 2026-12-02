import { expect, it } from 'vitest';
import { storageKeys } from '../config';
import { repairRequest } from '../testFixtures';
import { BrowserKeyValueStore } from './BrowserKeyValueStore';
import { LocalRequestRepository } from './LocalRequestRepository';
import { MemoryKeyValueStore } from './MemoryKeyValueStore';

it('delegates reads, writes and removal to the same storage contract', () => {
  const backing = new MemoryKeyValueStore();
  const browser = new BrowserKeyValueStore(backing);
  expect(browser.getItem('sample')).toBeNull();
  browser.setItem('sample', 'value');
  expect(backing.getItem('sample')).toBe('value');
  browser.removeItem('sample');
  expect(backing.getItem('sample')).toBeNull();
});

it('persists requests across instances and replaces existing records by ID', () => {
  const store = new MemoryKeyValueStore();
  const repository = new LocalRequestRepository(store);
  const request = repairRequest();
  const other = repairRequest({ id: 'second', trackingNumber: '000002' });
  expect(repository.list()).toEqual([]);
  expect(repository.getById('missing')).toBeUndefined();

  repository.save(request);
  repository.save(other);
  repository.save({ ...request, description: 'Updated' });

  const reopened = new LocalRequestRepository(store);
  expect(reopened.getById(request.id)).toEqual({ ...request, description: 'Updated' });
  expect(reopened.list()).toEqual([{ ...request, description: 'Updated' }, other]);
});

it('treats malformed storage as empty and recovers damaged counters without reusing a number', () => {
  const store = new MemoryKeyValueStore();
  const repository = new LocalRequestRepository(store);

  for (const value of ['{oops', '{}', '[null, {}, 2]']) {
    store.setItem(storageKeys.requests, value);
    expect(repository.list()).toEqual([]);
  }
  const valid = repairRequest();
  const damaged = { ...valid, id: 'damaged', statusHistory: [null] };
  store.setItem(storageKeys.requests, JSON.stringify([damaged, valid]));
  expect(repository.list()).toEqual([valid]);
  store.removeItem(storageKeys.requests);

  expect(repository.nextTrackingNumber()).toBe('000001');
  const second = new LocalRequestRepository(store).nextTrackingNumber();
  expect(second).toBe('000002');
  expect(store.getItem(storageKeys.trackingCounter)).toBe('2');
  repository.save(repairRequest({ trackingNumber: second }));

  store.setItem(storageKeys.trackingCounter, '{broken');
  expect(repository.nextTrackingNumber()).toBe('000003');
});
