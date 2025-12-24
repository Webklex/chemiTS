
import {Element} from './elements';

/**
 * Represents a node in the chemical formula Abstract Syntax Tree (AST).
 */
export type FormulaNode =
  /**
   * A single element with its symbol and optional element data.
   */
  | { 
      /** Discriminator type. */
      type: 'element'; 
      /** Element symbol (e.g., 'H'). */
      symbol: string; 
      /** Number of atoms. */
      count: number; 
      /** Detailed element information. */
      element?: Element 
    }
  /**
   * A group of elements/subgroups (e.g., in parentheses) with a multiplier.
   */
  | { 
      /** Discriminator type. */
      type: 'group'; 
      /** Children nodes within the group. */
      children: FormulaNode[]; 
      /** Multiplier for the entire group. */
      multiplier: number 
    }
  /**
   * A hydrate structure consisting of a base formula and a hydrated part with a multiplier.
   */
  | { 
      /** Discriminator type. */
      type: 'hydrate'; 
      /** The base chemical formula nodes. */
      base: FormulaNode[]; 
      /** The hydrated part (e.g., H2O in CuSO4.5H2O). */
      hydrate: FormulaNode[]; 
      /** Multiplier for the hydrated part. */
      multiplier: number 
    };
