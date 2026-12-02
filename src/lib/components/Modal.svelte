<!--
  The single pop-up component for the whole app (BuildSpec §6).
  Built on the native <dialog>: focus moves in on open and returns to the trigger on close,
  and Esc closes it.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    open = $bindable(false),
    title,
    children,
    actions,
    onclose,
  }: {
    open?: boolean;
    title: string;
    children?: Snippet;
    actions?: Snippet;
    onclose?: () => void;
  } = $props();

  const uid = $props.id();
  const titleId = `modal-title-${uid}`;
  let dialog: HTMLDialogElement | undefined = $state();

  $effect(() => {
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  });

  function handleClose() {
    open = false;
    onclose?.();
  }
</script>

<dialog bind:this={dialog} aria-labelledby={titleId} onclose={handleClose}>
  <h2 id={titleId}>{title}</h2>
  {#if children}
    <div class="body">{@render children()}</div>
  {/if}
  <div class="actions">
    {#if actions}
      {@render actions()}
    {:else}
      <button type="button" class="button button-primary" onclick={() => (open = false)}>OK</button>
    {/if}
  </div>
</dialog>

<style>
  dialog {
    width: min(28rem, calc(100vw - 2rem));
    padding: 1.75rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-card);
    background: var(--color-surface);
    color: var(--color-ink);
    box-shadow: 0 24px 48px rgb(28 26 23 / 0.18);
  }

  dialog::backdrop {
    background: rgb(28 26 23 / 0.45);
  }

  h2 {
    font-size: 1.25rem;
    letter-spacing: -0.01em;
  }

  .body {
    margin-top: 0.75rem;
    color: var(--color-ink-muted);
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    margin-top: 1.5rem;
  }
</style>
