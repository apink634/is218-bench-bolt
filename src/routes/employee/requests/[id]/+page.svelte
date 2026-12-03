<script lang="ts">
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { Camera, Wrench } from '@lucide/svelte';
  import EmployeeRequestActions from '../../../../lib/components/EmployeeRequestActions.svelte';
  import PageHeader from '../../../../lib/components/PageHeader.svelte';
  import StatusBadge from '../../../../lib/components/StatusBadge.svelte';
  import { getContainer } from '../../../../lib/container';
  import { RepairCatalog } from '../../../../lib/domain/RepairCatalog';
  import { statusLabel } from '../../../../lib/display';
  import { timeZone } from '../../../../lib/config';
  import type { RepairRequest } from '../../../../lib/domain/types';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  const { requests, catalog } = getContainer();
  const dates = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone });
  let updated = $state<RepairRequest>();
  const request = $derived(updated?.id === page.params.id ? updated : requests.getById(page.params.id ?? ''));
  const repairLabels = $derived(RepairCatalog.entries.filter((entry) => request?.repairTypes.includes(entry.id)).map((entry) => entry.label));
  let title = $state<HTMLHeadingElement>();
</script>

<svelte:head><title>Request details · Bench &amp; Bolts</title></svelte:head>
<PageHeader eyebrow="Repair requests" title={request?.repairItem ?? 'Repair request not found'} username={data.user.username} />

<div class="content">
  <a href={resolve('/employee')}>Back to dashboard</a>
  {#if request}
    {#key request.id}
      <section class="card details" aria-labelledby="details-title">
        <header class="summary">
          <div>
            <p class="eyebrow">Request details</p>
            <h2 id="details-title" tabindex="-1" bind:this={title}>Request #{request.trackingNumber}</h2>
            <p class="submitted">Submitted <time datetime={request.dateRequested}>{dates.format(new Date(request.dateRequested))}</time></p>
          </div>
          <StatusBadge status={request.status} />
        </header>

        <div class="customer-payment">
          <section class="customer" aria-labelledby="customer-title">
            <h3 id="customer-title" class="field-label">Customer</h3>
            <p class="customer-name">{request.username}</p>
            <p>{request.email}</p>
            <p>{request.phone}</p>
          </section>
          <dl class="payment">
            <div><dt>Total cost</dt><dd class="cost">{catalog.formatCents(request.totalCents)}</dd></div>
            <div><dt>Payment type</dt><dd>{request.paymentType === 'card' ? 'Card' : 'Cash'}</dd></div>
          </dl>
        </div>

        <section class="detail-group" aria-labelledby="repair-title">
          <h3 id="repair-title"><span class="group-icon"><Wrench size={19} aria-hidden="true" /></span>Repair information</h3>
          <dl class="repair-info">
            <div><dt>Repair item</dt><dd class="repair-item">{request.repairItem}</dd></div>
            <div>
              <dt>Repair types</dt>
              <dd>
                <ul class="repair-types">
                  {#each repairLabels as label (label)}
                    <li>{label}</li>
                  {/each}
                </ul>
              </dd>
            </div>
            <div class="description"><dt>Description from customer</dt><dd>{request.description}</dd></div>
          </dl>
        </section>

        <section class="detail-group" aria-labelledby="pictures-title">
          <h3 id="pictures-title"><span class="group-icon"><Camera size={19} aria-hidden="true" /></span>Pictures</h3>
          <dl class="pictures">
            <div><Camera size={23} aria-hidden="true" /><dt>Intake photo</dt><dd>{request.photoFileName ?? 'None'}</dd></div>
            <div><Camera size={23} aria-hidden="true" /><dt>Completion photo</dt><dd>{request.completionPhotoFileName ?? 'None'}</dd></div>
          </dl>
        </section>

        <dl class="metadata">
          <div><dt>Request ID</dt><dd>{request.id}</dd></div>
          <div><dt>Completed at</dt><dd>{request.completedAt ? dates.format(new Date(request.completedAt)) : 'Pending'}</dd></div>
          <div><dt>Last updated</dt><dd>{dates.format(new Date(request.updatedAt))}</dd></div>
        </dl>
        {#if request.status === 'requested' || request.status === 'in_progress'}
          <div class="actions">
            <EmployeeRequestActions {request} onchange={(next) => { updated = next; title?.focus(); }} />
          </div>
        {/if}
      </section>
      <section class="card history" aria-labelledby="history-title">
        <h2 id="history-title">Status history</h2>
        <ol>
          {#each request.statusHistory as event (event.status)}
            <li><strong>{statusLabel(event.status)}</strong> <time datetime={event.at}>{dates.format(new Date(event.at))}</time></li>
          {/each}
        </ol>
      </section>
    {/key}
  {/if}
</div>

<style>
  .content { display: grid; gap: 1rem; padding: 2rem clamp(1.1rem, 4vw, 3.5rem) 3rem; }
  a { color: var(--color-accent-strong); font-weight: 650; justify-self: start; }
  .details { --detail-padding: clamp(1rem, 3vw, 2rem); min-width: 0; }
  .summary, .customer, .payment, .detail-group, .metadata, .actions { padding: var(--detail-padding); }
  .summary { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; justify-content: space-between; }
  .summary h2 { font-size: clamp(1.5rem, 3vw, 2.25rem); }
  .eyebrow, dt, .field-label { font-size: .75rem; font-weight: 750; letter-spacing: .07em; text-transform: uppercase; }
  .eyebrow { color: var(--color-accent-strong); margin-bottom: .5rem; }
  .submitted { margin-top: .5rem; }
  .submitted, dt, time, .field-label, .customer p, .pictures dd { color: var(--color-ink-muted); }
  h2, h3, dl, dd, p { margin: 0; }
  dd, .customer p, .summary h2 { overflow-wrap: anywhere; }
  dd { margin-top: .35rem; }
  .customer-payment, .detail-group, .metadata, .actions { border-top: 1px solid var(--color-border); }
  .customer-payment, .metadata { background: var(--color-field); }
  .customer-payment, .payment, .repair-info, .pictures { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .payment { align-items: center; gap: 1rem; border-left: 1px solid var(--color-border); }
  .payment dd, .customer .customer-name { font-size: 1.25rem; font-weight: 750; }
  .customer .customer-name { color: var(--color-ink); margin: .35rem 0 .5rem; }
  .payment .cost { font-size: clamp(1.4rem, 3vw, 2rem); color: var(--color-accent-strong); }
  .detail-group { display: grid; grid-template-columns: minmax(12rem, 1fr) minmax(0, 3fr); gap: 1.25rem; align-items: start; }
  .detail-group h3 { display: flex; align-items: center; gap: .75rem; font-size: 1.05rem; }
  .group-icon { display: grid; place-items: center; flex: 0 0 2.5rem; height: 2.5rem; border-radius: .65rem; background: var(--color-accent-soft); color: var(--color-accent-strong); }
  .repair-info, .pictures { gap: 1rem; }
  .repair-item { font-weight: 750; }
  .repair-types { display: flex; flex-wrap: wrap; gap: .4rem; list-style: none; margin: 0; padding: 0; }
  .repair-types li { padding: .35rem .65rem; border-radius: .5rem; background: var(--color-cream); font-size: .875rem; }
  .description { grid-column: 1 / -1; padding: 1rem; border-radius: .75rem; background: var(--color-field); }
  .description dd { white-space: pre-wrap; }
  .pictures > div { display: grid; justify-items: center; align-content: center; min-height: 8rem; padding: 1rem; text-align: center; background: var(--color-field); border: 1px dashed var(--color-ink-muted); border-radius: .75rem; color: var(--color-ink-muted); }
  .pictures dt { margin-top: .65rem; color: var(--color-ink); text-transform: none; letter-spacing: normal; font-size: .95rem; }
  .metadata { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
  .metadata:last-child { border-end-start-radius: inherit; border-end-end-radius: inherit; }
  .metadata > :last-child { text-align: right; }
  .history { padding: clamp(1rem, 3vw, 2rem); }
  ol { margin-bottom: 0; padding-left: 1.5rem; }
  ol li + li { margin-top: .5rem; }
  @media (max-width: 68rem) {
    .detail-group { grid-template-columns: 1fr; }
  }
  @media (max-width: 42rem) {
    .customer-payment, .metadata { grid-template-columns: 1fr; }
    .payment { border-left: 0; border-top: 1px solid var(--color-border); }
    .metadata > :last-child { text-align: left; }
  }
  @media (max-width: 28rem) {
    .repair-info, .pictures { grid-template-columns: 1fr; }
  }
</style>
