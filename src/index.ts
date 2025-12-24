import {Lexer} from './lexer/lexer';
import {Parser} from './parser/parser';
import type {Composition} from './parser/parser';
import {COMPOUNDS, Compound} from './types/compounds';
import {ELEMENTS, Element, } from './types/elements';
import type {FormulaNode} from './types/formula';
import type {Locale} from './types/locale';
import {en} from './locales/en';
import {de} from './locales/de';
import {fr} from './locales/fr';
import {es} from './locales/es';

export {Lexer, Parser, ELEMENTS, COMPOUNDS};
export type {Composition, FormulaNode, Element, Compound};
export { ChemicalCompound } from './chemistry/compound';
export { Solution } from './chemistry/solution';
export type { SourceCompoundRange, SolutionResult } from './chemistry/solution';

export type Language = 'en' | 'de' | 'fr' | 'es';

/**
 * Cache for loaded locales to avoid redundant file system access.
 */
const locales: Record<Language, Locale> = {
  en,
  de,
  fr,
  es,
};

/**
 * Loads a locale file.
 * @param lang The language code.
 * @returns The loaded locale object.
 */
function getLocale(lang: Language): Locale {
  return locales[lang] || locales['en'];
}

/**
 * Parses a chemical formula into a flat composition.
 * @param formula The chemical formula string.
 * @returns A record of element symbols and their counts.
 */
export function parseFormula(formula: string): Composition {
    const lexer = new Lexer(formula);
    const tokens = lexer.tokenize();
    const parser = new Parser(tokens);
    return parser.parse();
}

/**
 * Parses a chemical formula into a structured AST.
 * @param formula The chemical formula string.
 * @returns An array of formula nodes representing the AST.
 */
export function parseFormulaAST(formula: string): FormulaNode[] {
    const lexer = new Lexer(formula);
    const tokens = lexer.tokenize();
    const parser = new Parser(tokens);
    return parser.parseAST();
}

/**
 * Adds two compositions together.
 * @param f1 The first composition.
 * @param f2 The second composition.
 * @returns The combined composition.
 */
export function addFormulas(f1: Composition, f2: Composition): Composition {
    const result = {...f1};
    for (const [element, count] of Object.entries(f2)) {
        result[element] = (result[element] || 0) + count;
    }
    return result;
}

/**
 * Subtracts the second composition from the first.
 * @param f1 The base composition.
 * @param f2 The composition to subtract.
 * @returns The resulting composition after subtraction.
 */
export function subtractFormulas(f1: Composition, f2: Composition): Composition {
    const result = {...f1};
    for (const [element, count] of Object.entries(f2)) {
        result[element] = (result[element] || 0) - count;
        if (result[element] <= 0) {
            delete result[element];
        }
    }
    return result;
}

/**
 * Multiplies a composition by a factor.
 * @param f The composition to multiply.
 * @param factor The multiplication factor.
 * @returns The new multiplied composition.
 */
export function multiplyFormula(f: Composition, factor: number): Composition {
    const result: Composition = {};
    for (const [element, count] of Object.entries(f)) {
        result[element] = count * factor;
    }
    return result;
}

/**
 * Calculates the molar mass of a formula or composition.
 * @param formulaOrComposition The formula string or composition object.
 * @returns The total molar mass.
 * @throws Error if an unknown element symbol is encountered.
 */
export function calculateMolarMass(formulaOrComposition: string | Composition): number {
    const composition = typeof formulaOrComposition === 'string'
        ? parseFormula(formulaOrComposition)
        : formulaOrComposition;

    let totalMass = 0;
    for (const [symbol, count] of Object.entries(composition)) {
        const element = ELEMENTS[symbol];
        if (!element) {
            throw new Error(`Unknown element: ${symbol}`);
        }
        totalMass += element.atomicMass * count;
    }
    return totalMass;
}

/**
 * Gets the localized name of an element by its symbol.
 * @param symbol The chemical element symbol.
 * @param lang The language code (default: 'en').
 * @returns The localized name.
 */
export function getElementName(symbol: string, lang: Language = 'en'): string {
    const locale = getLocale(lang);
    const name = locale.elements[symbol];
    if (name) return name;

    // Fallback to internal name or symbol
    const element = ELEMENTS[symbol];
    return element ? element.name : symbol;
}

/**
 * Gets the localized name of a compound by its formula.
 * @param formula The chemical formula string.
 * @param lang The language code (default: 'en').
 * @returns The localized name.
 */
export function getCompoundName(formula: string, lang: Language = 'en'): string {
    const locale = getLocale(lang);
    const name = locale.compounds[formula];
    if (name) return name;

    // Fallback to internal name or formula
    const compound = COMPOUNDS[formula];
    return compound ? compound.name : formula;
}
