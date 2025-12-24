import { describe, it, expect } from 'vitest';
import { parseFormula } from '../src';

describe('parseFormula', () => {
  it('should parse simple elements', () => {
    expect(parseFormula('H')).toEqual({ H: 1 });
    expect(parseFormula('O2')).toEqual({ O: 2 });
    expect(parseFormula('NaCl')).toEqual({ Na: 1, Cl: 1 });
  });

  it('should parse complex formulas with numbers', () => {
    expect(parseFormula('H2O')).toEqual({ H: 2, O: 1 });
    expect(parseFormula('C6H12O6')).toEqual({ C: 6, H: 12, O: 6 });
  });

  it('should parse formulas with parentheses', () => {
    expect(parseFormula('Mg(OH)2')).toEqual({ Mg: 1, O: 2, H: 2 });
    expect(parseFormula('Fe2(SO4)3')).toEqual({ Fe: 2, S: 3, O: 12 });
  });

  it('should parse formulas with nested parentheses/brackets', () => {
    expect(parseFormula('K4[Fe(CN)6]')).toEqual({ K: 4, Fe: 1, C: 6, N: 6 });
    expect(parseFormula('{[H2]O}')).toEqual({ H: 2, O: 1 });
  });

  it('should handle repeated elements', () => {
    expect(parseFormula('CH3COOH')).toEqual({ C: 2, H: 4, O: 2 });
  });

  it('should handle whitespace', () => {
    expect(parseFormula('H2 O')).toEqual({ H: 2, O: 1 });
  });

  it('should handle complex formula', () => {
    expect(parseFormula('KAl(SO₄)₂·12H₂O')).toEqual({ K: 1, Al: 1, S: 2, O: 20, H: 24 });
  });

  it('should throw error on invalid characters', () => {
    expect(() => parseFormula('H2O!')).toThrow('Unexpected character: !');
  });

  it('should throw error on mismatched parenthesis types', () => {
    expect(() => parseFormula('Mg(OH]')).toThrow('Mismatched parenthesis: expected ), but found ]');
  });

  it('should throw error on unexpected tokens', () => {
    expect(() => parseFormula(')H2O')).toThrow('Unexpected token: RPAREN ())');
    expect(() => parseFormula('5H2O')).toThrow('Unexpected token: NUMBER (5)');
  });
});
