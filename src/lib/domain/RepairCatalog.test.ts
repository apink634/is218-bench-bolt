import { expect, it } from 'vitest';
import { RepairCatalog } from './RepairCatalog';

it('lists all 13 catalog prices and sums selected types once in integer cents', () => {
  const catalog = new RepairCatalog();
  expect(Object.fromEntries(RepairCatalog.entries.map(({ id, priceCents }) => [id, priceCents]))).toEqual({
    flat_tire: 2750,
    gears_shifting: 4250,
    brakes: 4750,
    chain_drivetrain: 5000,
    wheel_spoke: 5000,
    pedals_crank_bb: 6500,
    seat_seatpost: 2500,
    handlebars_steering: 4000,
    lights_electrical: 3250,
    tune_up: 9000,
    loose_broken_part: 4500,
    bike_assembly: 10000,
    inspection_diagnosis: 3000,
  });
  expect(catalog.totalCents([])).toBe(0);
  expect(catalog.totalCents(['flat_tire', 'brakes', 'flat_tire'])).toBe(7500);
  expect(catalog.formatCents(2750)).toBe('$27.50');
});
