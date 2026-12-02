import { describe, expect, it } from 'vitest';
import { guardRedirect, homeFor } from './navigation';

const customer = { username: 'alex', role: 'customer' } as const;
const employee = { username: 'sam', role: 'employee' } as const;

describe('homeFor', () => {
  it('maps each role to its dashboard', () => {
    expect(homeFor('customer')).toBe('/customer');
    expect(homeFor('employee')).toBe('/employee');
  });
});

describe('guardRedirect', () => {
  it('sends signed-in users away from the sign-in page', () => {
    expect(guardRedirect(null, 'public')).toBeNull();
    expect(guardRedirect(customer, 'public')).toBe('/customer');
    expect(guardRedirect(employee, 'public')).toBe('/employee');
  });

  it('sends signed-out users to sign in', () => {
    expect(guardRedirect(null, 'customer')).toBe('/');
    expect(guardRedirect(null, 'employee')).toBe('/');
  });

  it('keeps users in their own area and redirects them out of the other', () => {
    expect(guardRedirect(customer, 'customer')).toBeNull();
    expect(guardRedirect(employee, 'employee')).toBeNull();
    expect(guardRedirect(customer, 'employee')).toBe('/customer');
    expect(guardRedirect(employee, 'customer')).toBe('/employee');
  });
});
