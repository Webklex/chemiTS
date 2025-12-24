# chemiTS

A TypeScript library for parsing and manipulating chemical formulas.

## Overview

`chemiTS` provides a robust lexer and parser for chemical formulas, supporting elements, numbers (including Unicode subscripts), nested groups (parentheses, brackets, braces), and hydrates. It can generate both flat element compositions and structured Abstract Syntax Trees (AST).

## Features

- **Lexer/Parser**: Tokenize and parse complex formulas like `H2O`, `K4[Fe(CN)6]`, or `CuSO4·5H2O`.
- **Full Periodic Table Support**: Includes all 118 elements from Hydrogen to Oganesson.
- **Composition**: Calculate the total count of each element in a formula.
- **AST Generation**: Produce a structured tree representation of the formula.
- **Formula Arithmetic**: Add, subtract, and multiply chemical compositions.
- **Unicode Support**: Supports standard numbers and Unicode subscripts (e.g., `H₂O`).
- **Chemical Compound**: Advanced class for molar mass, element percentages, and sub-compound analysis.
- **Chemical Solution**: Reverse-engineer complex solutions from source compound ranges and target element/compound concentrations.

## Setup

1.  **Install via npm**:
    ```bash
    npm install webklex/chemiTS
    ```

## Usage

### Parsing a Formula

```typescript
import { parseFormula } from 'chemiTS';

const composition = parseFormula('H2O');
console.log(composition); // { H: 2, O: 1 }

const complex = parseFormula('K4[Fe(CN)6]');
console.log(complex); // { K: 4, Fe: 1, C: 6, N: 6 }
```

### Working with AST

```typescript
import { parseFormulaAST } from 'chemiTS';

const ast = parseFormulaAST('H2O');
console.log(JSON.stringify(ast, null, 2)); 
```

### Formula Arithmetic

```typescript
import { addFormulas, subtractFormulas, multiplyFormula } from 'chemiTS';

const f1 = { H: 2, O: 1 }; // H2O
const f2 = { O: 2 };       // O2
const sum = addFormulas(f1, f2); 
console.log(sum); // { H: 2, O: 3 }

const diff = subtractFormulas(sum, f2);
console.log(diff); // { H: 2, O: 1 }

const double = multiplyFormula(f1, 2); 
console.log(double); // { H: 4, O: 2 }
```

### Element and Compound Information

```typescript
import { getElementName, getCompoundName, ELEMENTS, COMPOUNDS } from 'chemiTS';

// Get localized names
console.log(getElementName('Fe')); // "Iron"
console.log(getElementName('Fe', 'es')); // "Hierro"

console.log(getCompoundName('H2O')); // "water"
console.log(getCompoundName('H2O', 'de')); // "Wasser"

// Access raw data
console.log(ELEMENTS['Au'].atomicMass); // 196.97
console.log(COMPOUNDS['NaCl'].state); // "solid"
```

### Lexer and Parser

For advanced use cases, you can use the `Lexer` and `Parser` classes directly.

```typescript
import { Lexer, Parser } from 'chemiTS';

const formula = 'H2O';
const lexer = new Lexer(formula);
const tokens = lexer.tokenize();

const parser = new Parser(tokens);
const composition = parser.parse();
const ast = parser.parseAST();
```

### Molar Mass Calculation

```typescript
import { calculateMolarMass } from 'chemiTS';

const mass = calculateMolarMass('H2O');
console.log(mass); // 18.015

const complexMass = calculateMolarMass('K4[Fe(CN)6]');
console.log(complexMass); // 368.345
```

### Chemical Compound

The `ChemicalCompound` class provides more advanced features for working with chemical formulas.

```typescript
import { ChemicalCompound } from 'chemiTS';

const compound = ChemicalCompound.fromString('H2O');

// Molar mass
console.log(compound.molarMass); // 18.015

// Element percentages (by mass)
const percentages = compound.getPercentages();
console.log(percentages); // { H: 11.189, O: 88.810 }

// Check how much of another compound is within this one
const ethanol = ChemicalCompound.fromString('C2H5OH');
const water = ChemicalCompound.fromString('H2O');
try {
    const p = ethanol.percentageByCompound(water);
    console.log(`Ethanol contains ${p}% water structure`);
} catch (e) {
    console.log('Water is not part of ethanol');
}
```

### Chemical Solution

The `Solution` class allows you to reverse-engineer the composition of a solution based on available source compounds and target requirements.

```typescript
import { Solution, ChemicalCompound } from 'chemiTS';

const water = ChemicalCompound.fromString("H2O");

// Available source compounds with their allowed concentration ranges (%)
const sourceCompounds = {
    "KNO3": { min: 0.0, max: 10.0 },
    "CH4N2O": { min: 5.0, max: 5.0 } // Fixed concentration
};

// Target element concentrations (%)
const targetElements = {
    "K": 4.0,
    "N": 3.5
};

// Target compound concentrations (%)
const targetCompounds = {
    "NO3": 0.5
};

const result = Solution.fromSourceRange(water, sourceCompounds, targetCompounds, targetElements);

console.log("Main Compounds:", result.solution.getMainCompounds());
console.log("Sub Compounds (including targets):", result.solution.getSubCompounds());
console.log("Final Element Profile:", result.solution.getElements());
```

## Scripts

- `npm run build`: Compiles the TypeScript source code to JavaScript in the `dist/` directory.
- `npm test`: Runs tests using [Vitest](https://vitest.dev/).
- `npm coverage`: Generates a code coverage report.


## Tests

The project uses Vitest for testing. You can run the tests with:

```bash
npm test
```

All tests are located in the `tests/` directory.

## License

The MIT License (MIT). Please see [License File][link-license] for more information.


[link-license]: https://github.com/Webklex/chemiTS/blob/master/LICENSE
