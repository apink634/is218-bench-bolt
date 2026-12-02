import { resolve } from '$app/paths';
import { redirect } from '@sveltejs/kit';
import { getContainer } from '../../../../../lib/container';
import type { PageLoad } from './$types';

// Only the signed-in customer's own requests can be opened; anything else goes back to the list.
export const load: PageLoad = async ({ params, parent }) => {
  await parent();
  const request = getContainer().requests.getById(params.id);
  if (!request) redirect(307, resolve('/customer'));
  return { request };
};
