import { describe, expect, it } from 'vitest';
import { accuracyLabel, isBetterReading, isValidReading } from './location';

describe('location quality', () => {
  it('uses transparent accuracy thresholds', () => {
    expect(accuracyLabel(32)).toBe('High accuracy');
    expect(accuracyLabel(89)).toBe('Approximate location');
    expect(accuracyLabel(501)).toBe('Very approximate location');
  });

  it('keeps only valid, better readings', () => {
    const current = { latitude: 12.9, longitude: 77.6, accuracy: 89, timestamp: 1 };
    expect(isValidReading(current)).toBe(true);
    expect(isBetterReading(current, { ...current, accuracy: 32 })).toBe(true);
    expect(isBetterReading(current, { ...current, accuracy: 120 })).toBe(false);
  });
});
