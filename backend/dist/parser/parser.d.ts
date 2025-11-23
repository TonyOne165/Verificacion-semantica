export declare enum NodeType {
    Program = "Program",
    Declaration = "Declaration",
    Assignment = "Assignment",
    IfStatement = "IfStatement",
    WhileLoop = "WhileLoop",
    ForLoop = "ForLoop",
    PrintStatement = "PrintStatement",
    ReadStatement = "ReadStatement",
    BinaryExpr = "BinaryExpr",
    UnaryExpr = "UnaryExpr",
    Literal = "Literal",
    Identifier = "Identifier",
    Block = "Block"
}
export interface ASTNode {
    type: NodeType;
    line: number;
    column: number;
}
export interface Program extends ASTNode {
    type: NodeType.Program;
    statements: ASTNode[];
}
export interface Declaration extends ASTNode {
    type: NodeType.Declaration;
    dataType: string;
    variables: Array<{
        name: string;
        line: number;
        column: number;
    }>;
}
export interface Assignment extends ASTNode {
    type: NodeType.Assignment;
    variable: string;
    value: ASTNode;
}
export interface IfStatement extends ASTNode {
    type: NodeType.IfStatement;
    condition: ASTNode;
    thenBlock: ASTNode[];
    elseBlock?: ASTNode[];
}
export interface WhileLoop extends ASTNode {
    type: NodeType.WhileLoop;
    condition: ASTNode;
    body: ASTNode[];
}
export interface ForLoop extends ASTNode {
    type: NodeType.ForLoop;
    variable: string;
    start: ASTNode;
    end: ASTNode;
    body: ASTNode[];
}
export interface PrintStatement extends ASTNode {
    type: NodeType.PrintStatement;
    expression: ASTNode;
}
export interface ReadStatement extends ASTNode {
    type: NodeType.ReadStatement;
    variable: string;
}
export interface BinaryExpr extends ASTNode {
    type: NodeType.BinaryExpr;
    left: ASTNode;
    operator: string;
    right: ASTNode;
}
export interface UnaryExpr extends ASTNode {
    type: NodeType.UnaryExpr;
    operator: string;
    operand: ASTNode;
}
export interface Literal extends ASTNode {
    type: NodeType.Literal;
    value: string | number | boolean;
    dataType: 'numero' | 'cadena' | 'booleano';
}
export interface Identifier extends ASTNode {
    type: NodeType.Identifier;
    name: string;
}
export declare class Parser {
    private tokens;
    private current;
    constructor(source: string);
    private currentToken;
    private peekToken;
    private advance;
    private expect;
    private match;
    parse(): Program;
    private parseStatement;
    private parseDeclaration;
    private parseType;
    private parseAssignment;
    private parseIfStatement;
    private parseWhileLoop;
    private parseForLoop;
    private parsePrintStatement;
    private parseReadStatement;
    private parseExpression;
    private parseOr;
    private parseAnd;
    private parseComparison;
    private parseAddition;
    private parseMultiplication;
    private parseUnary;
    private parsePrimary;
}
//# sourceMappingURL=parser.d.ts.map