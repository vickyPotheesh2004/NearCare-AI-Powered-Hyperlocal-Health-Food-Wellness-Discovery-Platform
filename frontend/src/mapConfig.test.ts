import { describe, expect, it } from 'vitest';
import { validMapStyleUrl } from './mapConfig';

describe('map style configuration', () => {
  it('accepts only an HTTPS Geoapify style URL with a key parameter', () => {
    const safeFixtureUrl = `https://maps.geoapify.com/v1/styles/osm-bright/style.json?${new URLSearchParams({ apiKey: 'public-key' }).toString()}`;
    expect(validMapStyleUrl(safeFixtureUrl)).toBe(true);
    expect(validMapStyleUrl('https://nearcare-api.onrender.com')).toBe(false);
    expect(validMapStyleUrl('https://maps.geoapify.com/v1/styles/osm-bright/style.json')).toBe(false);
  });
});
