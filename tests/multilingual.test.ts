import { describe, it, expect } from 'vitest';
import { getElementName, getCompoundName } from '../src/index';

describe('Multilingual and Compound Support', () => {
  describe('getElementName', () => {
    it('should return the element name in English by default', () => {
      expect(getElementName('H')).toBe('Hydrogen');
      expect(getElementName('O')).toBe('Oxygen');
    });

    it('should return the element name in different languages', () => {
      expect(getElementName('H', 'de')).toBe('Wasserstoff');
      expect(getElementName('O', 'fr')).toBe('Oxygène');
      expect(getElementName('Na', 'es')).toBe('Sodio');
    });

    it('should fallback to English if the language is not found', () => {
      // @ts-ignore
      expect(getElementName('H', 'it')).toBe('Hydrogen');
    });

    it('should return the symbol if the element is unknown', () => {
      expect(getElementName('Xyz')).toBe('Xyz');
    });
  });

  describe('getCompoundName', () => {
    it('should return the compound name in English by default', () => {
      expect(getCompoundName('H2O')).toBe('Water');
      expect(getCompoundName('SO2')).toBe('Sulfur dioxide');
    });

    it('should return the compound name in different languages', () => {
      expect(getCompoundName('H2O', 'de')).toBe('Wasser');
      expect(getCompoundName('SO2', 'fr')).toBe('Dioxyde de soufre');
      expect(getCompoundName('NaCl', 'es')).toBe('Cloruro de sodio');
    });

    it('should fallback to English if the language is not found', () => {
      // @ts-ignore
      expect(getCompoundName('H2O', 'it')).toBe('Water');
    });

    it('should return the formula if the compound is unknown', () => {
      expect(getCompoundName('C12H22O11')).toBe('C12H22O11');
    });

    it('should return names for newly added compounds', () => {
      expect(getCompoundName('CaCO3', 'en')).toBe('Calcium carbonate');
      expect(getCompoundName('CaCO3', 'es')).toBe('Carbonato de calcio');
      expect(getCompoundName('MgSO4', 'de')).toBe('Magnesiumsulfat');
      expect(getCompoundName('KMnO4', 'fr')).toBe('Permanganate de potassium');
    });
  });
});
