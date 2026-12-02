import { expect, it } from 'vitest';
import { ssr } from './+layout';
import { prerender } from './+page';

it('uses a client-rendered shell with a static home entry point', () => {
  expect(ssr).toBe(false);
  expect(prerender).toBe(true);
});
