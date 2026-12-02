<script lang="ts">
  import type { Snippet } from 'svelte';
  import FilePlus from '@lucide/svelte/icons/file-plus';
  import House from '@lucide/svelte/icons/house';
  import AppShell from '../../lib/components/AppShell.svelte';
  import type { NavItem } from '../../lib/components/AppHeader.svelte';
  import type { LayoutData } from './$types';

  let { data, children }: { data: LayoutData; children: Snippet } = $props();

  const items: NavItem[] = [
    { path: '/customer', label: 'My repairs', icon: House },
    { path: '/customer/new', label: 'New request', icon: FilePlus },
  ];
</script>

<AppShell user={data.user} {items} homePath="/customer">
  {@render children()}
</AppShell>
