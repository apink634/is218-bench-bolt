<!-- Multi-select grid of the 13 repair types with their prices (BuildSpec §7). -->
<script lang="ts">
  import { RepairCatalog } from '../domain/RepairCatalog';
  import type { RepairTypeId } from '../domain/types';

  let { selected = $bindable([]) }: { selected?: RepairTypeId[] } = $props();

  const catalog = new RepairCatalog();
</script>

<div class="grid">
  {#each RepairCatalog.entries as entry (entry.id)}
    <label class="option">
      <input type="checkbox" name="repairTypes" value={entry.id} bind:group={selected} />
      <span class="label">{entry.label}</span>
      <span class="price">+{catalog.formatCents(entry.priceCents)}</span>
    </label>
  {/each}
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(13.5rem, 1fr));
    gap: 0.75rem;
  }

  .option {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 0.75rem;
    min-height: 4.25rem;
    padding: 0.85rem 1rem;
    border: 1px solid var(--color-border);
    border-radius: 12px;
    background: var(--color-field);
    cursor: pointer;
  }

  .option:hover {
    border-color: var(--color-ink-muted);
  }

  .option:has(input:checked) {
    border-color: var(--color-accent-strong);
    background: var(--color-accent-soft);
  }

  .option:has(input:focus-visible) {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }

  input {
    width: 1.25rem;
    height: 1.25rem;
    margin: 0;
    accent-color: var(--color-accent-strong);
  }

  .label {
    font-size: 0.92rem;
    font-weight: 600;
    line-height: 1.3;
  }

  .price {
    color: var(--color-ink-muted);
    font-size: 0.88rem;
    font-weight: 600;
  }
</style>
