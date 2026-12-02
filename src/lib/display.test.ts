import { describe, expect, it } from 'vitest';
import { displayName, greeting, initials, longDate, pluralize, roleLabel, shortDate, statusLabel } from './display';

describe('display helpers', () => {
  it('capitalizes usernames for display', () => {
    expect(displayName('alex')).toBe('Alex');
    expect(displayName('alex.martin')).toBe('Alex Martin');
  });

  it('builds up to two initials', () => {
    expect(initials('alex')).toBe('A');
    expect(initials('alex_martin_jr')).toBe('AM');
  });

  it('labels each role', () => {
    expect(roleLabel('customer')).toBe('Customer');
    expect(roleLabel('employee')).toBe('Employee');
  });

  it('greets by New York time of day', () => {
    expect(greeting(new Date('2026-05-20T13:00:00Z'))).toBe('Good morning'); // 9:00 EDT
    expect(greeting(new Date('2026-05-20T18:00:00Z'))).toBe('Good afternoon'); // 14:00 EDT
    expect(greeting(new Date('2026-05-21T01:00:00Z'))).toBe('Good evening'); // 21:00 EDT
  });

  it('formats a long date', () => {
    expect(longDate(new Date('2026-05-20T16:00:00Z'))).toBe('Wednesday, May 20');
  });

  it('formats a short New York date from an ISO timestamp', () => {
    expect(shortDate('2026-12-02T03:30:00.000Z')).toBe('Dec 1'); // 22:30 EST on Dec 1
  });

  it('pluralizes counts', () => {
    expect(pluralize(1, 'request')).toBe('1 request');
    expect(pluralize(3, 'request')).toBe('3 requests');
    expect(pluralize(0, 'service')).toBe('0 services');
  });

  it('labels every status', () => {
    expect(['requested', 'in_progress', 'complete', 'overdue'].map((s) => statusLabel(s as never)))
      .toEqual(['Requested', 'In Progress', 'Complete', 'Overdue']);
  });
});
