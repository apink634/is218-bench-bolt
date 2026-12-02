<script lang="ts">
  import type { Snippet } from 'svelte';
  import { initials } from '../display';

  let {
    eyebrow,
    title,
    username,
    actions,
  }: { eyebrow: string; title: string; username: string; actions?: Snippet } = $props();
</script>

<div class="page-header">
  <div class="titles">
    <p class="kicker">{eyebrow}</p>
    <h1>{title}</h1>
  </div>
  <div class="right">
    {#if actions}{@render actions()}{/if}
    <span class="avatar" aria-hidden="true">{initials(username)}</span>
  </div>
</div>

<style>
  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 2rem clamp(1.25rem, 4vw, 3.5rem) 1.75rem;
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
  }

  .kicker {
    color: var(--color-ink-muted);
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  h1 {
    margin-top: 0.25rem;
    font-size: clamp(1.75rem, 3vw, 2.4rem);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.1;
  }

  .right {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .avatar {
    display: grid;
    place-items: center;
    width: 3.5rem;
    height: 3.5rem;
    border-radius: 50%;
    background: var(--color-avatar);
    color: var(--color-ink);
    font-weight: 700;
  }
  @media (max-width: 600px) {
    .page-header {
      flex-wrap: wrap;
      padding-top: 1.5rem;
    }

    .right {
      width: 100%;
    }

    .avatar {
      display: none;
    }
  }
</style>
