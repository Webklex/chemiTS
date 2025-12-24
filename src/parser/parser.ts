import {Token, TokenType} from '../lexer/lexer';
import {ELEMENTS} from '../types/elements';
import type {FormulaNode} from '../types/formula';

/**
 * Represents the count of each element in a formula.
 */
export type Composition = Record<string, number>;

/**
 * Parser for chemical formulas.
 */
export class Parser {
    private position: number = 0;

    /**
     * Creates a new Parser instance.
     * @param tokens The stream of tokens to parse.
     */
    constructor(private readonly tokens: Token[]) {
    }

    /**
     * Parses the token stream into a chemical composition.
     * @returns A record of element symbols and their total counts.
     */
    public parse(): Composition {
        const nodes = this.parseAST();
        return this.flatten(nodes);
    }

    /**
     * Parses the token stream into a structured AST.
     * @returns An array of formula nodes.
     */
    public parseAST(): FormulaNode[] {
        const nodes: FormulaNode[] = [];
        while (this.peek().type !== TokenType.EOF) {
            if (this.peek().type === TokenType.DOT) {
                // Handling hydrates like CuSO4·5H2O
                this.consume();
                const multiplier = this.parseNumber();
                const hydrateNodes: FormulaNode[] = [];
                // All tokens after the DOT are considered part of the hydrate
                while (this.peek().type !== TokenType.EOF) {
                    hydrateNodes.push(this.parseNode());
                }
                const base = [...nodes];
                nodes.length = 0;
                nodes.push({type: 'hydrate', base, hydrate: hydrateNodes, multiplier});
            } else {
                nodes.push(this.parseNode());
            }
        }
        return nodes;
    }

    /**
     * Parses a single node (element or group).
     * @returns A single FormulaNode.
     * @throws Error if an unexpected token is encountered or parentheses are mismatched.
     */
    private parseNode(): FormulaNode {
        const token = this.peek();

        if (token.type === TokenType.ELEMENT) {
            this.consume();
            const symbol = token.value;
            const count = this.parseNumber();
            return {
                type: 'element',
                symbol,
                count,
                element: ELEMENTS[symbol]
            };
        }

        if (token.type === TokenType.LPAREN) {
            const open = this.consume();
            const children: FormulaNode[] = [];
            const closingType = this.getClosingType(open.value);

            // Parse until matching closing parenthesis or EOF
            while (this.peek().type !== TokenType.RPAREN && this.peek().type !== TokenType.EOF) {
                children.push(this.parseNode());
            }

            const close = this.consume();
            if (close.type !== TokenType.RPAREN || close.value !== closingType) {
                throw new Error(`Mismatched parenthesis: expected ${closingType}, but found ${close.value}`);
            }

            const multiplier = this.parseNumber();
            return {type: 'group', children, multiplier};
        }

        throw new Error(`Unexpected token: ${token.type} (${token.value})`);
    }

    /**
     * Flattens the AST into a simple composition.
     * @param nodes The AST nodes to flatten.
     * @returns The flattened composition record.
     */
    private flatten(nodes: FormulaNode[]): Composition {
        const composition: Composition = {};
        for (const node of nodes) {
            this.merge(composition, node);
        }
        return composition;
    }

    /**
     * Merges a node into a target composition, optionally applying a multiplier.
     * @param target The composition record to merge into.
     * @param node The node to merge.
     * @param multiplier The cumulative multiplier to apply (default: 1).
     */
    private merge(target: Composition, node: FormulaNode, multiplier: number = 1): void {
        if (node.type === 'element') {
            target[node.symbol] = (target[node.symbol] || 0) + node.count * multiplier;
        } else if (node.type === 'group') {
            // Recurse into children with updated multiplier
            for (const child of node.children) {
                this.merge(target, child, multiplier * node.multiplier);
            }
        } else if (node.type === 'hydrate') {
            // Apply current multiplier to base formula
            for (const child of node.base) {
                this.merge(target, child, multiplier);
            }
            // Apply current multiplier and hydrate multiplier to hydrated part
            for (const child of node.hydrate) {
                this.merge(target, child, multiplier * node.multiplier);
            }
        }
    }

    /**
     * Returns the expected closing parenthesis for a given opening one.
     * @param open The opening parenthesis character.
     * @returns The corresponding closing parenthesis character.
     */
    private getClosingType(open: string): string {
        return {'(': ')', '[': ']', '{': '}'}[open] || '';
    }

    /**
     * Parses an optional number, defaulting to 1 if not present.
     * @returns The parsed number or 1.
     */
    private parseNumber(): number {
        return this.peek().type === TokenType.NUMBER ? parseInt(this.consume().value, 10) : 1;
    }

    /**
     * Looks at the next token without consuming it.
     * @returns The next token.
     */
    private peek(): Token {
        return this.tokens[this.position];
    }

    /**
     * Consumes and returns the next token.
     * @returns The consumed token.
     */
    private consume(): Token {
        return this.tokens[this.position++];
    }
}
