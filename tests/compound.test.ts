import { describe, it, expect } from 'vitest';
import { ChemicalCompound } from '../src/chemistry/compound';

describe('ChemicalCompound coverage', () => {
    it('percentageByCompound should return 0 if element not present', () => {
        const h2o = ChemicalCompound.fromString('H2O');
        const nacl = ChemicalCompound.fromString('NaCl');
        expect(h2o.percentageByCompound(nacl)).toBe(0);
    });

    it('percentageByCompound should throw if currentCount < 1', () => {
        const h2o = ChemicalCompound.fromString('H2O');
        const o2 = ChemicalCompound.fromString('O2');
        // H2O has 1 O, O2 has 2 O. 1/2 < 1.
        expect(() => h2o.percentageByCompound(o2)).toThrow(/is not part of/);
    });

    it('percentageByCompound should return correct percentage for valid sub-compound', () => {
        const h2o = ChemicalCompound.fromString('H2O');
        const h2 = ChemicalCompound.fromString('H2');
        // H2 molar mass approx 2.016
        // H2O molar mass approx 18.015
        // (2.016 / 18.015) * 100 * 1
        const expected = (h2.molarMass / h2o.molarMass) * 100;
        expect(h2o.percentageByCompound(h2)).toBeCloseTo(expected);
    });

    it('percentageByCompound should return 0 if count is 0', () => {
        // This is hard to reach with the current logic because currentCount < 1 throws.
        // But let's see if we can trigger count = 0 or Infinity.
        // Infinity is initialized, so if other.composition is empty?
        const h2o = ChemicalCompound.fromString('H2O');
        const empty = new ChemicalCompound('');
        // @ts-ignore
        empty.composition = {};
        // If other.composition is empty, it stays Infinity.
        // Wait, if other.composition is empty, the loop doesn't run.
        expect(h2o.percentageByCompound(empty)).toBe(0);
    });
    
    it('getPercentages should handle unknown elements', () => {
        const h2o = ChemicalCompound.fromString('H2O');
        // @ts-ignore
        h2o.composition['Unknown'] = 1;
        const percentages = h2o.getPercentages();
        expect(percentages['Unknown']).toBeUndefined();
    });
});
