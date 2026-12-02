<script lang="ts">
  import Modal from './Modal.svelte';
  import { getContainer } from '../container';
  import type { RepairRequest } from '../domain/types';

  let { request, onchange }: { request: RepairRequest; onchange: (updated: RepairRequest) => void } = $props();
  let skipOpen = $state(false);
  let confirmOpen = $state(false);
  let notifiedOpen = $state(false);
  let errorOpen = $state(false);
  let errorMessage = $state('');
  let photo = $state<string | null>(null);
  let completed = $state<RepairRequest>();
  const photoId = $props.id();

  function markComplete() {
    if (request.status === 'requested') {
      skipOpen = true;
    } else {
      photo = null;
      confirmOpen = true;
    }
  }

  function changeStatus(target: 'in_progress' | 'complete') {
    try {
      const updated = getContainer().requests.changeStatus(request.id, target, photo);
      if (target === 'complete') {
        completed = updated;
        confirmOpen = false;
      } else {
        onchange(updated);
      }
    } catch (error) {
      confirmOpen = false;
      errorMessage = error instanceof Error ? error.message : 'Unable to update the request.';
      errorOpen = true;
    }
  }
</script>

<div class="actions">
  {#if request.status === 'requested'}
    <button type="button" class="button button-primary" onclick={() => changeStatus('in_progress')}>Mark In Progress</button>
  {/if}
  {#if request.status === 'requested' || request.status === 'in_progress'}
    <button type="button" class="button button-secondary" onclick={markComplete}>Mark Complete</button>
  {/if}
</div>

<Modal bind:open={skipOpen} title="Invalid action">
  <p>Invalid action: please move this request to In Progress first.</p>
</Modal>
<Modal bind:open={confirmOpen} title="Confirm completion" onclose={() => { if (completed) notifiedOpen = true; }}>
  <p>Are you sure that this is a fully complete order? You cannot undo this action.</p>
  <label for={photoId}>Upload photo of repair (optional)</label>
  {#if confirmOpen}
    <input id={photoId} type="file" accept="image/*" onchange={(event) => (photo = event.currentTarget.files?.[0]?.name ?? null)} />
  {/if}
  {#snippet actions()}
    <button type="button" class="button button-secondary" onclick={() => (confirmOpen = false)}>Cancel</button>
    <button type="button" class="button button-primary" onclick={() => changeStatus('complete')}>Confirm</button>
  {/snippet}
</Modal>
<Modal bind:open={notifiedOpen} title="Repair completed" onclose={() => {
  if (completed) onchange(completed);
  completed = undefined;
}}>
  <p>Customer has been notified of repair completion.</p>
</Modal>
<Modal bind:open={errorOpen} title="Unable to update request"><p>{errorMessage}</p></Modal>

<style>
  .actions { display: flex; flex-wrap: wrap; gap: .5rem; }
  label { display: block; margin-top: 1rem; font-weight: 600; }
  input { max-width: 100%; margin-top: .35rem; }
</style>
