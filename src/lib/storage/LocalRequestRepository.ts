import { storageKeys } from '../config';
import { RepairCatalog } from '../domain/RepairCatalog';
import type { RepairRequest, RequestStatus } from '../domain/types';
import { parseStoredJson, type KeyValueStore } from './KeyValueStore';
import type { RequestRepository } from './RequestRepository';

const statuses: readonly RequestStatus[] = ['requested', 'in_progress', 'complete', 'overdue'];

function isStoredRequest(value: unknown): value is RepairRequest {
  if (!value || typeof value !== 'object') return false;

  const request = value as Partial<RepairRequest>;
  const textFields = [
    request.id, request.username, request.phone, request.email, request.repairItem, request.description,
  ];
  const fileNames = [request.photoFileName, request.completionPhotoFileName];

  return textFields.every((field) => typeof field === 'string')
    && fileNames.every((name) => name === null || typeof name === 'string')
    && typeof request.trackingNumber === 'string'
    && /^\d{6,}$/.test(request.trackingNumber)
    && Number.isSafeInteger(Number(request.trackingNumber))
    && isTimestamp(request.dateRequested)
    && isTimestamp(request.updatedAt)
    && (request.completedAt === null || isTimestamp(request.completedAt))
    && typeof request.totalCents === 'number'
    && Number.isSafeInteger(request.totalCents)
    && request.totalCents >= 0
    && Array.isArray(request.repairTypes)
    && request.repairTypes.every((id) => RepairCatalog.entries.some((entry) => entry.id === id))
    && Array.isArray(request.statusHistory)
    && request.statusHistory.every((entry) => entry && statuses.includes(entry.status) && isTimestamp(entry.at))
    && (request.paymentType === 'card' || request.paymentType === 'cash')
    && request.status !== undefined
    && statuses.includes(request.status);
}

function isTimestamp(value: unknown): boolean {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

export class LocalRequestRepository implements RequestRepository {
  constructor(private readonly store: KeyValueStore) {}

  list(): RepairRequest[] {
    const value = parseStoredJson(this.store.getItem(storageKeys.requests));
    return Array.isArray(value) ? value.filter(isStoredRequest) : [];
  }

  getById(id: string): RepairRequest | undefined {
    return this.list().find((request) => request.id === id);
  }

  save(request: RepairRequest): void {
    const requests = this.list();
    const index = requests.findIndex((entry) => entry.id === request.id);
    if (index === -1) {
      requests.push(request);
    } else {
      requests[index] = request;
    }
    this.store.setItem(storageKeys.requests, JSON.stringify(requests));
  }

  nextTrackingNumber(): string {
    const stored = parseStoredJson(this.store.getItem(storageKeys.trackingCounter));
    const previous = typeof stored === 'number' && Number.isSafeInteger(stored) && stored >= 0
      ? stored
      : 0;

    // Recover from a missing or stale counter without reusing a saved number.
    const latest = this.list().reduce(
      (highest, request) => Math.max(highest, Number(request.trackingNumber)),
      previous,
    );
    const next = latest + 1;
    if (!Number.isSafeInteger(next)) throw new Error('Tracking numbers are exhausted.');

    this.store.setItem(storageKeys.trackingCounter, String(next));
    return String(next).padStart(6, '0');
  }
}
