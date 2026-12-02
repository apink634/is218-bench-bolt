import { RepairCatalog } from '../domain/RepairCatalog';
import { timeZone } from '../config';
import type { PaymentType, RepairTypeId } from '../domain/types';
import type { RequestRepository } from '../storage/RequestRepository';

interface Breakdown {
  count: number;
  totalCents: number;
}

const completionMonth = new Intl.DateTimeFormat('en-US', {
  timeZone, year: 'numeric', month: '2-digit',
});

export interface EarningsSummary {
  totalCents: number;
  completedCount: number;
  byRepairType: (Breakdown & { id: RepairTypeId; label: string })[];
  byPaymentType: Record<PaymentType, Breakdown>;
  byMonth: { month: string; totalCents: number }[];
}

export class EarningsService {
  constructor(private readonly requests: Pick<RequestRepository, 'list'>) {}

  summarize(): EarningsSummary {
    const byRepairType = RepairCatalog.entries.map(({ id, label, priceCents }) => ({
      id, label, priceCents, count: 0, totalCents: 0,
    }));
    const byPaymentType = {
      card: { count: 0, totalCents: 0 },
      cash: { count: 0, totalCents: 0 },
    };
    let totalCents = 0;
    let completedCount = 0;
    const monthlyTotals = new Map<string, number>();

    for (const request of this.requests.list()) {
      if (request.status !== 'complete') continue;

      completedCount += 1;
      totalCents += request.totalCents;
      const date = new Date(request.completedAt ?? request.updatedAt);
      if (Number.isFinite(date.getTime())) {
        const parts = completionMonth.formatToParts(date);
        const year = parts.find((part) => part.type === 'year')?.value;
        const month = parts.find((part) => part.type === 'month')?.value;
        const key = `${year}-${month}`;
        monthlyTotals.set(key, (monthlyTotals.get(key) ?? 0) + request.totalCents);
      }
      const payment = byPaymentType[request.paymentType];
      payment.count += 1;
      payment.totalCents += request.totalCents;

      for (const repair of byRepairType) {
        if (request.repairTypes.includes(repair.id)) {
          repair.count += 1;
          repair.totalCents += repair.priceCents;
        }
      }
    }

    return {
      totalCents,
      completedCount,
      byRepairType: byRepairType.map(({ id, label, count, totalCents }) => ({ id, label, count, totalCents })),
      byPaymentType,
      byMonth: [...monthlyTotals.keys()].sort().map((month) => ({
        month, totalCents: monthlyTotals.get(month) ?? 0,
      })),
    };
  }
}
