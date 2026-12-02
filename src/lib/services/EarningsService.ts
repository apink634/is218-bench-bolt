import { RepairCatalog } from '../domain/RepairCatalog';
import type { PaymentType, RepairTypeId } from '../domain/types';
import type { RequestRepository } from '../storage/RequestRepository';

interface Breakdown {
  count: number;
  totalCents: number;
}

export interface EarningsSummary {
  totalCents: number;
  completedCount: number;
  byRepairType: (Breakdown & { id: RepairTypeId; label: string })[];
  byPaymentType: Record<PaymentType, Breakdown>;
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

    for (const request of this.requests.list()) {
      if (request.status !== 'complete') continue;

      completedCount += 1;
      totalCents += request.totalCents;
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
    };
  }
}
