<script lang="ts">
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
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
      <section class="card" aria-labelledby="details-title">
        <div class="summary">
          <h2 id="details-title" tabindex="-1" bind:this={title}>Request #{request.trackingNumber}</h2>
          <StatusBadge status={request.status} />
        </div>
        <dl>
          <div><dt>Customer</dt><dd>{request.username}</dd></div>
          <div><dt>Date requested</dt><dd>{dates.format(new Date(request.dateRequested))}</dd></div>
          <div><dt>Phone</dt><dd>{request.phone}</dd></div>
          <div><dt>Email</dt><dd>{request.email}</dd></div>
          <div><dt>Repair item</dt><dd>{request.repairItem}</dd></div>
          <div><dt>Repair types</dt><dd>{repairLabels.join(', ')}</dd></div>
          <div><dt>Payment type</dt><dd>{request.paymentType === 'card' ? 'Card' : 'Cash'}</dd></div>
          <div><dt>Total cost</dt><dd>{catalog.formatCents(request.totalCents)}</dd></div>
          <div><dt>Intake photo</dt><dd>{request.photoFileName ?? 'None'}</dd></div>
          <div><dt>Completion photo</dt><dd>{request.completionPhotoFileName ?? 'None'}</dd></div>
          <div><dt>Completed at</dt><dd>{request.completedAt ? dates.format(new Date(request.completedAt)) : 'Pending'}</dd></div>
          <div><dt>Last updated</dt><dd>{dates.format(new Date(request.updatedAt))}</dd></div>
          <div><dt>Request ID</dt><dd>{request.id}</dd></div>
          <div class="description"><dt>Description</dt><dd>{request.description}</dd></div>
        </dl>
        <EmployeeRequestActions {request} onchange={(next) => { updated = next; title?.focus(); }} />
      </section>
      <section class="card" aria-labelledby="history-title">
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
  section { padding: clamp(1rem, 3vw, 2rem); }
  .summary { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; justify-content: space-between; }
  dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: 1rem; margin: 1.25rem 0; }
  dt, time { color: var(--color-ink-muted); }
  dd { margin: 0; overflow-wrap: anywhere; }
  .description { grid-column: 1 / -1; }
  ol { margin-bottom: 0; padding-left: 1.5rem; }
  li + li { margin-top: .5rem; }
</style>
