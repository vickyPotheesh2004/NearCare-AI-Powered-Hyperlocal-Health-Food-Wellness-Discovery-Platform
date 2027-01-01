import { describe, expect, it } from 'vitest';
import { locationFromCandidate } from './api';

describe('locationFromCandidate', () => {
  it('preserves the selected provider location', () => {
    expect(locationFromCandidate({ candidate_id: 'one', label: 'BTM Layout', latitude: 12.9166, longitude: 77.6101, country_code: 'IN' })).toEqual({
      latitude: 12.9166,
      longitude: 77.6101,
      label: 'BTM Layout',
      country_code: 'IN',
      timezone: undefined,
    });
  });
});
