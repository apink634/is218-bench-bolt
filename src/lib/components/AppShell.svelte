<script lang="ts">
  import type { Snippet } from 'svelte';
  import AppHeader, { type NavItem } from './AppHeader.svelte';
  import type { RouteId } from '$app/types';
  import type { UserSession } from '../domain/types';

  let {
    user,
    items,
    homePath,
    children,
  }: { user: UserSession; items: NavItem[]; homePath: RouteId; children: Snippet } = $props();
</script>

<a class="skip-link" href="#main">Skip to main content</a>
<div class="shell">
  <AppHeader {user} {items} {homePath} />
  <main id="main" tabindex="-1">
    {@render children()}
  </main>
</div>

<style>
  .shell {
    display: grid;
    grid-template-columns: 19rem 1fr;
    min-height: 100vh;
  }

  main {
    min-width: 0;
  }

  main:focus {
    outline: none;
  }

  .skip-link {
    position: absolute;
    top: -3rem;
    left: 1rem;
    z-index: 10;
    padding: 0.6rem 1rem;
    border-radius: var(--radius-control);
    background: var(--color-surface);
    color: var(--color-ink);
    font-weight: 600;
  }

  .skip-link:focus {
    top: 1rem;
  }

  @media (max-width: 860px) {
    .shell {
      grid-template-columns: 1fr;
      grid-template-rows: auto 1fr;
    }
  }
</style>
