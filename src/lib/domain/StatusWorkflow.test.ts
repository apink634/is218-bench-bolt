import { expect, it } from 'vitest';
import { StatusWorkflow } from './StatusWorkflow';
import type { RequestStatus } from './types';

const statuses = ['requested', 'in_progress', 'complete', 'overdue'] as const;
const next: Partial<Record<RequestStatus, RequestStatus>> = {
  requested: 'in_progress',
  in_progress: 'complete',
};

it.each(statuses.flatMap((from) => statuses.map((to) => ({ from, to }))))(
  'checks $from to $to',
  ({ from, to }) => {
    const workflow = new StatusWorkflow();
    const attempt = () => workflow.assertTransition(from, to);
    expect(workflow.canTransition(from, to)).toBe(next[from] === to);
    if (next[from] === to) {
      expect(attempt).not.toThrow();
    } else {
      expect(attempt).toThrow(from === 'requested' && to === 'complete'
        ? 'Invalid action: please move this request to In Progress first.'
        : 'Invalid status transition.');
    }
  },
);
