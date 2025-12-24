import { describe, it, expect } from 'vitest';
import { calculateMolarMass, parseFormula } from '../src/index';

describe('New Elements Support', () => {
  it('should correctly parse formulas with new elements', () => {
    const uo2 = parseFormula('UO2');
    expect(uo2).toEqual({ U: 1, O: 2 });

    const gd2o3 = parseFormula('Gd2O3');
    expect(gd2o3).toEqual({ Gd: 2, O: 3 });

    const og = parseFormula('Og');
    expect(og).toEqual({ Og: 1 });
  });

  it('should correctly calculate molar mass for formulas with new elements', () => {
    // U: 238.03, O: 15.999
    // 238.03 + 2 * 15.999 = 270.028
    expect(calculateMolarMass('UO2')).toBeCloseTo(270.028, 3);

    // Gd: 157.25, O: 15.999
    // 2 * 157.25 + 3 * 15.999 = 314.5 + 47.997 = 362.497
    expect(calculateMolarMass('Gd2O3')).toBeCloseTo(362.497, 3);
  });
});
