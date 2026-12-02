<!-- Placeholder so the Earnings nav link works; Phase 6 replaces this page. -->
<script lang="ts">
  import PageHeader from '../../../lib/components/PageHeader.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
</script>

<svelte:head>
  <title>Earnings · Bench & Bolts</title>
</svelte:head>

<PageHeader eyebrow="Financial overview" title="Earnings" username={data.user.username} />

<div class="content">
  <section class="card placeholder" aria-labelledby="earnings-title">
    <p class="eyebrow">Business overview</p>
    <h2 id="earnings-title">Earnings from completed repairs</h2>
    <p>Earnings from completed repairs will appear here.</p>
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
