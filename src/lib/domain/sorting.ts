import type { RepairRequest } from './types';

type SortableRequest = Pick<RepairRequest, 'dateRequested' | 'trackingNumber'>;

export function byPriority(a: SortableRequest, b: SortableRequest): number {
  return Date.parse(a.dateRequested) - Date.parse(b.dateRequested)
    || Number(a.trackingNumber) - Number(b.trackingNumber);
}

export function byNewest(a: SortableRequest, b: SortableRequest): number {
  return byPriority(b, a);
}
