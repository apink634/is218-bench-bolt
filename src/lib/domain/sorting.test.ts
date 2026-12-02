import { expect, it } from 'vitest';
import { byNewest, byPriority } from './sorting';

it('sorts chronologically and uses tracking order for equal timestamps', () => {
  const first = { dateRequested: '2026-12-01T10:00:00.000-05:00', trackingNumber: '000001' };
  const second = { dateRequested: '2026-12-01T15:00:00.000Z', trackingNumber: '000002' };
  const third = { dateRequested: '2026-12-01T16:00:00.000Z', trackingNumber: '000003' };

  expect([third, second, first].sort(byPriority)).toEqual([first, second, third]);
  expect([first, third, second].sort(byNewest)).toEqual([third, second, first]);
});
