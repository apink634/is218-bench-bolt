<!--
  Intake form for new and edited requests (BuildSpec §5).
  The photo is always optional: it is never validated and never blocks a save.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { resolve } from '$app/paths';
  import Modal from './Modal.svelte';
  import RepairTypePicker from './RepairTypePicker.svelte';
  import { pluralize } from '../display';
  import { RepairCatalog } from '../domain/RepairCatalog';
  import { IntakeValidationError, type IntakeErrors } from '../domain/RequestValidator';
  import type { PaymentType, RepairIntake, RepairRequest, RepairTypeId } from '../domain/types';

  let {
    initial,
    eyebrow,
    title,
    submitLabel,
    onsave,
  }: {
    initial?: RepairRequest;
    eyebrow: string;
    title: string;
    submitLabel: string;
    onsave: (intake: RepairIntake) => void | Promise<void>;
  } = $props();

  const catalog = new RepairCatalog();
  // The form edits its own copy; later changes to `initial` don't reset what the user typed.
  const start = untrack(() => initial);

  let phone = $state(start?.phone ?? '');
  let email = $state(start?.email ?? '');
  let repairItem = $state(start?.repairItem ?? '');
  let repairTypes: RepairTypeId[] = $state(start ? [...start.repairTypes] : []);
  let description = $state(start?.description ?? '');
  let paymentType: PaymentType | '' = $state(start?.paymentType ?? '');
  let photoFileName: string | null | undefined = $state(undefined);

  let fieldErrors: IntakeErrors['fields'] = $state({});
  let incompleteOpen = $state(false);
  let saving = $state(false);

  const totalCents = $derived(catalog.totalCents(repairTypes));
  const total = $derived(catalog.formatCents(totalCents));
  const servicesSelected = $derived(pluralize(repairTypes.length, 'service') + ' selected');

  function handlePhoto(event: Event) {
    const file = (event.currentTarget as HTMLInputElement).files?.[0];
    photoFileName = file ? file.name : null;
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (saving) return;
    fieldErrors = {};
    saving = true;
    try {
      await onsave({
        phone,
        email,
        repairItem,
        repairTypes,
        description,
        paymentType,
        ...(photoFileName === undefined ? {} : { photoFileName }),
      });
    } catch (error) {
      if (!(error instanceof IntakeValidationError)) throw error;
      if (error.errors.form) {
        incompleteOpen = true;
      } else {
        fieldErrors = error.errors.fields;
      }
    } finally {
      saving = false;
    }
  }
</script>

<div class="intro">
  <div>
    <p class="eyebrow">{eyebrow}</p>
    <h1>{title}</h1>
    <p class="lead">Select everything that needs attention. Your total cost updates as you go.</p>
  </div>
  <div class="total-box" aria-live="polite">
    <p class="total-label">Total cost</p>
    <p class="total-amount">{total}</p>
    <p class="total-count">{servicesSelected}</p>
  </div>
</div>

<form class="card" onsubmit={handleSubmit} novalidate>
  <section class="section" aria-labelledby="details-title">
    <div class="section-head">
      <span class="step" aria-hidden="true">01</span>
      <div>
        <h2 id="details-title">Your details</h2>
        <p>How the shop can reach you</p>
      </div>
    </div>
    <div class="fields two">
      <div class="field">
        <label for="phone">Phone number <span class="req" aria-hidden="true">*</span></label>
        <input
          id="phone"
          type="tel"
          autocomplete="tel"
          placeholder="(555) 123-4567"
          aria-required="true"
          aria-invalid={fieldErrors.phone ? 'true' : undefined}
          aria-describedby={fieldErrors.phone ? 'phone-error' : undefined}
          bind:value={phone}
        />
        {#if fieldErrors.phone}<p id="phone-error" class="field-error">{fieldErrors.phone}</p>{/if}
      </div>
      <div class="field">
        <label for="email">Email <span class="req" aria-hidden="true">*</span></label>
        <input
          id="email"
          type="email"
          autocomplete="email"
          placeholder="you@example.com"
          aria-required="true"
          aria-invalid={fieldErrors.email ? 'true' : undefined}
          aria-describedby={fieldErrors.email ? 'email-error' : undefined}
          bind:value={email}
        />
        {#if fieldErrors.email}<p id="email-error" class="field-error">{fieldErrors.email}</p>{/if}
      </div>
      <div class="field wide">
        <label for="repair-item">Repair item <span class="req" aria-hidden="true">*</span></label>
        <input
          id="repair-item"
          placeholder="e.g. Trek commuter bike, blue"
          aria-required="true"
          bind:value={repairItem}
        />
      </div>
    </div>
  </section>

  <fieldset class="section">
    <legend class="visually-hidden">Type of repair (select at least one)</legend>
    <div class="section-head" aria-hidden="true">
      <span class="step">02</span>
      <div>
        <p class="section-title">Type of repair</p>
        <p>Select all that apply · at least one is required</p>
      </div>
    </div>
    <div class="fields">
      <RepairTypePicker bind:selected={repairTypes} />
    </div>
  </fieldset>

  <section class="section" aria-labelledby="about-title">
    <div class="section-head">
      <span class="step" aria-hidden="true">03</span>
      <div>
        <h2 id="about-title">About the repair</h2>
        <p>Tell us what's going on</p>
      </div>
    </div>
    <div class="fields">
      <div class="field">
        <label for="description">Description of repair needed <span class="req" aria-hidden="true">*</span></label>
        <textarea
          id="description"
          rows="4"
          placeholder="What's wrong, and when did it start?"
          aria-required="true"
          bind:value={description}
        ></textarea>
      </div>
      <div class="field">
        <label for="photo">Upload photo (optional)</label>
        <input id="photo" class="file" type="file" accept="image/*" onchange={handlePhoto} />
        {#if photoFileName === undefined && start?.photoFileName}
          <p class="hint">Current photo: {start.photoFileName}</p>
        {/if}
      </div>
    </div>
  </section>

  <fieldset class="section">
    <legend class="visually-hidden">Payment type</legend>
    <div class="section-head" aria-hidden="true">
      <span class="step">04</span>
      <div>
        <p class="section-title">Payment</p>
        <p>How you'll pay at pickup</p>
      </div>
    </div>
    <div class="fields payment">
      <label class="choice">
        <input type="radio" name="paymentType" value="card" bind:group={paymentType} />
        Card
      </label>
      <label class="choice">
        <input type="radio" name="paymentType" value="cash" bind:group={paymentType} />
        Cash
      </label>
    </div>
  </fieldset>

  <div class="footer">
    <p class="footer-total"><span>Total cost</span> <strong>{total}</strong></p>
    <div class="footer-actions">
      <a class="button button-secondary" href={resolve('/customer')}>Cancel</a>
      <button type="submit" class="button button-primary" disabled={saving}>{submitLabel}</button>
    </div>
  </div>
</form>

<Modal bind:open={incompleteOpen} title="Missing information">
  <p>All fields must be completed.</p>
</Modal>

<style>
  .intro {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1.5rem 3rem;
    margin-bottom: 2rem;
  }

  h1 {
    margin-top: 0.75rem;
    font-size: clamp(2.2rem, 5vw, 3.4rem);
    font-weight: 600;
    letter-spacing: -0.045em;
    line-height: 1.05;
  }

  .lead {
    margin-top: 0.9rem;
    color: var(--color-ink-muted);
    font-size: 1.05rem;
  }

  .total-box {
    padding-left: 2rem;
    border-left: 1px solid var(--color-border);
  }

  .total-label,
  .total-count {
    color: var(--color-ink-muted);
    font-size: 0.9rem;
  }

  .total-amount {
    font-size: 2.6rem;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.15;
  }

  form {
    overflow: hidden;
  }

  .section {
    display: grid;
    grid-template-columns: minmax(12rem, 16rem) 1fr;
    gap: 1.5rem 3rem;
    margin: 0;
    padding: 2.25rem 2.5rem;
    border: 0;
    border-top: 1px solid var(--color-border);
  }

  .section:first-child {
    border-top: 0;
  }

  .section-head {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
  }

  .step {
    display: grid;
    place-items: center;
    width: 2.6rem;
    height: 2.6rem;
    flex-shrink: 0;
    border-radius: 10px;
    background: var(--color-accent-soft);
    color: var(--color-accent-strong);
    font-size: 0.82rem;
    font-weight: 700;
  }

  h2,
  .section-title {
    font-size: 1.25rem;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .section-head p:not(.section-title) {
    margin-top: 0.2rem;
    color: var(--color-ink-muted);
    font-size: 0.85rem;
  }

  .fields {
    display: grid;
    gap: 1.25rem;
  }

  .fields.two {
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  }

  .field {
    display: grid;
    gap: 0.45rem;
    align-content: start;
  }

  .field.wide {
    grid-column: 1 / -1;
  }

  label {
    font-size: 0.92rem;
    font-weight: 600;
  }

  .req {
    color: var(--color-accent-strong);
  }

  input:not([type='checkbox'], [type='radio']),
  textarea {
    width: 100%;
    min-height: 3.25rem;
    padding: 0.75rem 1.1rem;
    border: 1px solid var(--color-border);
    border-radius: 12px;
    background: var(--color-field);
  }

  textarea {
    resize: vertical;
  }

  input::placeholder,
  textarea::placeholder {
    color: #827c72;
  }

  input.file {
    padding: 0.55rem 0.7rem;
    color: var(--color-ink-muted);
  }

  input.file::file-selector-button {
    margin-right: 0.9rem;
    padding: 0.5rem 1rem;
    border: 1px solid var(--color-border);
    border-radius: 8px;
    background: var(--color-surface);
    color: var(--color-ink);
    font-weight: 600;
    cursor: pointer;
  }

  [aria-invalid='true'] {
    border-color: var(--color-danger) !important;
  }

  .field-error {
    color: var(--color-danger);
    font-size: 0.88rem;
    font-weight: 600;
  }

  .hint {
    color: var(--color-ink-muted);
    font-size: 0.85rem;
  }

  .payment {
    grid-template-columns: repeat(auto-fill, minmax(10rem, 13rem));
  }

  .choice {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-height: 3.5rem;
    padding: 0.85rem 1.1rem;
    border: 1px solid var(--color-border);
    border-radius: 12px;
    background: var(--color-field);
    font-weight: 600;
    cursor: pointer;
  }

  .choice:has(input:checked) {
    border-color: var(--color-accent-strong);
    background: var(--color-accent-soft);
  }

  .choice:has(input:focus-visible) {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }

  .choice input {
    width: 1.2rem;
    height: 1.2rem;
    margin: 0;
    accent-color: var(--color-accent-strong);
  }

  .footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.5rem 2.5rem;
    border-top: 1px solid var(--color-border);
    background: var(--color-field);
  }

  .footer-total span {
    color: var(--color-ink-muted);
  }

  .footer-total strong {
    margin-left: 0.5rem;
    font-size: 1.3rem;
  }

  .footer-actions {
    display: flex;
    gap: 0.75rem;
  }

  @media (max-width: 900px) {
    .section {
      grid-template-columns: 1fr;
      padding: 1.75rem 1.25rem;
    }

    .footer {
      padding: 1.25rem;
    }

    .total-box {
      padding-left: 0;
      border-left: 0;
    }
  }
</style>
