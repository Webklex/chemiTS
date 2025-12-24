import { ELEMENTS } from '../types/elements';
import { parseFormula, calculateMolarMass } from '../index';
import type { Composition } from '../parser/parser';

/**
 * Represents a chemical compound with functional capabilities like calculating molar mass and element percentages.
 */
export class ChemicalCompound {
    public readonly composition: Composition;
    public readonly molarMass: number;

    /**
     * Creates a new ChemicalCompound instance.
     * @param formula The chemical formula of the compound.
     * @param concentration The concentration of the compound in percentage (default: 100.0).
     */
    constructor(
        public readonly formula: string,
        public readonly concentration: number = 100.0
    ) {
        this.composition = parseFormula(formula);
        this.molarMass = calculateMolarMass(this.composition);
    }

    /**
     * Creates a new ChemicalCompound instance from a formula string.
     * @param formula The chemical formula.
     * @param concentration The concentration (default: 100.0).
     * @returns A new ChemicalCompound instance.
     */
    public static fromString(formula: string, concentration: number = 100.0): ChemicalCompound {
        return new ChemicalCompound(formula, concentration);
    }

    /**
     * Calculates the element percentages in the compound.
     * @param concentration The concentration to use for calculation (default: this.concentration).
     * @returns A record of element symbols and their percentages.
     */
    public getPercentages(concentration: number = this.concentration): Record<string, number> {
        const percentages: Record<string, number> = {};
        const factor = concentration / 100;
        
        for (const [symbol, count] of Object.entries(this.composition)) {
            const element = ELEMENTS[symbol];
            if (!element) continue;
            // (count * atomicMass / molarMass) * 100 gives the percentage of the element in the pure compound
            // Then multiply by (concentration / 100) to account for compound concentration
            percentages[symbol] = (count * element.atomicMass / this.molarMass) * factor * 100;
        }
        return percentages;
    }

    /**
     * Calculates element percentages based on a given concentration.
     * @param concentration The concentration.
     * @returns A record of element symbols and their calculated percentages.
     */
    public getPercentagesByConcentration(concentration: number): Record<string, number> {
        return this.getPercentages(concentration);
    }

    /**
     * Calculates the percentage of how much of another compound is within this compound.
     * @param other The other compound to check.
     * @returns The percentage of the other compound in this one.
     */
    public percentageByCompound(other: ChemicalCompound): number {
        const otherMass = other.molarMass;
        const thisMass = this.molarMass;
        let count = Infinity;

        for (const [symbol, otherCount] of Object.entries(other.composition)) {
            const thisCount = this.composition[symbol];
            // If an element in the other compound is not present in this one, it cannot be part of it.
            if (thisCount === undefined) return 0.0;
            
            // Calculate how many times the other compound could potentially fit based on this element.
            const currentCount = thisCount / otherCount;
            if (currentCount < 1) {
                throw new Error(`Invalid compound: ${other.formula} is not part of ${this.formula}`);
            }
            
            // The actual count is limited by the element that appears the least number of times relative to the other compound.
            count = Math.min(count, Math.floor(currentCount));
        }
        
        if (count === Infinity || count === 0) return 0.0;
        // The total percentage is the ratio of molar masses multiplied by the number of times the other compound fits.
        return ((otherMass / thisMass) * 100) * count;
    }
}
