<script lang="ts">
  import { untrack } from 'svelte';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import Modal from '../../../../../lib/components/Modal.svelte';
  import RequestForm from '../../../../../lib/components/RequestForm.svelte';
  import { getContainer } from '../../../../../lib/container';
  import type { RepairIntake } from '../../../../../lib/domain/types';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  const request = untrack(() => data.request);
  const editable = request.status === 'requested';
  let lockedOpen = $state(!editable);

  async function save(intake: RepairIntake) {
    const updated = getContainer().requests.update(request.id, intake);
    await goto(resolve('/customer'), {
      state: { notice: `Request ${updated.trackingNumber} updated.` },
    });
  }

  function backToList() {
    void goto(resolve('/customer'), { replaceState: true });
  }
</script>

<svelte:head>
  <title>Edit request {request.trackingNumber} · Bench & Bolts</title>
</svelte:head>

<div class="content">
  {#if editable}
    <RequestForm
      initial={request}
      eyebrow="Edit request {request.trackingNumber}"
      title="Update your repair request."
      submitLabel="Save changes"
      onsave={save}
    />
  {:else}
    <h1 class="visually-hidden">Edit request {request.trackingNumber}</h1>
  {/if}
</div>

<Modal bind:open={lockedOpen} title="Changes unavailable" onclose={backToList}>
  <p>
    Change request no longer possible as the repair order is being processed. Please contact the
    store for assistance.
  </p>
</Modal>

<style>
  .content {
    padding: 2.5rem clamp(1.25rem, 4vw, 3.5rem) 3.5rem;
  }
</style>
