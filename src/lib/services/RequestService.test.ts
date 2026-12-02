import { expect, it } from 'vitest';
import { RepairCatalog } from '../domain/RepairCatalog';
import { RequestValidator } from '../domain/RequestValidator';
import { StatusWorkflow } from '../domain/StatusWorkflow';
import { LocalRequestRepository } from '../storage/LocalRequestRepository';
import { MemoryKeyValueStore } from '../storage/MemoryKeyValueStore';
import { SessionStore } from '../storage/SessionStore';
import { intake, submittedAt } from '../testFixtures';
import { AuthService } from './AuthService';
import { RequestService } from './RequestService';

function setup() {
  let time = new Date(submittedAt);
  let id = 0;
  const store = new MemoryKeyValueStore();
  const repository = new LocalRequestRepository(store);
  const auth = new AuthService(new SessionStore(store));
  const catalog = new RepairCatalog();
  const validator = new RequestValidator();
  const workflow = new StatusWorkflow();
  const service = new RequestService(
    repository, auth, catalog, validator, workflow, { now: () => time }, () => String(++id),
  );

  return {
    auth,
    service,
    advance: () => {
      time = new Date(time.getTime() + 60_000);
      return time.toISOString();
    },
  };
}

it('creates and edits without photos while preserving tracking, owner and submission time', () => {
  const { auth, service, advance } = setup();
  auth.signIn(' Rider ', 'customer123');
  expect(() => service.create({ ...intake, email: '' })).toThrow('All fields must be completed.');
  expect(service.listForCustomer()).toEqual([]);

  const first = service.create(intake);
  expect(first).toMatchObject({
    trackingNumber: '000001',
    username: 'rider',
    status: 'requested',
    dateRequested: submittedAt,
    updatedAt: submittedAt,
    statusHistory: [{ status: 'requested', at: submittedAt }],
    photoFileName: null,
    totalCents: 2750,
  });

  const changedAt = advance();
  expect(() => service.update(first.id, { ...intake, paymentType: '' })).toThrow('All fields must be completed.');
  expect(service.getById(first.id)).toEqual(first);
  const edited = service.update(first.id, { ...intake, repairTypes: ['brakes', 'flat_tire'], paymentType: 'cash' });
  expect(edited).toEqual({
    ...first, repairTypes: ['brakes', 'flat_tire'], paymentType: 'cash', totalCents: 7500, updatedAt: changedAt,
  });
  const second = service.create(intake);
  expect(second.trackingNumber).toBe('000002');
  expect(service.listForCustomer()).toEqual([second, edited]);
});

it('isolates customers, and lets employees view all requests in priority order', () => {
  const { auth, service } = setup();
  expect(service.getById('missing')).toBeUndefined();
  expect(() => service.create(intake)).toThrow('This action is unavailable for the current user.');

  auth.signIn('rider', 'customer123');
  const first = service.create(intake);
  expect(() => service.changeStatus(first.id, 'in_progress')).toThrow('This action is unavailable');
  expect(() => service.listForEmployee()).toThrow('This action is unavailable');

  auth.signIn('second', 'customer123');
  expect(service.getById(first.id)).toBeUndefined();
  expect(service.listForCustomer()).toEqual([]);
  expect(() => service.update(first.id, intake)).toThrow('Repair request not found.');
  const second = service.create(intake);

  auth.signIn('owner', 'employee123');
  expect(service.listForEmployee()).toEqual([first, second]);
  expect(service.getById(first.id)).toEqual(first);
  expect(() => service.listForCustomer()).toThrow('This action is unavailable');
  expect(() => service.update(first.id, intake)).toThrow('This action is unavailable');
});

it('blocks a skipped stage and locks editing after work starts, then completes with no photo', () => {
  const { auth, service, advance } = setup();
  auth.signIn('rider', 'customer123');
  const request = service.create(intake);
  auth.signIn('owner', 'employee123');
  expect(() => service.changeStatus('missing', 'in_progress')).toThrow('Repair request not found.');
  expect(() => service.changeStatus(request.id, 'complete'))
    .toThrow('Invalid action: please move this request to In Progress first.');
  expect(service.getById(request.id)).toEqual(request);

  const startedAt = advance();
  expect(service.changeStatus(request.id, 'in_progress')).toMatchObject({
    status: 'in_progress', updatedAt: startedAt, completedAt: null,
  });

  auth.signIn('rider', 'customer123');
  expect(() => service.update(request.id, intake))
    .toThrow('Change request no longer possible as the repair order is being processed. Please contact the store for assistance.');

  auth.signIn('owner', 'employee123');
  const completedAt = advance();
  const complete = service.changeStatus(request.id, 'complete');
  expect(complete).toMatchObject({
    status: 'complete',
    completedAt,
    updatedAt: completedAt,
    completionPhotoFileName: null,
    statusHistory: [
      { status: 'requested', at: submittedAt },
      { status: 'in_progress', at: startedAt },
      { status: 'complete', at: completedAt },
    ],
  });
  expect(() => service.changeStatus(request.id, 'in_progress')).toThrow('Invalid status transition.');

  auth.signIn(' RIDER ', 'customer123');
  expect(service.listForCustomer()).toEqual([complete]);
});

it('stores optional filenames, keeps a selected photo on edit, and permits clearing it', () => {
  const { auth, service } = setup();
  auth.signIn('rider', 'customer123');
  const request = service.create({ ...intake, photoFileName: 'before.jpg' });
  expect(request.photoFileName).toBe('before.jpg');
  expect(service.update(request.id, intake).photoFileName).toBe('before.jpg');
  expect(service.update(request.id, { ...intake, photoFileName: null }).photoFileName).toBeNull();

  auth.signIn('owner', 'employee123');
  service.changeStatus(request.id, 'in_progress');
  expect(service.changeStatus(request.id, 'complete', 'after.jpg').completionPhotoFileName).toBe('after.jpg');
});
