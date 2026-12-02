import { expect, it, vi } from 'vitest';
import { repairRequest, submittedAt } from '../testFixtures';
import { SystemClock } from './Clock';
import { EarningsService } from './EarningsService';

it('aggregates completed jobs by repair type and payment method', () => {
  const earnings = new EarningsService({
    list: () => [
      repairRequest({ status: 'complete' }),
      repairRequest({ status: 'complete', repairTypes: ['flat_tire', 'brakes'], paymentType: 'cash', totalCents: 7500 }),
      repairRequest({ status: 'requested' }),
      repairRequest({ status: 'in_progress' }),
      repairRequest({ status: 'overdue' }),
    ],
  }).summarize();

  expect(earnings.completedCount).toBe(2);
  expect(earnings.totalCents).toBe(10250);
  expect(earnings.byRepairType).toContainEqual({
    id: 'flat_tire', label: 'Flat tire / tire issue', count: 2, totalCents: 5500,
  });
  expect(earnings.byRepairType).toContainEqual({ id: 'brakes', label: 'Brakes', count: 1, totalCents: 4750 });
  expect(earnings.byPaymentType).toEqual({
    card: { count: 1, totalCents: 2750 },
    cash: { count: 1, totalCents: 7500 },
  });
  expect(earnings.byRepairType).toHaveLength(13);
});

it('reports zero earnings when nothing is complete', () => {
  const earnings = new EarningsService({ list: () => [repairRequest()] }).summarize();
  expect(earnings.completedCount).toBe(0);
  expect(earnings.totalCents).toBe(0);
  expect(earnings.byRepairType.every(({ count, totalCents }) => count === 0 && totalCents === 0)).toBe(true);
  expect(earnings.byPaymentType).toEqual({
    card: { count: 0, totalCents: 0 },
    cash: { count: 0, totalCents: 0 },
  });
});

it('groups completed earnings by the local completion month in chronological order', () => {
  const earnings = new EarningsService({
    list: () => [
      repairRequest({ status: 'complete', completedAt: '2026-12-01T06:00:00.000Z' }),
      repairRequest({ status: 'complete', completedAt: '2026-12-01T02:00:00.000Z' }),
      repairRequest({ status: 'complete', completedAt: '2026-11-03T12:00:00.000Z' }),
      repairRequest({ status: 'in_progress' }),
    ],
  }).summarize();

  expect(earnings.byMonth).toEqual([
    { month: '2026-11', totalCents: 5500 },
    { month: '2026-12', totalCents: 2750 },
  ]);
});

it('reads the current system time when called', () => {
  vi.useFakeTimers({ now: new Date(submittedAt) });
  try {
    const clock = new SystemClock();
    expect(clock.now().toISOString()).toBe(submittedAt);
    vi.advanceTimersByTime(1000);
    expect(clock.now().toISOString()).toBe('2026-12-01T15:00:01.000Z');
  } finally {
    vi.useRealTimers();
  }
});
