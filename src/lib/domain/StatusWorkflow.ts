import type { RequestStatus } from './types';

const transitions: Readonly<Partial<Record<RequestStatus, RequestStatus>>> = {
  requested: 'in_progress',
  in_progress: 'complete',
};

export class StatusWorkflow {
  canTransition(current: RequestStatus, target: RequestStatus): boolean {
    return transitions[current] === target;
  }

  assertTransition(current: RequestStatus, target: RequestStatus): void {
    if (!this.canTransition(current, target)) {
      throw new Error(
        current === 'requested' && target === 'complete'
          ? 'Invalid action: please move this request to In Progress first.'
          : 'Invalid status transition.',
      );
    }
  }
}
