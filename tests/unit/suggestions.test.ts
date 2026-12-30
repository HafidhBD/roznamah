import { describe, expect, it } from 'vitest';
import { reconcile } from '@/components/plan-builder/declined';

const has = (...ids: string[]) => (id: string) => ids.includes(id);

describe('what asking for suggestions does to the calendar', () => {
  it('puts everything suggested in, without repeating what is there', () => {
    expect(reconcile({ before: [], now: ['a', 'b', 'c'], has: has('b'), declined: new Set() })).toEqual({
      add: ['a', 'c'],
      remove: [],
    });
  });

  it('does not bring back what the visitor took out', () => {
    expect(reconcile({ before: ['a', 'b'], now: ['a', 'b'], has: has('a'), declined: new Set(['b']) }).add).toEqual([]);
  });

  it('takes out what an earlier answer brought in and no longer fits, and nothing else', () => {
    const r = reconcile({ before: ['a', 'b', 'gone'], now: ['b'], has: has('a', 'b', 'mine'), declined: new Set() });
    expect(r).toEqual({ add: [], remove: ['a'] });
  });
});
