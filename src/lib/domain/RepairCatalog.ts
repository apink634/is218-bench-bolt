import type { RepairTypeId } from './types';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export class RepairCatalog {
  static readonly entries = [
    { id: 'flat_tire', label: 'Flat tire / tire issue', priceCents: 2750 },
    { id: 'gears_shifting', label: 'Gears / shifting', priceCents: 4250 },
    { id: 'brakes', label: 'Brakes', priceCents: 4750 },
    { id: 'chain_drivetrain', label: 'Chain / drivetrain', priceCents: 5000 },
    { id: 'wheel_spoke', label: 'Wheel / spoke', priceCents: 5000 },
    { id: 'pedals_crank_bb', label: 'Pedals / crank / bottom bracket', priceCents: 6500 },
    { id: 'seat_seatpost', label: 'Seat / seat post', priceCents: 2500 },
    { id: 'handlebars_steering', label: 'Handlebars / steering', priceCents: 4000 },
    { id: 'lights_electrical', label: 'Lights / electrical', priceCents: 3250 },
    { id: 'tune_up', label: 'Tune-up / general maintenance', priceCents: 9000 },
    { id: 'loose_broken_part', label: 'Loose or broken part', priceCents: 4500 },
    { id: 'bike_assembly', label: 'Bike assembly', priceCents: 10000 },
    { id: 'inspection_diagnosis', label: 'Inspection / diagnosis', priceCents: 3000 },
  ] as const;

  totalCents(repairTypes: readonly RepairTypeId[]): number {
    return RepairCatalog.entries.reduce(
      (total, entry) => total + (repairTypes.includes(entry.id) ? entry.priceCents : 0),
      0,
    );
  }

  formatCents(cents: number): string {
    return currency.format(cents / 100);
  }
}
