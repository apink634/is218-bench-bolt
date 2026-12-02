<!--
  App sidebar: brand, role navigation, signed-in user and Sign out (BuildSpec §6).
  Becomes a top bar on narrow screens.
-->
<script lang="ts" module>
  import type House from '@lucide/svelte/icons/house';
  import type { RouteId } from '$app/types';

  /** Pages without route parameters, e.g. '/customer' but not '/customer/requests/[id]/edit'. */
  export type StaticRouteId = Exclude<RouteId, `${string}[${string}`>;

  export interface NavItem {
    path: StaticRouteId;
    label: string;
    icon: typeof House;
  }
</script>

<script lang="ts">
  import LogOut from '@lucide/svelte/icons/log-out';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import BrandMark from './BrandMark.svelte';
  import { getContainer } from '../container';
  import { displayName, initials, roleLabel } from '../display';
  import type { UserSession } from '../domain/types';

  let { user, items, homePath }: { user: UserSession; items: NavItem[]; homePath: StaticRouteId } =
    $props();

  async function signOut() {
    getContainer().auth.signOut();
    await goto(resolve('/'), { replaceState: true });
  }
</script>

<header class="sidebar">
  <a class="brand-link" href={resolve(homePath)}>
    <BrandMark />
  </a>

  <nav aria-labelledby="workspace-label">
    <p id="workspace-label" class="section-label">Workspace</p>
    <ul>
      {#each items as item (item.path)}
        {@const Icon = item.icon}
        <li>
          <a
            href={resolve(item.path)}
            class="nav-link"
            aria-current={page.url.pathname === resolve(item.path) ? 'page' : undefined}
          >
            <Icon size={20} aria-hidden="true" />
            {item.label}
          </a>
        </li>
      {/each}
    </ul>
  </nav>

  <div class="user">
    <span class="user-avatar" aria-hidden="true">{initials(user.username)}</span>
    <span class="user-text">
      <span class="user-name">{displayName(user.username)}</span>
      <span class="user-role">{roleLabel(user.role)}</span>
    </span>
    <button type="button" class="sign-out" onclick={signOut}>
      <LogOut size={18} aria-hidden="true" />
      Sign out
    </button>
  </div>
</header>

<style>
  .sidebar {
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    gap: 2rem;
    height: 100vh;
    padding: 1.75rem 1rem 1.25rem;
    background: var(--color-sidebar);
    color: var(--color-sidebar-text);
  }

  .brand-link {
    padding: 0 0.5rem;
    border-radius: var(--radius-control);
    text-decoration: none;
  }

  .sidebar :global(:focus-visible) {
    outline-color: #ffb48a;
  }

  nav {
    flex: 1;
  }

  .section-label {
    margin: 0 0 0.6rem 0.75rem;
    color: var(--color-sidebar-muted);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
  }

  ul {
    display: grid;
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .nav-link {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 0.8rem 0.9rem;
    border-left: 3px solid transparent;
    border-radius: var(--radius-control);
    color: var(--color-sidebar-muted);
    font-weight: 500;
    text-decoration: none;
  }

  .nav-link:hover {
    color: var(--color-sidebar-text);
    background: rgb(255 255 255 / 0.04);
  }

  .nav-link[aria-current='page'] {
    border-left-color: var(--color-accent);
    background: var(--color-sidebar-raised);
    color: var(--color-sidebar-text);
    font-weight: 700;
  }

  .nav-link[aria-current='page'] :global(svg) {
    color: var(--color-accent);
  }

  .user {
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: center;
    gap: 0.75rem;
    padding-top: 1.25rem;
    border-top: 1px solid rgb(255 255 255 / 0.1);
  }

  .user-avatar {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 50%;
    background: var(--color-sidebar-text);
    color: var(--color-ink);
    font-weight: 700;
  }

  .user-text {
    display: grid;
    min-width: 0;
    line-height: 1.3;
  }

  .user-name {
    overflow: hidden;
    font-weight: 700;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .user-role {
    color: var(--color-sidebar-muted);
    font-size: 0.85rem;
  }

  .sign-out {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-height: 2.75rem;
    border: 1px solid rgb(255 255 255 / 0.16);
    border-radius: var(--radius-control);
    background: transparent;
    color: var(--color-sidebar-text);
    font-weight: 600;
    cursor: pointer;
  }

  .sign-out:hover {
    background: var(--color-sidebar-raised);
  }

  @media (max-width: 860px) {
    .sidebar {
      position: static;
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem;
      height: auto;
      padding: 1rem 1rem 0.75rem;
    }

    nav {
      order: 3;
      flex-basis: 100%;
    }

    .section-label {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }

    ul {
      display: flex;
      flex-wrap: wrap;
    }

    .user {
      display: flex;
      margin-left: auto;
      padding-top: 0;
      border-top: 0;
    }

    .user-avatar,
    .user-text {
      display: none;
    }

    .sign-out {
      min-height: 2.5rem;
      padding: 0 0.8rem;
      font-size: 0.9rem;
    }
  }
</style>
