<script lang="ts">
  import CircleCheck from '@lucide/svelte/icons/circle-check';
  import Plus from '@lucide/svelte/icons/plus';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import Modal from '../../lib/components/Modal.svelte';
  import PageHeader from '../../lib/components/PageHeader.svelte';
  import RequestCard from '../../lib/components/RequestCard.svelte';
  import { getContainer } from '../../lib/container';
  import { displayName, pluralize } from '../../lib/display';
  import type { RepairRequest } from '../../lib/domain/types';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  const requests = getContainer().requests.listForCustomer();
  let lockedOpen = $state(false);

  function handleEdit(request: RepairRequest) {
    if (request.status === 'requested') {
      void goto(resolve('/customer/requests/[id]/edit', { id: request.id }));
    } else {
      lockedOpen = true;
    }
  }
</script>

<svelte:head>
  <title>My repairs · Bench & Bolts</title>
</svelte:head>

<PageHeader eyebrow="Welcome back" title={`Hi, ${displayName(data.user.username)}`} username={data.user.username}>
  {#snippet actions()}
    <a class="button button-primary" href={resolve('/customer/new')}>
      <Plus size={18} aria-hidden="true" />
      New repair request
    </a>
  {/snippet}
</PageHeader>

<div class="content">
  {#if page.state.notice}
    <p class="notice" role="status">
      <CircleCheck size={18} aria-hidden="true" />
      {page.state.notice}
    </p>
  {/if}

  <section class="card history" aria-labelledby="history-title">
    <div class="history-head">
      <div>
        <p class="eyebrow">Request history</p>
        <h2 id="history-title">Your past requests</h2>
        <p class="sub">Track recent repairs and review their current status.</p>
      </div>
      <span class="count">{pluralize(requests.length, 'request')}</span>
    </div>

    {#if requests.length}
      <div class="list">
        {#each requests as request (request.id)}
          <RequestCard {request} onedit={handleEdit} />
        {/each}
      </div>
    {:else}
      <div class="empty">
        <p>You have no repair requests yet.</p>
        <a class="button button-secondary" href={resolve('/customer/new')}>Start a repair request</a>
      </div>
    {/if}
  </section>
</div>

<Modal bind:open={lockedOpen} title="Changes unavailable">
  <p>
    Change request no longer possible as the repair order is being processed. Please contact the
    store for assistance.
  </p>
</Modal>

<style>
  .content {
    display: grid;
    gap: 1.5rem;
    padding: 2.5rem clamp(1.25rem, 4vw, 3.5rem);
  }

  .notice {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.9rem 1.1rem;
    border: 1px solid #b9e2c6;
    border-radius: var(--radius-control);
    background: #e9f7ee;
    color: #17633a;
    font-weight: 600;
  }

  .history-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    padding: 2rem 2.25rem 1.6rem;
  }

  h2 {
    margin-top: 0.5rem;
    font-size: 1.6rem;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .sub {
    margin-top: 0.3rem;
    color: var(--color-ink-muted);
    font-size: 0.92rem;
  }

  .count {
    padding: 0.35rem 0.8rem;
    border-radius: 999px;
    background: #f1eee8;
    color: var(--color-ink-muted);
    font-size: 0.82rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .empty {
    display: grid;
    justify-items: start;
    gap: 1rem;
    padding: 2rem 2.25rem 2.25rem;
    border-top: 1px solid var(--color-border);
    color: var(--color-ink-muted);
  }

  @media (max-width: 760px) {
    .history-head,
    .empty {
      padding-inline: 1.25rem;
    }
  }
</style>
