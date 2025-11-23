import { Token, TokenType, Lexer } from './lexer';

export enum NodeType {
  Program = 'Program',
  Declaration = 'Declaration',
  Assignment = 'Assignment',
  IfStatement = 'IfStatement',
  WhileLoop = 'WhileLoop',
  ForLoop = 'ForLoop',
  PrintStatement = 'PrintStatement',
  ReadStatement = 'ReadStatement',
  BinaryExpr = 'BinaryExpr',
  UnaryExpr = 'UnaryExpr',
  Literal = 'Literal',
  Identifier = 'Identifier',
  Block = 'Block',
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
  variables: Array<{ name: string; line: number; column: number }>;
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

export class Parser {
  private tokens: Token[] = [];
  private current: number = 0;

  constructor(source: string) {
    const lexer = new Lexer(source);
    this.tokens = lexer.tokenize();
  }

  private currentToken(): Token {
    if (this.current >= this.tokens.length) {
      return this.tokens[this.tokens.length - 1];
    }
    return this.tokens[this.current];
  }

  private peekToken(offset: number = 1): Token {
    const pos = this.current + offset;
    if (pos >= this.tokens.length) {
      return this.tokens[this.tokens.length - 1];
    }
    return this.tokens[pos];
  }

  private advance(): Token {
    const token = this.currentToken();
    if (token.type !== TokenType.EOF) {
      this.current++;
    }
    return token;
  }

  private expect(type: TokenType): Token {
    const token = this.currentToken();
    if (token.type !== type) {
      throw new Error(`Expected ${type} but got ${token.type} at line ${token.line}`);
    }
    return this.advance();
  }

  private match(...types: TokenType[]): boolean {
    return types.includes(this.currentToken().type);
  }

  public parse(): Program {
    const statements: ASTNode[] = [];

    this.expect(TokenType.INICIO);

    while (!this.match(TokenType.FIN, TokenType.EOF)) {
      const stmt = this.parseStatement();
      if (stmt) {
        statements.push(stmt);
      }
    }

    this.expect(TokenType.FIN);

    return {
      type: NodeType.Program,
      statements,
      line: 1,
      column: 1,
    };
  }

  private parseStatement(): ASTNode | null {
    if (this.match(TokenType.DECLARAR)) {
      return this.parseDeclaration();
    } else if (this.match(TokenType.SI)) {
      return this.parseIfStatement();
    } else if (this.match(TokenType.MIENTRAS)) {
      return this.parseWhileLoop();
    } else if (this.match(TokenType.PARA)) {
      return this.parseForLoop();
    } else if (this.match(TokenType.IMPRIMIR)) {
      return this.parsePrintStatement();
    } else if (this.match(TokenType.LEER)) {
      return this.parseReadStatement();
    } else if (this.match(TokenType.IDENTIFICADOR)) {
      return this.parseAssignment();
    }
    return null;
  }

  private parseDeclaration(): Declaration {
    const line = this.currentToken().line;
    const column = this.currentToken().column;

    this.expect(TokenType.DECLARAR);
    const dataType = this.parseType();
    this.expect(TokenType.DOS_PUNTOS);

    const variables: Array<{ name: string; line: number; column: number }> = [];

    do {
      const varLine = this.currentToken().line;
      const varColumn = this.currentToken().column;
      const name = this.expect(TokenType.IDENTIFICADOR).value;
      variables.push({ name, line: varLine, column: varColumn });

      if (this.match(TokenType.COMA)) {
        this.advance();
      } else {
        break;
      }
    } while (true);

    return {
      type: NodeType.Declaration,
      dataType,
      variables,
      line,
      column,
    };
  }

  private parseType(): string {
    const token = this.currentToken();
    if (this.match(TokenType.ENTERO, TokenType.REAL, TokenType.TEXTO, TokenType.BOOLEANO)) {
      this.advance();
      return token.value;
    }
    throw new Error(`Expected type but got ${token.type} at line ${token.line}`);
  }

  private parseAssignment(): Assignment {
    const line = this.currentToken().line;
    const column = this.currentToken().column;
    const variable = this.expect(TokenType.IDENTIFICADOR).value;
    this.expect(TokenType.ASIGNAR);
    const value = this.parseExpression();

    return {
      type: NodeType.Assignment,
      variable,
      value,
      line,
      column,
    };
  }

  private parseIfStatement(): IfStatement {
    const line = this.currentToken().line;
    const column = this.currentToken().column;

    this.expect(TokenType.SI);
    const condition = this.parseExpression();
    this.expect(TokenType.ENTONCES);

    const thenBlock: ASTNode[] = [];
    while (!this.match(TokenType.FIN_SI, TokenType.SINO, TokenType.EOF)) {
      const stmt = this.parseStatement();
      if (stmt) thenBlock.push(stmt);
    }

    let elseBlock: ASTNode[] | undefined;

    if (this.match(TokenType.SINO)) {
      this.advance();
      elseBlock = [];
      while (!this.match(TokenType.FIN_SI, TokenType.EOF)) {
        const stmt = this.parseStatement();
        if (stmt) elseBlock.push(stmt);
      }
    }

    this.expect(TokenType.FIN_SI);

    return {
      type: NodeType.IfStatement,
      condition,
      thenBlock,
      elseBlock,
      line,
      column,
    };
  }

  private parseWhileLoop(): WhileLoop {
    const line = this.currentToken().line;
    const column = this.currentToken().column;

    this.expect(TokenType.MIENTRAS);
    const condition = this.parseExpression();
    this.expect(TokenType.HACER);

    const body: ASTNode[] = [];
    while (!this.match(TokenType.FIN_MIENTRAS, TokenType.EOF)) {
      const stmt = this.parseStatement();
      if (stmt) body.push(stmt);
    }

    this.expect(TokenType.FIN_MIENTRAS);

    return {
      type: NodeType.WhileLoop,
      condition,
      body,
      line,
      column,
    };
  }

  private parseForLoop(): ForLoop {
    const line = this.currentToken().line;
    const column = this.currentToken().column;

    this.expect(TokenType.PARA);
    const variable = this.expect(TokenType.IDENTIFICADOR).value;
    this.expect(TokenType.ASIGNAR);
    const start = this.parseExpression();
    this.expect(TokenType.HASTA);
    const end = this.parseExpression();
    this.expect(TokenType.HACER);

    const body: ASTNode[] = [];
    while (!this.match(TokenType.FIN_PARA, TokenType.EOF)) {
      const stmt = this.parseStatement();
      if (stmt) body.push(stmt);
    }

    this.expect(TokenType.FIN_PARA);

    return {
      type: NodeType.ForLoop,
      variable,
      start,
      end,
      body,
      line,
      column,
    };
  }

  private parsePrintStatement(): PrintStatement {
    const line = this.currentToken().line;
    const column = this.currentToken().column;

    this.expect(TokenType.IMPRIMIR);
    const expression = this.parseExpression();

    return {
      type: NodeType.PrintStatement,
      expression,
      line,
      column,
    };
  }

  private parseReadStatement(): ReadStatement {
    const line = this.currentToken().line;
    const column = this.currentToken().column;

    this.expect(TokenType.LEER);
    const variable = this.expect(TokenType.IDENTIFICADOR).value;

    return {
      type: NodeType.ReadStatement,
      variable,
      line,
      column,
    };
  }

  private parseExpression(): ASTNode {
    return this.parseOr();
  }

  private parseOr(): ASTNode {
    let left = this.parseAnd();

    while (this.match(TokenType.O)) {
      const token = this.advance();
      const right = this.parseAnd();
      left = {
        type: NodeType.BinaryExpr,
        left,
        operator: token.value,
        right,
        line: token.line,
        column: token.column,
      } as BinaryExpr;
    }

    return left;
  }

  private parseAnd(): ASTNode {
    let left = this.parseComparison();

    while (this.match(TokenType.Y)) {
      const token = this.advance();
      const right = this.parseComparison();
      left = {
        type: NodeType.BinaryExpr,
        left,
        operator: token.value,
        right,
        line: token.line,
        column: token.column,
      } as BinaryExpr;
    }

    return left;
  }

  private parseComparison(): ASTNode {
    let left = this.parseAddition();

    while (
      this.match(
        TokenType.IGUAL,
        TokenType.NO_IGUAL,
        TokenType.MAYOR,
        TokenType.MENOR,
        TokenType.MAYOR_IGUAL,
        TokenType.MENOR_IGUAL
      )
    ) {
      const token = this.advance();
      const right = this.parseAddition();
      left = {
        type: NodeType.BinaryExpr,
        left,
        operator: token.value,
        right,
        line: token.line,
        column: token.column,
      } as BinaryExpr;
    }

    return left;
  }

  private parseAddition(): ASTNode {
    let left = this.parseMultiplication();

    while (this.match(TokenType.SUMA, TokenType.RESTA)) {
      const token = this.advance();
      const right = this.parseMultiplication();
      left = {
        type: NodeType.BinaryExpr,
        left,
        operator: token.value,
        right,
        line: token.line,
        column: token.column,
      } as BinaryExpr;
    }

    return left;
  }

  private parseMultiplication(): ASTNode {
    let left = this.parseUnary();

    while (this.match(TokenType.MULT, TokenType.DIV, TokenType.MODULO)) {
      const token = this.advance();
      const right = this.parseUnary();
      left = {
        type: NodeType.BinaryExpr,
        left,
        operator: token.value,
        right,
        line: token.line,
        column: token.column,
      } as BinaryExpr;
    }

    return left;
  }

  private parseUnary(): ASTNode {
    if (this.match(TokenType.NO, TokenType.RESTA)) {
      const token = this.advance();
      const operand = this.parseUnary();
      return {
        type: NodeType.UnaryExpr,
        operator: token.value,
        operand,
        line: token.line,
        column: token.column,
      } as UnaryExpr;
    }

    return this.parsePrimary();
  }

  private parsePrimary(): ASTNode {
    const token = this.currentToken();

    if (this.match(TokenType.NUMERO)) {
      this.advance();
      const isFloat = token.value.includes('.');
      return {
        type: NodeType.Literal,
        value: isFloat ? parseFloat(token.value) : parseInt(token.value, 10),
        dataType: isFloat ? 'numero' : 'numero',
        line: token.line,
        column: token.column,
      } as Literal;
    }

    if (this.match(TokenType.CADENA)) {
      this.advance();
      return {
        type: NodeType.Literal,
        value: token.value,
        dataType: 'cadena',
        line: token.line,
        column: token.column,
      } as Literal;
    }

    if (this.match(TokenType.VERDADERO, TokenType.FALSO)) {
      this.advance();
      return {
        type: NodeType.Literal,
        value: token.type === TokenType.VERDADERO,
        dataType: 'booleano',
        line: token.line,
        column: token.column,
      } as Literal;
    }

    if (this.match(TokenType.IDENTIFICADOR)) {
      this.advance();
      return {
        type: NodeType.Identifier,
        name: token.value,
        line: token.line,
        column: token.column,
      } as Identifier;
    }

    if (this.match(TokenType.PAREN_ABIERTO)) {
      this.advance();
      const expr = this.parseExpression();
      this.expect(TokenType.PAREN_CERRADO);
      return expr;
    }

    throw new Error(`Unexpected token: ${token.type} at line ${token.line}`);
  }
}
