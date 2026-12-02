<script lang="ts">
  import { statusLabel } from '../display';
  import type { RequestStatus } from '../domain/types';

  let { status }: { status: RequestStatus } = $props();
</script>

<span class="badge {status}"><span class="dot" aria-hidden="true"></span>{statusLabel(status)}</span>

<style>
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.3rem 0.75rem;
    border-radius: 999px;
    font-size: 0.88rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .dot {
    width: 0.45rem;
    height: 0.45rem;
    border-radius: 50%;
    background: currentColor;
  }

  .requested {
    background: #e3edfd;
    color: #1e4fb8;
  }

  .in_progress {
    background: #fcefd6;
    color: #8a3d0a;
  }

  .complete {
    background: #dcf2e3;
    color: #17633a;
  }

  .overdue {
    background: var(--color-danger-soft);
    color: var(--color-danger);
  }
</style>
