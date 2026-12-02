<script lang="ts">
  import CircleDollarSign from '@lucide/svelte/icons/circle-dollar-sign';
  import CircleCheck from '@lucide/svelte/icons/circle-check';
  import ReceiptText from '@lucide/svelte/icons/receipt-text';
  import PageHeader from '../../../lib/components/PageHeader.svelte';
  import { getContainer } from '../../../lib/container';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  const { earnings, catalog } = getContainer();
  const summary = earnings.summarize();
  const repairTypes = summary.byRepairType.filter(({ count }) => count > 0);
  const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const peak = summary.byMonth.reduce((highest, row) => Math.max(highest, row.totalCents), 1);
  const trendPoints = summary.byMonth.map(({ month, totalCents }, index, months) => ({
    month, totalCents,
    x: months.length === 1 ? 200 : 8 + 384 * index / (months.length - 1),
    y: 144 - 136 * totalCents / peak,
  }));
  const line = trendPoints.map(({ x, y }) => `${x},${y}`).join(' ');
  const colors = ['#ca4c14', '#3c6f8d', '#e2aa70', '#34785f', '#795995', '#a37a32',
    '#8d4855', '#577f88', '#686a38', '#9a713d', '#475574', '#b96579', '#595650'];
  const repairTotal = repairTypes.reduce((total, repair) => total + repair.totalCents, 0);
  let sliceEnd = 0;
  const slices = repairTypes.map((repair, index) => {
    const share = repairTotal ? repair.totalCents / repairTotal : 0;
    const start = sliceEnd;
    sliceEnd += share * 100;
    return { ...repair, share, color: colors[index], start, end: sliceEnd };
  });
  const pie = `conic-gradient(${slices.map(({ color, start, end }) => `${color} ${start}% ${end}%`).join(', ')})`;
  const metrics = [
    { label: 'Total earnings', value: catalog.formatCents(summary.totalCents), icon: CircleDollarSign },
    { label: 'Completed jobs', value: summary.completedCount, icon: CircleCheck },
    { label: 'Average repair order', value: catalog.formatCents(Math.round(summary.totalCents / (summary.completedCount || 1))), icon: ReceiptText },
  ];
  const payments = [
    { label: 'Card', ...summary.byPaymentType.card },
    { label: 'Cash', ...summary.byPaymentType.cash },
  ];
  const paymentPeak = Math.max(1, ...payments.map(({ totalCents }) => totalCents));
</script>

<svelte:head><title>Earnings · Bench &amp; Bolts</title></svelte:head>

<PageHeader eyebrow="Financial overview" title="Earnings" username={data.user.username} />

<div class="content">
  <p class="lead">Your business at a glance.</p>
  <dl class="metrics">
    {#each metrics as { label, value, icon: Icon } (label)}
      <div class="card metric">
        <span class="symbol" aria-hidden="true"><Icon size={23} /></span>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    {/each}
  </dl>

  {#if summary.completedCount === 0}
    <section class="card panel" aria-labelledby="empty-title">
      <h2 id="empty-title">No completed repairs yet</h2>
      <p>Earnings will appear after a repair is marked Complete.</p>
    </section>
  {:else}
    <div class="details">
      <section class="card panel trend" aria-labelledby="trend-title">
        <h2 id="trend-title">Earnings trend</h2>
        <p>Monthly earnings from completed repairs</p>
        {#if summary.byMonth.length}
          <div class="line-chart" aria-hidden="true">
            <div class="scale"><span>{catalog.formatCents(peak)}</span><span>$0</span></div>
            <svg viewBox="0 0 400 152" preserveAspectRatio="none">
              {#each [8, 42, 76, 110, 144] as y (y)}
                <line x1="8" x2="392" y1={y} y2={y} class="gridline" />
              {/each}
              <polyline points={line} />
              {#each trendPoints as { month, x, y } (month)}
                <ellipse cx={x} cy={y} rx="3.5" ry="3.5" />
              {/each}
            </svg>
          </div>
          <ul class="trend-values" aria-label="Monthly earnings values">
            {#each summary.byMonth as { month, totalCents } (month)}
              <li>
                <time datetime={month}>{monthFormat.format(new Date(month + '-01T00:00:00Z'))}</time>
                <strong>{catalog.formatCents(totalCents)}</strong>
              </li>
            {/each}
          </ul>
        {:else}
          <p>No completion dates available.</p>
        {/if}
      </section>

      <section class="card panel" aria-labelledby="repairs-title">
        <h2 id="repairs-title">Earnings by repair type</h2>
        {#if repairTotal > 0}<div class="pie" style:background={pie} aria-hidden="true"></div>{/if}
        <table aria-labelledby="repairs-title">
          <thead><tr><th scope="col">Repair type</th><th scope="col">Count</th><th scope="col">Earnings</th><th scope="col">Share</th></tr></thead>
          <tbody>
            {#each slices as row (row.id)}
              <tr>
                <th scope="row"><span class="swatch" style:background={row.color} aria-hidden="true"></span>{row.label}</th>
                <td>{row.count}</td><td>{catalog.formatCents(row.totalCents)}</td><td>{(row.share * 100).toFixed(1)}%</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </section>

      <section class="card panel" aria-labelledby="payment-title">
        <h2 id="payment-title">Earnings by payment method</h2>
        <ul class="payments">
          {#each payments as row (row.label)}
            <li>
              <div><strong>{row.label}</strong><span>{row.count} {row.count === 1 ? 'job' : 'jobs'}</span></div>
              <span class="track" aria-hidden="true"><span style:width={100 * row.totalCents / paymentPeak + '%'}></span></span>
              <strong>{catalog.formatCents(row.totalCents)}</strong>
            </li>
          {/each}
        </ul>
      </section>
    </div>
  {/if}
</div>

<style>
  .content { padding: 2rem clamp(1.1rem, 4vw, 3.5rem) 3rem; }
  .lead { margin-bottom: 1.35rem; font-size: clamp(1.5rem, 3vw, 2.6rem); font-weight: 650; letter-spacing: -.04em; }
  .metrics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; margin: 0 0 1rem; }
  .metric { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: .85rem; align-content: center; padding: 1rem; }
  .symbol { grid-row: span 2; align-self: center; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 50%; color: #156140; background: #dcf2e3; }
  .metric:nth-child(2) .symbol { color: var(--color-accent-strong); background: var(--color-accent-soft); }
  .metric:nth-child(3) .symbol { color: #665319; background: #f9edcf; }
  dt, .panel p, time, thead, .scale, .payments li div span { color: var(--color-ink-muted); }
  dd { margin: 0; font-size: clamp(1.35rem, 2.4vw, 2rem); font-weight: 750; letter-spacing: -.035em; overflow-wrap: anywhere; }
  .details { display: grid; grid-template-columns: 1.2fr 1fr; align-items: start; gap: 1rem; }
  .panel { min-width: 0; padding: clamp(.9rem, 2vw, 1.65rem); }
  h2 { font-size: 1.3rem; letter-spacing: -.025em; }
  .panel p { margin-top: .25rem; }
  .line-chart { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: .5rem; margin-top: 1.2rem; }
  .scale { display: flex; flex-direction: column; justify-content: space-between; align-items: end; padding: .1rem 0; font-size: .8rem; }
  svg { display: block; width: 100%; height: 10rem; }
  .gridline { stroke: var(--color-border); vector-effect: non-scaling-stroke; }
  polyline { fill: none; stroke: var(--color-accent-strong); stroke-width: 2.5; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
  ellipse { fill: var(--color-accent-strong); }
  .trend-values, .payments { list-style: none; margin: 1rem 0 .2rem; padding: 0; font-variant-numeric: tabular-nums; font-size: .9rem; }
  .trend-values { display: flex; flex-wrap: wrap; gap: .45rem .75rem; }
  .trend-values li { display: grid; padding: .3rem .55rem; border-radius: 8px; background: var(--color-cream); }
  .pie { width: min(10rem, 65%); aspect-ratio: 1; margin: 1rem auto; border-radius: 50%; }
  .swatch { display: inline-block; width: .65rem; height: .65rem; margin-right: .35rem; border-radius: 50%; }
  .payments { display: grid; gap: .85rem; }
  .payments li { display: grid; grid-template-columns: 3.25rem minmax(1rem, 1fr) auto; gap: .65rem; align-items: center; }
  .payments li div { display: grid; }
  .track { display: block; height: .75rem; border-radius: 1rem; background: var(--color-accent-soft); }
  .track span { display: block; height: 100%; border-radius: inherit; background: var(--color-accent-strong); }
  table { width: 100%; border-collapse: collapse; margin-top: .8rem; font-size: .9rem; }
  th, td { padding: .6rem .35rem; border-bottom: 1px solid var(--color-border); text-align: right; }
  th:first-child { padding-left: 0; text-align: left; }
  tbody th { font-weight: 550; }
  td { font-variant-numeric: tabular-nums; }
  @media (max-width: 1160px) { .details { grid-template-columns: 1fr; } }
  @media (max-width: 650px) { .metrics { grid-template-columns: 1fr; } }
</style>
