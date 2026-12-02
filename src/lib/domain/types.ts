import type { RepairCatalog } from './RepairCatalog';

export type Role = 'customer' | 'employee';
export type RequestStatus = 'requested' | 'in_progress' | 'complete' | 'overdue';
export type PaymentType = 'card' | 'cash';
export type RepairTypeId = (typeof RepairCatalog.entries)[number]['id'];

export interface UserSession {
  username: string;
  role: Role;
}

export interface RepairIntake {
  phone: string;
  email: string;
  repairItem: string;
  repairTypes: readonly RepairTypeId[];
  description: string;
  paymentType: PaymentType | '';
  photoFileName?: string | null;
}

export interface RepairRequest {
  id: string;
  trackingNumber: string;
  username: string;
  dateRequested: string;
  phone: string;
  email: string;
  repairItem: string;
  repairTypes: RepairTypeId[];
  description: string;
  paymentType: PaymentType;
  photoFileName: string | null;
  totalCents: number;
  status: RequestStatus;
  statusHistory: { status: RequestStatus; at: string }[];
  completionPhotoFileName: string | null;
  completedAt: string | null;
  updatedAt: string;
}

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}
