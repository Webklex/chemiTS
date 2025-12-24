import { ChemicalCompound } from './compound';

/**
 * Represents a range for a source compound's concentration.
 */
export interface SourceCompoundRange {
    /** Minimum allowed concentration. */
    min: number;
    /** Maximum allowed concentration. */
    max: number;
}

/**
 * Internal representation of a source compound with its current range and compound instance.
 */
export interface SourceCompoundInternal {
    /** The chemical compound instance. */
    compound: ChemicalCompound;
    /** Current concentration (initially min). */
    min: number;
    /** Maximum concentration. */
    max: number;
}

/**
 * Represents the result of a solution calculation.
 */
export interface SolutionResult {
    /** The resulting solution instance. */
    solution: Solution;
    /** The difference between actual and target compound concentrations. */
    compoundDelta: Record<string, number>;
    /** The difference between actual and target element concentrations. */
    elementDelta: Record<string, number>;
    /** The number of iterations taken to reach the result. */
    rounds: number;
}

/**
 * Represents the result of a dispersion calculation step.
 */
export interface DispersionResult {
    /** Current element concentrations. */
    elements: Record<string, number>;
    /** Current compound concentrations. */
    compounds: Record<string, number>;
    /** Map of compound formulas that have reached their target or limit. */
    completed: Record<string, boolean>;
    /** Updated source compound states. */
    sourceCompounds: Record<string, SourceCompoundInternal>;
}

/**
 * Represents a chemical solution and provides methods to reverse-engineer its composition.
 */
export class Solution {
    /**
     * Creates a new Solution instance.
     * @param mainCompounds A record of main source compound formulas and their concentrations.
     * @param subCompounds A record of sub-compound formulas and their concentrations.
     * @param elements A record of element symbols and their total concentrations.
     */
    constructor(
        private mainCompounds: Record<string, number> = {},
        private subCompounds: Record<string, number> = {},
        private elements: Record<string, number> = {}
    ) {
        if (Object.keys(elements).length === 0) {
            this.updateElements();
        }
    }

    /**
     * Calculates and sets the total element concentrations based on the main compounds.
     */
    private updateElements(): void {
        const elements: Record<string, number> = {};
        for (const [formula, concentration] of Object.entries(this.mainCompounds)) {
            const compound = ChemicalCompound.fromString(formula, concentration);
            const compoundElements = compound.getPercentages();
            for (const [symbol, percentage] of Object.entries(compoundElements)) {
                elements[symbol] = (elements[symbol] || 0) + percentage;
            }
        }
        this.elements = elements;
    }

    /**
     * Returns the element concentrations in the solution.
     */
    public getElements(): Record<string, number> {
        return this.elements;
    }

    /**
     * Returns the main source compounds and their concentrations.
     */
    public getMainCompounds(): Record<string, number> {
        return this.mainCompounds;
    }

    /**
     * Returns the sub-compounds and their concentrations.
     */
    public getSubCompounds(): Record<string, number> {
        return this.subCompounds;
    }

    /**
     * Reverse-engineers the required concentrations of source compounds to meet target concentrations.
     * @param base The base compound (e.g., water).
     * @param sourceCompounds A record of source compounds and their allowed concentration ranges.
     * @param targetCompounds A record of target compounds and their required concentrations.
     * @param targetElements A record of target elements and their required concentrations.
     * @returns A SolutionResult object containing the calculated solution and deltas.
     */
    public static fromSourceRange(
        base: ChemicalCompound,
        sourceCompounds: Record<string, SourceCompoundRange>,
        targetCompounds: Record<string, number>,
        targetElements: Record<string, number>
    ): SolutionResult {
        const sources: Record<string, SourceCompoundInternal> = {};
        const targetEls = { ...targetElements };

        for (const [formula, range] of Object.entries(sourceCompounds)) {
            const compound = ChemicalCompound.fromString(formula);
            sources[formula] = {
                compound,
                min: range.min,
                max: range.max
            };
            // Ensure all elements from source compounds are tracked in target elements
            const elements = compound.getPercentages();
            for (const symbol of Object.keys(elements)) {
                if (!(symbol in targetEls)) {
                    targetEls[symbol] = 0.0;
                }
            }
        }

        const convertedTargetCompounds: Record<string, ChemicalCompound> = {};
        for (const [formula, concentration] of Object.entries(targetCompounds)) {
            const compound = ChemicalCompound.fromString(formula, concentration);
            convertedTargetCompounds[formula] = compound;
            // Add elements from target compounds to the total target element concentrations
            const elements = compound.getPercentages();
            for (const [symbol, percentage] of Object.entries(elements)) {
                targetEls[symbol] = (targetEls[symbol] || 0) + percentage;
            }
        }

        let completed: Record<string, boolean> = {};
        const stepSize = 0.001;
        let rounds = 1000;
        let lastDispersion: DispersionResult | null = null;

        // Iteratively increase source compound concentrations until they reach their targets or limits
        while (Object.keys(completed).length < Object.keys(sources).length && rounds-- > 0) {
            lastDispersion = this.calculateDispersion(base, sources, completed, convertedTargetCompounds, targetEls, stepSize);
            completed = lastDispersion.completed;
            // Update source concentrations for the next iteration
            for (const formula in sources) {
                sources[formula] = lastDispersion.sourceCompounds[formula];
            }
        }

        if (!lastDispersion) {
            throw new Error("Failed to calculate dispersion");
        }

        const totalCompounds = { ...lastDispersion.compounds };
        const baseElements = Object.keys(base.getPercentages());
        
        const usedElementPercentages = this.calculateUsedElements(totalCompounds, baseElements);
        this.fillMissingTargetCompounds(totalCompounds, targetCompounds, targetEls, usedElementPercentages, baseElements);

        const finalSourceConcentrations: Record<string, number> = {};
        for (const formula in sources) {
            finalSourceConcentrations[formula] = sources[formula].min;
        }

        const totalSourceConcentration = Object.values(finalSourceConcentrations).reduce((a, b) => a + b, 0);
        if (!(base.formula in finalSourceConcentrations)) {
            finalSourceConcentrations[base.formula] = Math.max(0, 100 - totalSourceConcentration);
        }

        const compoundDelta = this.calculateCompoundDeltas(totalCompounds, targetCompounds);
        const elementDelta = this.calculateElementDeltas(lastDispersion.elements, targetEls, baseElements);

        const solution = new Solution(finalSourceConcentrations, totalCompounds);
        return {
            solution,
            compoundDelta,
            elementDelta,
            rounds: 1000 - rounds
        };
    }

    /**
     * Calculates the total concentrations of elements already used by the given compounds.
     * @param totalCompounds A record of compounds and their concentrations.
     * @param baseElements A list of element symbols to exclude from the calculation (e.g., those from the base solvent).
     * @returns A record of element symbols and their total concentrations.
     */
    private static calculateUsedElements(
        totalCompounds: Record<string, number>,
        baseElements: string[]
    ): Record<string, number> {
        const usedElementPercentages: Record<string, number> = {};
        for (const [formula, concentration] of Object.entries(totalCompounds)) {
            if (concentration > 0) {
                const compound = ChemicalCompound.fromString(formula, concentration);
                const elements = compound.getPercentages(concentration);
                for (const [symbol, percentage] of Object.entries(elements)) {
                    if (baseElements.includes(symbol)) continue;
                    usedElementPercentages[symbol] = (usedElementPercentages[symbol] || 0) + percentage;
                }
            }
        }
        return usedElementPercentages;
    }

    /**
     * Fills in missing target compounds based on available element concentrations.
     * @param totalCompounds The current record of compounds and concentrations (updated in-place).
     * @param targetCompounds The record of target compound formulas and their desired concentrations.
     * @param targetEls The record of target element concentrations.
     * @param usedElementPercentages The record of currently used element concentrations (updated in-place).
     * @param baseElements A list of element symbols to exclude from the calculation.
     */
    private static fillMissingTargetCompounds(
        totalCompounds: Record<string, number>,
        targetCompounds: Record<string, number>,
        targetEls: Record<string, number>,
        usedElementPercentages: Record<string, number>,
        baseElements: string[]
    ): void {
        for (const [formula, targetConcentration] of Object.entries(targetCompounds)) {
            if (!(totalCompounds[formula] > 0)) {
                const compound = ChemicalCompound.fromString(formula);
                const elements = compound.getPercentages(targetConcentration);
                const checks: Record<string, number> = {};
                let elementCount = 0;
                
                for (const [symbol, percentage] of Object.entries(elements)) {
                    elementCount++;
                    if (baseElements.includes(symbol)) {
                        checks[symbol] = 1.0;
                        continue;
                    }
                    const percentageAvailable = targetEls[symbol] - (usedElementPercentages[symbol] || 0.0);
                    if (percentageAvailable <= 0.0) continue;
                    checks[symbol] = percentageAvailable / percentage;
                }

                if (Object.keys(checks).length === elementCount && elementCount > 0) {
                    const minCheck = Math.min(...Object.values(checks));
                    totalCompounds[formula] = minCheck * targetConcentration;
                    
                    const finalElements = compound.getPercentages(totalCompounds[formula]);
                    for (const [symbol, percentage] of Object.entries(finalElements)) {
                        if (baseElements.includes(symbol)) continue;
                        usedElementPercentages[symbol] = (usedElementPercentages[symbol] || 0) + percentage;
                    }
                }
            }
        }
    }

    /**
     * Calculates the differences between current and target compound concentrations.
     * @param totalCompounds The current compound concentrations.
     * @param targetCompounds The target compound concentrations.
     * @returns A record of compound formulas and their concentration deltas.
     */
    private static calculateCompoundDeltas(
        totalCompounds: Record<string, number>,
        targetCompounds: Record<string, number>
    ): Record<string, number> {
        const compoundDelta: Record<string, number> = {};
        const allFormulas = new Set([...Object.keys(totalCompounds), ...Object.keys(targetCompounds)]);
        
        for (const formula of allFormulas) {
            const current = totalCompounds[formula] || 0;
            const target = targetCompounds[formula] || 0;
            compoundDelta[formula] = Number((current - target).toFixed(4));
        }
        return compoundDelta;
    }

    /**
     * Calculates the differences between current and target element concentrations.
     * @param totalElements The current total element concentrations.
     * @param targetEls The target element concentrations.
     * @param baseElements A list of element symbols to exclude.
     * @returns A record of element symbols and their concentration deltas.
     */
    private static calculateElementDeltas(
        totalElements: Record<string, number>,
        targetEls: Record<string, number>,
        baseElements: string[]
    ): Record<string, number> {
        const elementDelta: Record<string, number> = {};
        for (const [symbol, concentration] of Object.entries(totalElements)) {
            if (baseElements.includes(symbol)) continue;
            elementDelta[symbol] = Number((concentration - (targetEls[symbol] || 0)).toFixed(4));
        }
        return elementDelta;
    }

    /**
     * Calculates a single step of source compound dispersion to approach target concentrations.
     * @param base The base compound (e.g., water).
     * @param sourceCompounds Current state of source compounds.
     * @param completed Record of compounds that should no longer be incremented.
     * @param targetCompounds Target compounds to track.
     * @param targetElements Target element concentrations.
     * @param stepSize The increment step size.
     * @returns A DispersionResult containing updated concentrations and completion status.
     */
    public static calculateDispersion(
        base: ChemicalCompound,
        sourceCompounds: Record<string, SourceCompoundInternal>,
        completed: Record<string, boolean>,
        targetCompounds: Record<string, ChemicalCompound>,
        targetElements: Record<string, number>,
        stepSize: number
    ): DispersionResult {
        const totalElements: Record<string, number> = {};
        for (const symbol of Object.keys(targetElements)) totalElements[symbol] = 0.0;
        
        const totalCompounds: Record<string, number> = {};
        for (const formula of Object.keys(targetCompounds)) totalCompounds[formula] = 0.0;

        const baseElements = Object.keys(base.getPercentages());
        const nextSourceCompounds = { ...sourceCompounds };
        const nextCompleted = { ...completed };

        for (const [formula, sourceCompound] of Object.entries(sourceCompounds)) {
            const compound = sourceCompound.compound;
            const min = sourceCompound.min;
            const max = sourceCompound.max;

            // Calculate how much of each target compound is contributed by this source compound
            for (const targetCompound of Object.values(targetCompounds)) {
                let targetPercentages = 0;
                try {
                    targetPercentages = compound.percentageByCompound(targetCompound) * (min / 100);
                } catch (e) {
                    targetPercentages = 0.0;
                }
                if (targetPercentages <= 0.0) continue;

                totalCompounds[targetCompound.formula] = (totalCompounds[targetCompound.formula] || 0) + targetPercentages;
            }

            // Calculate current element concentrations from this source compound
            const elements = compound.getPercentagesByConcentration(min);
            let elementChecks = Object.keys(elements).length;
            for (const [symbol, percentage] of Object.entries(elements)) {
                if (baseElements.includes(symbol)) {
                    elementChecks--; // Ignore elements belonging to the base solvent
                    continue;
                }
                totalElements[symbol] = (totalElements[symbol] || 0) + percentage;
                // If this element has reached or exceeded its target concentration, we consider it "checked"
                if (totalElements[symbol] >= (targetElements[symbol] || 0) && (targetElements[symbol] || 0) > 0) {
                    elementChecks--;
                }
            }

            // If all elements in this compound have reached their target, mark it as completed
            if (elementChecks === 0) {
                nextCompleted[formula] = true;
            } else {
                delete nextCompleted[formula];
            }

            if (nextCompleted[formula]) continue;

            // If we've reached the maximum allowed concentration, mark it as completed
            if (min >= max) {
                nextCompleted[formula] = true;
                continue;
            }

            // Increment concentration for the next step
            nextSourceCompounds[formula] = {
                ...sourceCompound,
                min: min + (max * stepSize)
            };
        }

        return {
            elements: totalElements,
            compounds: totalCompounds,
            completed: nextCompleted,
            sourceCompounds: nextSourceCompounds
        };
    }
}
