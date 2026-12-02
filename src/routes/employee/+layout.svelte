<script lang="ts">
  import type { Snippet } from 'svelte';
  import ChartColumn from '@lucide/svelte/icons/chart-column';
  import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
  import AppShell from '../../lib/components/AppShell.svelte';
  import type { NavItem } from '../../lib/components/AppHeader.svelte';
  import type { LayoutData } from './$types';

  let { data, children }: { data: LayoutData; children: Snippet } = $props();

  const items: NavItem[] = [
    { path: '/employee', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/employee/earnings', label: 'Earnings', icon: ChartColumn },
  ];
</script>

<AppShell user={data.user} {items} homePath="/employee">
  {@render children()}
</AppShell>
