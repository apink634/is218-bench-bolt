<script lang="ts">
  import { onMount } from 'svelte';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import BrandMark from '../lib/components/BrandMark.svelte';
  import { getContainer } from '../lib/container';
  import { guardRedirect, homeFor } from '../lib/navigation';

  let ready = $state(false);
  let username = $state('');
  let password = $state('');
  let error = $state('');
  let errorField: 'username' | 'password' | null = $state(null);

  onMount(() => {
    const target = guardRedirect(getContainer().auth.currentUser(), 'public');
    if (target) {
      void goto(resolve(target), { replaceState: true });
    } else {
      ready = true;
    }
  });

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    try {
      const user = getContainer().auth.signIn(username, password);
      error = '';
      errorField = null;
      await goto(resolve(homeFor(user.role)));
    } catch (caught) {
      error = caught instanceof Error ? caught.message : 'Sign in failed.';
      errorField = error === 'Please enter a username.' ? 'username' : 'password';
    }
  }
</script>

<svelte:head>
  <title>Sign in · Bench & Bolts</title>
</svelte:head>

{#if ready}
  <div class="sign-in">
    <aside class="intro" aria-label="About Bench & Bolts">
      <BrandMark />
      <div class="intro-copy">
        <p class="intro-headline">Repairs, tracked from drop-off to done.</p>
        <p class="intro-text">
          Customers request repairs and follow their status. Shop staff work the queue in one
          place.
        </p>
      </div>
    </aside>

    <main class="panel">
      <div class="card form-card">
        <p class="eyebrow">Welcome</p>
        <h1>Sign in to your workshop</h1>
        <p class="lead">Choose a username and enter your customer or staff password.</p>

        <form onsubmit={handleSubmit} novalidate>
          <div class="field">
            <label for="username">Username</label>
            <input
              id="username"
              name="username"
              autocomplete="username"
              placeholder="e.g. alex"
              bind:value={username}
              aria-invalid={errorField === 'username' ? 'true' : undefined}
              aria-describedby={errorField === 'username' ? 'sign-in-error' : undefined}
            />
          </div>

          <div class="field">
            <label for="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autocomplete="current-password"
              bind:value={password}
              aria-invalid={errorField === 'password' ? 'true' : undefined}
              aria-describedby={errorField === 'password' ? 'sign-in-error password-hint' : 'password-hint'}
            />
            <p id="password-hint" class="hint">Customers and shop staff each have their own password.</p>
          </div>

          <div class="error-slot" aria-live="assertive">
            {#if error}
              <p id="sign-in-error" class="error" role="alert">
                <CircleAlert size={18} aria-hidden="true" />
                {error}
              </p>
            {/if}
          </div>

          <button type="submit" class="button button-primary submit">Sign in</button>
        </form>

        <div class="demo">
          <p class="demo-title">Demo access</p>
          <p>Customer password: <code>customer123</code></p>
          <p>Employee password: <code>employee123</code></p>
        </div>
      </div>
    </main>
  </div>
{/if}

<style>
  .sign-in {
    display: grid;
    grid-template-columns: minmax(18rem, 0.9fr) 1.1fr;
    min-height: 100vh;
  }

  .intro {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 3rem;
    padding: 2.5rem clamp(1.5rem, 4vw, 3.5rem);
    background: var(--color-sidebar);
    color: var(--color-sidebar-text);
  }

  .intro-copy {
    max-width: 26rem;
  }

  .intro-headline {
    font-size: clamp(2rem, 3.5vw, 2.9rem);
    font-weight: 700;
    letter-spacing: -0.035em;
    line-height: 1.08;
  }

  .intro-text {
    margin-top: 1rem;
    color: var(--color-sidebar-muted);
    font-size: 1.05rem;
  }

  .panel {
    display: grid;
    place-items: center;
    padding: 2.5rem clamp(1.25rem, 4vw, 3.5rem);
  }

  .form-card {
    width: min(100%, 30rem);
    padding: clamp(1.5rem, 4vw, 2.5rem);
  }

  h1 {
    margin-top: 0.5rem;
    font-size: clamp(1.75rem, 3vw, 2.2rem);
    letter-spacing: -0.03em;
    line-height: 1.1;
  }

  .lead {
    margin-top: 0.6rem;
    color: var(--color-ink-muted);
  }

  form {
    display: grid;
    gap: 1.25rem;
    margin-top: 1.75rem;
  }

  .field {
    display: grid;
    gap: 0.45rem;
  }

  label {
    font-size: 0.9rem;
    font-weight: 600;
  }

  input {
    min-height: 3rem;
    padding: 0.7rem 1rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-control);
    background: var(--color-field);
  }

  input::placeholder {
    color: #827c72;
  }

  input[aria-invalid='true'] {
    border-color: var(--color-danger);
  }

  .hint {
    color: var(--color-ink-muted);
    font-size: 0.85rem;
  }

  .error-slot:empty {
    display: none;
  }

  .error {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.7rem 0.9rem;
    border-radius: var(--radius-control);
    background: var(--color-danger-soft);
    color: var(--color-danger);
    font-weight: 600;
  }

  .submit {
    width: 100%;
    min-height: 3rem;
  }

  .demo {
    display: grid;
    gap: 0.2rem;
    margin-top: 1.75rem;
    padding: 1rem;
    border: 1px dashed var(--color-border);
    border-radius: var(--radius-control);
    background: var(--color-field);
    color: var(--color-ink-muted);
    font-size: 0.9rem;
  }

  .demo-title {
    color: var(--color-ink);
    font-weight: 700;
  }

  code {
    color: var(--color-ink);
    font-weight: 600;
  }

  @media (max-width: 860px) {
    .sign-in {
      grid-template-columns: 1fr;
    }

    .intro {
      gap: 1.5rem;
      padding: 1.5rem 1.25rem;
    }

    .intro-headline {
      font-size: 1.6rem;
    }

    .panel {
      place-items: start center;
    }
  }
</style>
