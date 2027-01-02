import { describe, expect, it } from 'vitest';
import { queryForCategory, resolveSearchIntent } from './searchIntent';

describe('search intent synchronization', () => {
  it.each([
    ['pharmacies within 10 km', 'hospital', 'pharmacy', 10000],
    ['hospitals near me', 'pharmacy', 'hospital', null],
    ['clinics within 2 km', 'wellness', 'clinic', 2000],
    ['organic stores within 5 km', 'healthy_food', 'organic_store', 5000],
    ['healthy food near me', 'hospital', 'healthy_food', null],
    ['wellness centres near me', 'pharmacy', 'wellness', null],
  ])('resolves %s over stale %s chip', (query, selected, expected, radius) => {
    expect(resolveSearchIntent(query, selected as never, null)).toMatchObject({ category: expected, radius_m: radius });
  });

  it('rejects a radius below the API minimum', () => {
    expect(resolveSearchIntent('pharmacy within 500 metres', 'clinic', null).error).toContain('1 km');
  });

  it('rejects conflicting categories', () => {
    expect(resolveSearchIntent('pharmacy hospitals near me', null, null).error).toContain('multiple categories');
  });

  it('rewrites a chip selection without retaining a conflicting category', () => {
    expect(queryForCategory('hospital', 10000)).toBe('hospitals within 10 km');
  });
});
