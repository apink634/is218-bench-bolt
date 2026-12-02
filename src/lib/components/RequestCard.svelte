<!-- One row in the customer's request list (BuildSpec §6). -->
<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import Clock from '@lucide/svelte/icons/clock';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Settings from '@lucide/svelte/icons/settings';
  import Wrench from '@lucide/svelte/icons/wrench';
  import StatusBadge from './StatusBadge.svelte';
  import { shortDate } from '../display';
  import { RepairCatalog } from '../domain/RepairCatalog';
  import type { RepairRequest } from '../domain/types';

  let { request, onedit }: { request: RepairRequest; onedit: (request: RepairRequest) => void } =
    $props();

  const catalog = new RepairCatalog();
  const icons = { requested: Settings, in_progress: Wrench, complete: Check, overdue: Clock };
  const Icon = $derived(icons[request.status]);
  const editable = $derived(request.status === 'requested');
  const repairs = $derived(
    RepairCatalog.entries
      .filter((entry) => request.repairTypes.includes(entry.id))
      .map((entry) => entry.label)
      .join(', '),
  );
  const dateLine = $derived(
    request.status === 'complete' && request.completedAt
      ? `Completed ${shortDate(request.completedAt)}`
      : `Submitted ${shortDate(request.dateRequested)}`,
  );
</script>

<article class="row" aria-labelledby="request-{request.id}">
  <span class="tile" aria-hidden="true"><Icon size={20} /></span>

  <div class="details">
    <h3 id="request-{request.id}">{request.repairItem}</h3>
    <p class="meta">
      <span class="visually-hidden">Tracking number</span>
      {request.trackingNumber} · {dateLine}
    </p>
    <p class="repairs">{repairs}</p>
  </div>

  <div class="status"><StatusBadge status={request.status} /></div>

  <p class="total">
    <span class="visually-hidden">Total cost</span>
    {catalog.formatCents(request.totalCents)}
  </p>

  <button
    type="button"
    class="button button-secondary edit"
    class:locked={!editable}
    aria-disabled={editable ? undefined : 'true'}
    aria-label="Edit request {request.trackingNumber}"
    onclick={() => onedit(request)}
  >
    <Pencil size={16} aria-hidden="true" />
    <span aria-hidden="true">Edit request</span>
  </button>
</article>

<style>
  .row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto 6.5rem auto;
    align-items: center;
    gap: 1rem 1.5rem;
    padding: 1.4rem 2.25rem;
    border-top: 1px solid var(--color-border);
  }

  .tile {
    display: grid;
    place-items: center;
    width: 3.5rem;
    height: 3.5rem;
    border-radius: 12px;
    background: #f1eee8;
    color: var(--color-ink-muted);
  }

  h3 {
    font-size: 1.05rem;
    font-weight: 700;
  }

  .meta,
  .repairs {
    color: var(--color-ink-muted);
    font-size: 0.85rem;
  }

  .repairs {
    margin-top: 0.15rem;
  }

  .total {
    font-weight: 600;
    text-align: right;
  }

  .edit {
    min-height: 2.6rem;
    padding: 0.5rem 1rem;
  }

  .edit.locked {
    border-style: dashed;
    color: var(--color-ink-muted);
    cursor: not-allowed;
  }

  @media (max-width: 760px) {
    .row {
      grid-template-columns: auto minmax(0, 1fr) auto;
      padding: 1.25rem;
    }

    .status {
      grid-column: 2;
    }

    .total {
      grid-column: 3;
      grid-row: 1;
    }

    .edit {
      grid-column: 2 / -1;
      justify-self: start;
    }
  }
</style>
