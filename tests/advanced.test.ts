import { describe, it, expect } from 'vitest';
import { parseFormulaAST, addFormulas, subtractFormulas, multiplyFormula, ELEMENTS, COMPOUNDS, getElementName, getCompoundName } from '../src/index';

describe('Advanced Functionality', () => {
  describe('parseFormulaAST', () => {
    it('should provide structured element context', () => {
      const ast = parseFormulaAST('H2O');
      expect(ast).toEqual([
        {
          type: 'element',
          symbol: 'H',
          count: 2,
          element: ELEMENTS.H
        },
        {
          type: 'element',
          symbol: 'O',
          count: 1,
          element: ELEMENTS.O
        }
      ]);
    });

    it('should provide structured group context', () => {
      const ast = parseFormulaAST('Mg(OH)2');
      expect(ast).toEqual([
        {
          type: 'element',
          symbol: 'Mg',
          count: 1,
          element: ELEMENTS.Mg
        },
        {
          type: 'group',
          multiplier: 2,
          children: [
            {
              type: 'element',
              symbol: 'O',
              count: 1,
              element: ELEMENTS.O
            },
            {
              type: 'element',
              symbol: 'H',
              count: 1,
              element: ELEMENTS.H
            }
          ]
        }
      ]);
    });

    it('should handle hydrates structuredly', () => {
      const ast = parseFormulaAST('CuSO4·5H2O');
      // Note: 'Cu' is not in our initial ELEMENTS list, so element should be undefined
      expect(ast[0].type).toBe('hydrate');
      if (ast[0].type === 'hydrate') {
        expect(ast[0].multiplier).toBe(5);
        expect(ast[0].base).toHaveLength(3); // Cu, S, O4
        expect(ast[0].hydrate).toHaveLength(2); // H2, O
      }
    });
  });

  describe('Formula Operations', () => {
    it('should add formulas', () => {
      const h2o = { H: 2, O: 1 };
      const nacl = { Na: 1, Cl: 1 };
      expect(addFormulas(h2o, nacl)).toEqual({ H: 2, O: 1, Na: 1, Cl: 1 });
      expect(addFormulas(h2o, h2o)).toEqual({ H: 4, O: 2 });
    });

    it('should subtract formulas', () => {
      const h2so4 = { H: 2, S: 1, O: 4 };
      const h2o = { H: 2, O: 1 };
      expect(subtractFormulas(h2so4, h2o)).toEqual({ S: 1, O: 3 });
    });

    it('should handle missing elements and zero counts in subtraction', () => {
      const h2o = { H: 2, O: 1 };
      const co2 = { C: 1, O: 2 };
      // O: 1 - 2 = -1 (deleted), C: 0 - 1 = -1 (deleted)
      expect(subtractFormulas(h2o, co2)).toEqual({ H: 2 });
      
      const o2 = { O: 2 };
      expect(subtractFormulas(o2, o2)).toEqual({});
    });

    it('should multiply formulas', () => {
      const h2o = { H: 2, O: 1 };
      expect(multiplyFormula(h2o, 3)).toEqual({ H: 6, O: 3 });
      expect(multiplyFormula(h2o, 0)).toEqual({ H: 0, O: 0 });
    });
  });


  it('should cover getElementName fallback branches', () => {
    // Branch 1: element is falsy (symbol not in ELEMENTS)
    // We must ensure the symbol is also not in any locale elements
    const unknownSymbol = 'NonExistentElement';
    expect(getElementName(unknownSymbol)).toBe(unknownSymbol);

    // Branch 2: element is truthy (symbol in ELEMENTS but not in locale)
    // We add a temporary element to the internal ELEMENTS object
    const tempSymbol = 'TeMp';
    // @ts-ignore
    ELEMENTS[tempSymbol] = { symbol: tempSymbol, name: 'TemporaryElement', atomicMass: 0 };

    try {
      expect(getElementName(tempSymbol)).toBe('TemporaryElement');
    } finally {
      // Cleanup to avoid side effects
      delete ELEMENTS[tempSymbol];
    }
  });

  it('should cover getCompoundName fallback branches', () => {
    // Branch 1: compound is falsy (formula not in COMPOUNDS)
    const unknownFormula = 'NonExistentCompound';
    expect(getCompoundName(unknownFormula)).toBe(unknownFormula);

    // Branch 2: compound is truthy (formula in COMPOUNDS but not in locale)
    const tempFormula = 'TeMp2O';
    // @ts-ignore
    COMPOUNDS[tempFormula] = { formula: tempFormula, name: 'TemporaryCompound' };

    try {
      expect(getCompoundName(tempFormula)).toBe('TemporaryCompound');
    } finally {
      // Cleanup
      delete COMPOUNDS[tempFormula];
    }
  });
});
