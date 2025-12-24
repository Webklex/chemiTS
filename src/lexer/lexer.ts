/**
 * Supported token types for the chemical formula lexer.
 */
export enum TokenType {
  ELEMENT = 'ELEMENT',
  NUMBER = 'NUMBER',
  LPAREN = 'LPAREN',
  RPAREN = 'RPAREN',
  DOT = 'DOT',
  EOF = 'EOF',
}

/**
 * Represents a single token in the chemical formula.
 */
export interface Token {
  type: TokenType;
  value: string;
}

/**
 * Lexer for breaking chemical formulas into tokens.
 */
export class Lexer {
  /**
   * Current position in the input string.
   */
  private position: number = 0;

  /**
   * Mapping of Unicode subscript characters to their numeric string equivalents.
   */
  private readonly subscripts: Record<string, string> = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
    '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9'
  };

  /**
   * Creates a new Lexer instance.
   * @param input The chemical formula to tokenize.
   */
  constructor(private readonly input: string) {}

  /**
   * Tokenizes the input string into an array of tokens.
   * @returns An array of tokens representing the formula.
   * @throws Error if an unexpected character is encountered.
   */
  public tokenize(): Token[] {
    const tokens: Token[] = [];

    while (this.position < this.input.length) {
      const char = this.input[this.position];

      if (/[A-Z]/.test(char)) {
        // Elements always start with an uppercase letter
        tokens.push(this.readElement());
      } else if (/[0-9]/.test(char) || char in this.subscripts) {
        // Numbers can be standard digits or Unicode subscripts
        tokens.push(this.readNumber());
      } else if ('([{'.includes(char)) {
        // Grouping symbols (parentheses, brackets, braces)
        tokens.push({ type: TokenType.LPAREN, value: this.input[this.position++] });
      } else if (')]}'.includes(char)) {
        tokens.push({ type: TokenType.RPAREN, value: this.input[this.position++] });
      } else if ('·.'.includes(char)) {
        // Dot symbols used for hydrates (e.g., CuSO4·5H2O)
        tokens.push({ type: TokenType.DOT, value: this.input[this.position++] });
      } else if (/\s/.test(char)) {
        // Ignore whitespace
        this.position++;
      } else {
        throw new Error(`Unexpected character: ${char} at position ${this.position}`);
      }
    }

    tokens.push({ type: TokenType.EOF, value: '' });
    return tokens;
  }

  /**
   * Reads an element name (e.g., 'H', 'He').
   * Elements always start with uppercase and can be followed by lowercase letters.
   */
  private readElement(): Token {
    let value = this.input[this.position++];
    while (this.position < this.input.length && /[a-z]/.test(this.input[this.position])) {
      value += this.input[this.position++];
    }
    return { type: TokenType.ELEMENT, value };
  }

  /**
   * Reads a number, including Unicode subscripts.
   * Continues reading as long as the characters are digits or subscripts.
   */
  private readNumber(): Token {
    let value = '';
    while (this.position < this.input.length) {
      const char = this.input[this.position];
      if (/[0-9]/.test(char)) {
        value += char;
      } else if (char in this.subscripts) {
        value += this.subscripts[char];
      } else {
        break;
      }
      this.position++;
    }
    return { type: TokenType.NUMBER, value };
  }
}
