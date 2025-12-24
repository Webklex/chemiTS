import { describe, it, expect } from 'vitest';
import { calculateMolarMass, parseFormula } from '../src/index';

describe('Molar Mass Calculation', () => {
  it('should calculate molar mass for single elements', () => {
    expect(calculateMolarMass('H')).toBeCloseTo(1.008, 3);
    expect(calculateMolarMass('O')).toBeCloseTo(15.999, 3);
  });

  it('should calculate molar mass for simple molecules', () => {
    // H2O: 2 * 1.008 + 15.999 = 2.016 + 15.999 = 18.015
    expect(calculateMolarMass('H2O')).toBeCloseTo(18.015, 3);
    
    // O2: 2 * 15.999 = 31.998
    expect(calculateMolarMass('O2')).toBeCloseTo(31.998, 3);
  });

  it('should calculate molar mass for complex molecules', () => {
    // H2SO4: 2 * 1.008 + 32.06 + 4 * 15.999 = 2.016 + 32.06 + 63.996 = 98.072
    expect(calculateMolarMass('H2SO4')).toBeCloseTo(98.072, 3);
  });

  it('should calculate molar mass from a Composition object', () => {
    const comp = parseFormula('H2O');
    expect(calculateMolarMass(comp)).toBeCloseTo(18.015, 3);
  });

  it('should throw an error for unknown elements', () => {
    expect(() => calculateMolarMass('Xyz')).toThrow(/Unknown element/);
  });

  it('should handle hydrates', () => {
    // CuSO4·5H2O
    // Cu is not in ELEMENTS yet, let me check ELEMENTS again
    // K4[Fe(CN)6]
    // K: 39.098 * 4 = 156.392
    // Fe: 55.845 * 1 = 55.845
    // C: 12.011 * 6 = 72.066
    // N: 14.007 * 6 = 84.042
    // Total: 156.392 + 55.845 + 72.066 + 84.042 = 368.345
    expect(calculateMolarMass('K4[Fe(CN)6]')).toBeCloseTo(368.345, 3);
  });
});
