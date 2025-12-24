import { describe, it, expect } from 'vitest';
import { ChemicalCompound, Solution } from '../src/index';

describe('Solution Calculation', () => {
    it('should calculate the required concentrations of source compounds', () => {
        const water = ChemicalCompound.fromString("H2O", 100.0);
        
        const sourceCompounds = {
            "KNO3": { "min": 10.0, "max": 10.33 },
            "CH4N2O": { "min": 5.0, "max": 5.0 },
        };
        
        const targetElements = {
            "NO3": 1.2,
            "NH4": 0.8,
        };
        
        const result = Solution.fromSourceRange(water, sourceCompounds, {}, targetElements);
        
        expect(result.solution.getMainCompounds()["KNO3"]).toBeGreaterThan(0);
        expect(result.solution.getMainCompounds()["CH4N2O"]).toBe(5.0);
        
        const elements = result.solution.getElements();
        expect(elements["K"]).toBeCloseTo(3.995, 2);
        expect(elements["N"]).toBeCloseTo(3.763, 2);
        expect(elements["C"]).toBeCloseTo(1.0, 3);
    });

    it('should handle the complex example', () => {
        const water = ChemicalCompound.fromString("H2O", 100.0);
        
        const sourceCompounds = {
            "MgSO4.7H2O": { min: 1.0, max: 60.0 },
            "KH2PO4": { min: 1.0, max: 10.0 },
            "KNO3": { min: 1.0, max: 4.0 },
            "NH4NO3": { min: 1.0, max: 4.0 },
            "Mg(NO3)2": { min: 0.1, max: 2.0 },
            "HNO3": { min: 0.01, max: 0.5 },
        };
        
        const targetElements = {
            "NO3": 0.3,
            "NH4": 0.4,
            "P2O5": 5.3,
            "K2O": 5.3,
            "MgO": 2.1,
            "SO3": 5.6,
        };

        const result = Solution.fromSourceRange(water, sourceCompounds, {}, targetElements);
        
        expect(result.rounds).toBeGreaterThan(0);
        const elements = result.solution.getElements();
        expect(elements["Mg"]).toBeCloseTo(6.248, 2);
        expect(elements["S"]).toBeCloseTo(7.809, 2);
        expect(elements["K"]).toBeCloseTo(4.422, 2);
        expect(elements["P"]).toBeCloseTo(2.278, 2);
        expect(elements["N"]).toBeCloseTo(2.443, 2);
        
        const mainCompounds = result.solution.getMainCompounds();
        expect(mainCompounds["MgSO4.7H2O"]).toBeCloseTo(60.04, 2);
        expect(mainCompounds["KH2PO4"]).toBeCloseTo(10.01, 2);
        expect(mainCompounds["KNO3"]).toBeCloseTo(4.0, 1);
    });

    it('fromSourceRange should handle target compounds and missing elements', () => {
        const water = ChemicalCompound.fromString("H2O");
        const sourceCompounds = {
            "NaCl": { min: 0, max: 10 }
        };
        const targetCompounds = {
            "KCl": 5.0
        };
        const targetElements = {
            "K": 2.0 // K is in KCl.
        };

        const result = Solution.fromSourceRange(water, sourceCompounds, targetCompounds, targetElements);
        expect(result.solution.getSubCompounds()["KCl"]).toBeCloseTo(5.0, 2);
    });

    it('calculateDispersion should handle errors in percentageByCompound and reach max concentration', () => {
        // We need a case where percentageByCompound throws
        // percentageByCompound throws if an element in target is present in source but in smaller count.
        // Source: H2O (1 O), Target: O2 (2 O).
        const water = ChemicalCompound.fromString("H2O");
        const sourceCompounds = {
            "H2O": { min: 0, max: 5 }
        };
        const targetCompounds = {
            "O2": 1.0
        };

        // This should trigger the try-catch in calculateDispersion and set targetPercentages = 0.0
        const result = Solution.fromSourceRange(water, sourceCompounds, targetCompounds, {});
        // O2 isn't in H2O, so it should be 0.0 in target.
        expect(result.solution.getMainCompounds()["H2O"]).toBe(0);
    });

    it('calculateDispersion should mark completed if min >= max', () => {
        const water = ChemicalCompound.fromString("H2O");
        const sourceCompounds = {
            "NaCl": { min: 10, max: 10 }
        };
        // It should be completed immediately
        const result = Solution.fromSourceRange(water, sourceCompounds, {}, {});
        expect(result.rounds).toBe(1); // One iteration should happen
    });

    it('calculateDispersion should mark completed if all elements reach target', () => {
        const water = ChemicalCompound.fromString("H2O");
        const sourceCompounds = {
            "NaCl": { min: 0, max: 100 }
        };
        const targetElements = {
            "Na": 0.1,
            "Cl": 0.1
        };
        const result = Solution.fromSourceRange(water, sourceCompounds, targetElements, {});

        // Should complete when Na and Cl reach 0.1
        expect(result.rounds).toBeLessThan(1000);
        expect(result.solution.getMainCompounds()["NaCl"]).toBeGreaterThan(0);
        // Water should be present, given that it's the base compound and Na + Cl targets are only 0.1%
        expect(result.solution.getMainCompounds()["H2O"]).toBeGreaterThan(0);
    });

    it('Solution getters', () => {
        const sol = new Solution({"KNO3": 10}, {"H2O": 90});
        expect(sol.getMainCompounds()).toEqual({"KNO3": 10});
        expect(sol.getSubCompounds()).toEqual({"H2O": 90});
        const elements = sol.getElements();
        expect(elements["K"]).toBeCloseTo(3.867, 2);
        expect(elements["N"]).toBeCloseTo(1.385, 2);
        expect(elements["O"]).toBeCloseTo(4.747, 2);
        expect(elements["H"]).toBeUndefined();
    });

    it('fromSourceRange should handle missing elements and target compounds', () => {
        const water = ChemicalCompound.fromString("H2O");
        const sourceCompounds = {
            "NaCl": { min: 1, max: 10 }
        };
        const targetCompounds = {
            "KCl": 5.0
        };
        const targetElements = {
            "Na": 0.5,
            "K": 2.0
        };

        const result = Solution.fromSourceRange(water, sourceCompounds, targetCompounds, targetElements);
        expect(result.solution.getMainCompounds()["NaCl"]).toBeGreaterThan(0);
        expect(result.solution.getSubCompounds()["KCl"]).toBeGreaterThan(0);
    });

    it('fromSourceRange should throw if lastDispersion is null', () => {
        const water = ChemicalCompound.fromString("H2O");
        // Empty sourceCompounds will make the loop not run, but lastDispersion is null
        expect(() => Solution.fromSourceRange(water, {}, {}, {})).toThrow("Failed to calculate dispersion");
    });

    it('calculateCompoundDeltas should handle missing formulas', () => {
        const water = ChemicalCompound.fromString("H2O");
        const sourceCompounds = {
            "NaCl": { min: 1, max: 1 }
        };
        const targetCompounds = {
            "KCl": 1.0
        };
        const result = Solution.fromSourceRange(water, sourceCompounds, targetCompounds, {"K": 1});
        // KCl is in targetCompounds, and it's NOT in totalCompounds because K is not available from source NaCl.
        expect(result.compoundDelta["KCl"]).toBe(0);
    });

    it('fillMissingTargetCompounds should handle unavailable elements', () => {
        const water = ChemicalCompound.fromString("H2O");
        // KCl as source will contribute to totalCompounds["KCl"] in calculateDispersion
        const sourceCompounds = {
            "KCl": { min: 10, max: 10 }
        };
        const targetCompounds = {
            "KCl": 1.0,
            "KNO3": 1.0
        };
        // KCl (source) will fill totalCompounds["KCl"] = 10.0
        // usedElementPercentages["K"] will be approx 5.24.
        // targetEls["K"] will be approx 0.524 (from KCl target) + 0.386 (from KNO3 target) = 0.91.
        // percentageAvailable for K in KNO3 will be 0.91 - 5.24 = -4.33
        const result = Solution.fromSourceRange(water, sourceCompounds, targetCompounds, {});
        // KNO3 should not be filled because K is already over-supplied by KCl source.
        expect(result.solution.getSubCompounds()["KNO3"] || 0).toBe(0);
    });

    it('calculateUsedElements should handle elements not in baseElements', () => {
        const water = ChemicalCompound.fromString("H2O");
        const sourceCompounds = {
            "NaCl": { min: 1, max: 1 }
        };
        // NaCl has Na and Cl which are not in H2O.
        const result = Solution.fromSourceRange(water, sourceCompounds, {}, {});
        expect(result.solution.getElements()["Na"]).toBeGreaterThan(0);
    });

    it('Solution constructor with elements should skip updateElements', () => {
        const sol = new Solution({}, {}, {"H": 1});
        expect(sol.getElements()).toEqual({"H": 1});
    });

    it('calculateUsedElements should skip base elements', () => {
        const sol: any = Solution;
        const total = {"KNO3": 1.0};
        const baseEls = ["O"];
        const used = sol.calculateUsedElements(total, baseEls);
        // KNO3 has K, N, O. O should be skipped.
        expect(used["K"]).toBeCloseTo(0.3867, 4);
        expect(used["N"]).toBeCloseTo(0.1385, 4);
        expect(used["O"]).toBeUndefined();
    });

    it('calculateCompoundDeltas should handle formulas in totalCompounds not in targetCompounds', () => {
        // To reach this, we need to call the private method or manipulate the solution.
        // Solution.fromSourceRange doesn't easily allow this, so we use @ts-ignore
        const sol: any = Solution;
        const total = {"Extra": 1.0};
        const target = {"KCl": 1.0};
        const deltas = sol.calculateCompoundDeltas(total, target);
        expect(deltas["Extra"]).toBe(1.0);
        expect(deltas["KCl"]).toBe(-1.0);
    });
});
