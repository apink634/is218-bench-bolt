<script lang="ts">
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import Wrench from '@lucide/svelte/icons/wrench';
  import PageHeader from '../../lib/components/PageHeader.svelte';
  import StatusBadge from '../../lib/components/StatusBadge.svelte';
  import Tabs from '../../lib/components/Tabs.svelte';
  import EmployeeRequestActions from '../../lib/components/EmployeeRequestActions.svelte';
  import { getContainer } from '../../lib/container';
  import { displayName, greeting, longDate, shortDate } from '../../lib/display';
  import type { RequestStatus } from '../../lib/domain/types';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  const now = new Date();
  const { requests, catalog } = getContainer();
  let revision = $state(0);
  let queueHeader = $state<HTMLDivElement>();
  const all = $derived.by(() => {
    void revision;
    return requests.listForEmployee();
  });
  const groups = $derived({
    requested: all.filter((request) => request.status === 'requested'),
    in_progress: all.filter((request) => request.status === 'in_progress'),
    complete: all.filter((request) => request.status === 'complete'),
    overdue: [],
  });
  const selected = $derived.by((): RequestStatus => {
    const tab = page.url.searchParams.get('tab');
    return tab === 'in_progress' || tab === 'complete' || tab === 'overdue' ? tab : 'requested';
  });
  const empty: Record<RequestStatus, string> = {
    requested: 'No requested repairs.',
    in_progress: 'No repairs in progress.',
    complete: 'No completed repairs.',
    overdue: 'No overdue requests.',
  };
</script>

<svelte:head><title>Dashboard · Bench &amp; Bolts</title></svelte:head>

<PageHeader eyebrow={longDate(now)} title={`${greeting(now)}, ${displayName(data.user.username)}`} username={data.user.username} />

<div class="content">
  <section class="overview" aria-labelledby="overview-title">
    <div>
      <p class="eyebrow">Shop overview</p>
      <h2 id="overview-title">Everything that needs your attention.</h2>
    </div>
    <dl>
      <div><dt>Open repairs</dt><dd>{groups.requested.length + groups.in_progress.length}</dd></div>
      <div><dt>Completed repairs</dt><dd>{groups.complete.length}</dd></div>
    </dl>
  </section>
  <section class="card queue" id="repair-requests" aria-labelledby="queue-title">
    <div class="queue-header" tabindex="-1" bind:this={queueHeader}>
      <div><h2 id="queue-title">Repair requests</h2><p>Track each job by status</p></div>
      <Tabs {selected} counts={{ requested: groups.requested.length, in_progress: groups.in_progress.length, complete: groups.complete.length, overdue: 0 }} />
    </div>
    {#if groups[selected].length}
      <ul>
        {#each groups[selected] as request (request.id)}
          <li>
            <article aria-label={request.repairItem}>
              <div class="repair">
                <span class="icon"><Wrench size={22} aria-hidden="true" /></span>
                <div>
                  <h3>{request.repairItem}</h3>
                  <p>{request.username} · #{request.trackingNumber}</p>
                </div>
              </div>
              <StatusBadge status={request.status} />
              <p>{shortDate(request.dateRequested)} · {catalog.formatCents(request.totalCents)}</p>
              <a href={resolve('/employee/requests/[id]', { id: request.id })}>View details</a>
              <EmployeeRequestActions {request} onchange={() => {
                revision += 1;
                queueHeader?.focus();
              }} />
            </article>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="empty">{empty[selected]}</p>
    {/if}
  </section>
</div>

<style>
  .content { padding: 0 clamp(1.1rem, 4vw, 3.5rem) 3rem; }
  .overview { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1.5rem 3rem; padding: clamp(2rem, 7vw, 6.25rem) clamp(0rem, 1vw, 1.5rem); }
  .overview h2 { margin-top: .55rem; font-size: clamp(1.75rem, 3vw, 3rem); font-weight: 600; letter-spacing: -.045em; line-height: 1.12; }
  dl { display: flex; gap: clamp(1.25rem, 3vw, 3rem); margin: 0; }
  dl div { display: flex; flex-direction: column-reverse; }
  dd { margin: 0; font-size: 2.75rem; font-weight: 750; line-height: 1.15; }
  dt, p:not(.eyebrow) { color: var(--color-ink-muted); }
  .queue-header, article { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; padding: 1.4rem clamp(1rem, 3vw, 2rem); }
  .queue-header h2 { font-size: 1.5rem; font-weight: 650; letter-spacing: -.035em; }
  ul { margin: 0; padding: 0; list-style: none; }
  li, .empty { border-top: 1px solid var(--color-border); }
  .repair { display: flex; align-items: center; gap: .9rem; min-width: min(100%, 16rem); }
  h3 { font-size: 1.1rem; overflow-wrap: anywhere; }
  .icon { display: grid; flex: 0 0 3.2rem; height: 3.2rem; place-items: center; border-radius: 12px; background: var(--color-cream); color: var(--color-ink-muted); }
  a { color: var(--color-accent-strong); font-weight: 650; }
  .empty { padding: 1.5rem clamp(1rem, 3vw, 2rem); }
</style>
