<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import RequestForm from '../../../lib/components/RequestForm.svelte';
  import { getContainer } from '../../../lib/container';
  import type { RepairIntake } from '../../../lib/domain/types';

  async function save(intake: RepairIntake) {
    const request = getContainer().requests.create(intake);
    await goto(resolve('/customer'), {
      state: { notice: `Request ${request.trackingNumber} submitted.` },
    });
  }
</script>

<svelte:head>
  <title>New repair request · Bench & Bolts</title>
</svelte:head>

<div class="content">
  <RequestForm
    eyebrow="New repair request"
    title="Tell us about your bike."
    submitLabel="Submit request"
    onsave={save}
  />
</div>

<style>
  .content {
    padding: 2.5rem clamp(1.25rem, 4vw, 3.5rem) 3.5rem;
  }
</style>
