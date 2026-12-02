<script lang="ts">
  import { resolve } from '$app/paths';
  import { statusLabel } from '../display';
  import type { RequestStatus } from '../domain/types';

  let { selected, counts }: { selected: RequestStatus; counts: Record<RequestStatus, number> } = $props();
  const statuses: RequestStatus[] = ['requested', 'in_progress', 'complete', 'overdue'];
</script>

<nav aria-label="Request status">
  {#each statuses as status (status)}
    <a href={resolve(`/employee?tab=${status}`)} aria-current={selected === status ? 'page' : undefined}>
      {statusLabel(status)} <span>{counts[status]}</span>
    </a>
  {/each}
</nav>

<style>
  nav { display: flex; flex-wrap: wrap; gap: .25rem; padding: .3rem; border-radius: 12px; background: var(--color-cream); }
  a { display: inline-flex; align-items: center; gap: .4rem; padding: .55rem .7rem; border-radius: 9px; color: var(--color-ink-muted); text-decoration: none; font-size: .875rem; font-weight: 700; }
  a[aria-current] { color: var(--color-ink); background: white; box-shadow: 0 1px 6px #0001; }
  span { min-width: 1.5rem; padding: .08rem .3rem; border-radius: 100px; background: var(--color-border); text-align: center; }
  a[aria-current] span { background: var(--color-accent-soft); color: var(--color-accent-strong); }
</style>
