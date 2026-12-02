import type { RepairRequest } from '../domain/types';

export interface RequestRepository {
  list(): RepairRequest[];
  getById(id: string): RepairRequest | undefined;
  save(request: RepairRequest): void;
  nextTrackingNumber(): string;
}
