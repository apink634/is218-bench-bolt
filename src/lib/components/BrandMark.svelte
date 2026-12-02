<script lang="ts">
  import Wrench from '@lucide/svelte/icons/wrench';
</script>

<span class="brand">
  <span class="tile" aria-hidden="true"><Wrench size={22} strokeWidth={2.25} /></span>
  <span class="words">
    <span class="name">Bench <span class="amp">&amp;</span> Bolts</span>
    <span class="tagline">Repair workshop</span>
  </span>
</span>

<style>
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 0.85rem;
  }

  .tile {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 12px;
    background: var(--color-accent);
    color: #ffffff;
    flex-shrink: 0;
  }

  .words {
    display: grid;
    line-height: 1.15;
  }

  .name {
    color: var(--color-sidebar-text);
    font-size: 1.15rem;
    font-weight: 800;
    letter-spacing: 0.01em;
    text-transform: uppercase;
  }

  .amp {
    color: var(--color-accent);
  }

  .tagline {
    color: var(--color-sidebar-muted);
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
  }
</style>
