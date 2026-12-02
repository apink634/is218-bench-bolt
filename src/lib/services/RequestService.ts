import type { RepairCatalog } from '../domain/RepairCatalog';
import type { RequestValidator } from '../domain/RequestValidator';
import type { StatusWorkflow } from '../domain/StatusWorkflow';
import { byNewest, byPriority } from '../domain/sorting';
import {
  normalizeUsername,
  type RepairIntake,
  type RepairRequest,
  type RequestStatus,
  type Role,
  type UserSession,
} from '../domain/types';
import type { RequestRepository } from '../storage/RequestRepository';
import type { AuthService } from './AuthService';
import type { Clock } from './Clock';

const editBlocked = 'Change request no longer possible as the repair order is being processed. Please contact the store for assistance.';

export class RequestService {
  constructor(
    private readonly requests: RequestRepository,
    private readonly auth: Pick<AuthService, 'currentUser'>,
    private readonly catalog: RepairCatalog,
    private readonly validator: RequestValidator,
    private readonly workflow: StatusWorkflow,
    private readonly clock: Clock,
    private readonly createId: () => string,
  ) {}

  create(input: RepairIntake): RepairRequest {
    const { username } = this.requireRole('customer');
    const details = this.intakeDetails(input);
    const now = this.clock.now().toISOString();
    const request: RepairRequest = {
      ...details,
      id: this.createId(),
      trackingNumber: this.requests.nextTrackingNumber(),
      username,
      dateRequested: now,
      totalCents: this.catalog.totalCents(details.repairTypes),
      status: 'requested',
      statusHistory: [{ status: 'requested', at: now }],
      completionPhotoFileName: null,
      completedAt: null,
      updatedAt: now,
    };

    this.requests.save(request);
    return request;
  }

  update(id: string, input: RepairIntake): RepairRequest {
    this.requireRole('customer');
    const existing = this.getById(id);
    if (!existing) throw new Error('Repair request not found.');
    if (existing.status !== 'requested') throw new Error(editBlocked);

    const details = this.intakeDetails(input);
    const updated = {
      ...existing,
      ...details,
      photoFileName: input.photoFileName === undefined ? existing.photoFileName : details.photoFileName,
      totalCents: this.catalog.totalCents(details.repairTypes),
      updatedAt: this.clock.now().toISOString(),
    };

    this.requests.save(updated);
    return updated;
  }

  changeStatus(id: string, target: RequestStatus, photoFileName?: string | null): RepairRequest {
    this.requireRole('employee');
    const existing = this.requests.getById(id);
    if (!existing) throw new Error('Repair request not found.');
    this.workflow.assertTransition(existing.status, target);

    const now = this.clock.now().toISOString();
    const updated: RepairRequest = {
      ...existing,
      totalCents: this.catalog.totalCents(existing.repairTypes),
      status: target,
      statusHistory: [...existing.statusHistory, { status: target, at: now }],
      updatedAt: now,
      ...(target === 'complete' ? { completedAt: now, completionPhotoFileName: photoFileName ?? null } : {}),
    };

    this.requests.save(updated);
    return updated;
  }

  getById(id: string): RepairRequest | undefined {
    const user = this.auth.currentUser();
    if (!user) return undefined;

    const request = this.requests.getById(id);
    if (request && (user.role === 'employee' || normalizeUsername(request.username) === user.username)) {
      return request;
    }
    return undefined;
  }

  listForCustomer(): RepairRequest[] {
    const { username } = this.requireRole('customer');
    return this.requests.list()
      .filter((request) => normalizeUsername(request.username) === username)
      .sort(byNewest);
  }

  listForEmployee(): RepairRequest[] {
    this.requireRole('employee');
    return this.requests.list().sort(byPriority);
  }

  private requireRole(role: Role): UserSession {
    const user = this.auth.currentUser();
    if (user?.role !== role) throw new Error('This action is unavailable for the current user.');

    return user;
  }

  private intakeDetails(input: RepairIntake) {
    this.validator.assertValid(input);

    return {
      phone: input.phone.trim(),
      email: input.email.trim(),
      repairItem: input.repairItem.trim(),
      repairTypes: [...new Set(input.repairTypes)],
      description: input.description.trim(),
      paymentType: input.paymentType,
      photoFileName: input.photoFileName ?? null,
    };
  }
}
