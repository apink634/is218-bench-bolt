import { requireRole } from '../../lib/guard';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = () => ({ user: requireRole('customer') });
