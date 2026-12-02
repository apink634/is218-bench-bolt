<script lang="ts">
  import PageHeader from '../../lib/components/PageHeader.svelte';
  import { displayName, greeting, longDate } from '../../lib/display';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  const now = new Date();
</script>

<svelte:head>
  <title>Dashboard · Bench & Bolts</title>
</svelte:head>

<PageHeader
  eyebrow={longDate(now)}
  title={`${greeting(now)}, ${displayName(data.user.username)}`}
  username={data.user.username}
/>

<div class="content">
  <section class="card placeholder" aria-labelledby="overview-title">
    <p class="eyebrow">Shop overview</p>
    <h2 id="overview-title">Everything that needs your attention.</h2>
    <p>Repair requests will appear here.</p>
  </section>
</div>

<style>
  .content {
    padding: 2.5rem clamp(1.25rem, 4vw, 3.5rem);
  }

  .placeholder {
    padding: 2rem;
  }

  h2 {
    margin: 0.4rem 0 0.35rem;
    font-size: 1.6rem;
    letter-spacing: -0.02em;
  }

  .placeholder p:last-child {
    color: var(--color-ink-muted);
  }
</style>
