export enum TokenType {
  // Palabras clave
  INICIO = 'INICIO',
  FIN = 'FIN',
  DECLARAR = 'DECLARAR',
  SI = 'SI',
  ENTONCES = 'ENTONCES',
  SINO = 'SINO',
  FIN_SI = 'FIN_SI',
  MIENTRAS = 'MIENTRAS',
  FIN_MIENTRAS = 'FIN_MIENTRAS',
  PARA = 'PARA',
  FIN_PARA = 'FIN_PARA',
  HACER = 'HACER',
  HASTA = 'HASTA',
  IMPRIMIR = 'IMPRIMIR',
  LEER = 'LEER',
  Y = 'Y',
  O = 'O',
  NO = 'NO',
  VERDADERO = 'VERDADERO',
  FALSO = 'FALSO',

  // Tipos
  ENTERO = 'ENTERO',
  REAL = 'REAL',
  TEXTO = 'TEXTO',
  BOOLEANO = 'BOOLEANO',

  // Operadores
  SUMA = 'SUMA',
  RESTA = 'RESTA',
  MULT = 'MULT',
  DIV = 'DIV',
  MODULO = 'MODULO',
  ASIGNAR = 'ASIGNAR',
  IGUAL = 'IGUAL',
  NO_IGUAL = 'NO_IGUAL',
  MAYOR = 'MAYOR',
  MENOR = 'MENOR',
  MAYOR_IGUAL = 'MAYOR_IGUAL',
  MENOR_IGUAL = 'MENOR_IGUAL',

  // Delimitadores
  PAREN_ABIERTO = 'PAREN_ABIERTO',
  PAREN_CERRADO = 'PAREN_CERRADO',
  COMA = 'COMA',
  DOS_PUNTOS = 'DOS_PUNTOS',

  // Literales
  NUMERO = 'NUMERO',
  CADENA = 'CADENA',
  IDENTIFICADOR = 'IDENTIFICADOR',

  // Especial
  EOF = 'EOF',
  NUEVA_LINEA = 'NUEVA_LINEA',
}

export interface Token {
  type: TokenType;
  value: string;
  line: number;
  column: number;
}

export class Lexer {
  private source: string;
  private position: number = 0;
  private line: number = 1;
  private column: number = 1;
  private tokens: Token[] = [];

  private keywords: Map<string, TokenType> = new Map([
    ['INICIO', TokenType.INICIO],
    ['FIN', TokenType.FIN],
    ['DECLARAR', TokenType.DECLARAR],
    ['SI', TokenType.SI],
    ['ENTONCES', TokenType.ENTONCES],
    ['SINO', TokenType.SINO],
    ['FIN_SI', TokenType.FIN_SI],
    ['MIENTRAS', TokenType.MIENTRAS],
    ['FIN_MIENTRAS', TokenType.FIN_MIENTRAS],
    ['PARA', TokenType.PARA],
    ['FIN_PARA', TokenType.FIN_PARA],
    ['HACER', TokenType.HACER],
    ['HASTA', TokenType.HASTA],
    ['IMPRIMIR', TokenType.IMPRIMIR],
    ['LEER', TokenType.LEER],
    ['Y', TokenType.Y],
    ['O', TokenType.O],
    ['NO', TokenType.NO],
    ['VERDADERO', TokenType.VERDADERO],
    ['FALSO', TokenType.FALSO],
    ['entero', TokenType.ENTERO],
    ['real', TokenType.REAL],
    ['texto', TokenType.TEXTO],
    ['booleano', TokenType.BOOLEANO],
  ]);

  constructor(source: string) {
    this.source = source;
  }

  private currentChar(): string | null {
    if (this.position >= this.source.length) {
      return null;
    }
    return this.source[this.position];
  }

  private peekChar(offset: number = 1): string | null {
    const pos = this.position + offset;
    if (pos >= this.source.length) {
      return null;
    }
    return this.source[pos];
  }

  private advance(): void {
    if (this.currentChar() === '\n') {
      this.line++;
      this.column = 1;
    } else {
      this.column++;
    }
    this.position++;
  }

  private skipWhitespace(): void {
    while (this.currentChar() && /\s/.test(this.currentChar()!)) {
      if (this.currentChar() === '\n') {
        this.advance();
      } else {
        this.advance();
      }
    }
  }

  private skipComment(): void {
    // Comentarios con //
    if (this.currentChar() === '/' && this.peekChar() === '/') {
      while (this.currentChar() && this.currentChar() !== '\n') {
        this.advance();
      }
    }
  }

  private readNumber(): Token {
    const startLine = this.line;
    const startColumn = this.column;
    let value = '';

    while (this.currentChar() && /[0-9.]/.test(this.currentChar()!)) {
      value += this.currentChar();
      this.advance();
    }

    return {
      type: TokenType.NUMERO,
      value,
      line: startLine,
      column: startColumn,
    };
  }

  private readString(quote: string): Token {
    const startLine = this.line;
    const startColumn = this.column;
    let value = '';
    this.advance(); // Skip opening quote

    while (this.currentChar() && this.currentChar() !== quote) {
      if (this.currentChar() === '\\') {
        this.advance();
        const next = this.currentChar();
        switch (next) {
          case 'n':
            value += '\n';
            break;
          case 't':
            value += '\t';
            break;
          case '\\':
            value += '\\';
            break;
          case quote:
            value += quote;
            break;
          default:
            value += next;
        }
        this.advance();
      } else {
        value += this.currentChar();
        this.advance();
      }
    }

    if (this.currentChar() === quote) {
      this.advance(); // Skip closing quote
    }

    return {
      type: TokenType.CADENA,
      value,
      line: startLine,
      column: startColumn,
    };
  }

  private readIdentifier(): Token {
    const startLine = this.line;
    const startColumn = this.column;
    let value = '';

    while (this.currentChar() && /[a-zA-Z0-9_]/.test(this.currentChar()!)) {
      value += this.currentChar();
      this.advance();
    }

    const type = this.keywords.get(value) || TokenType.IDENTIFICADOR;

    return {
      type,
      value,
      line: startLine,
      column: startColumn,
    };
  }

  public tokenize(): Token[] {
    this.tokens = [];

    while (this.position < this.source.length) {
      this.skipWhitespace();

      if (this.position >= this.source.length) break;

      // Skip comments
      if (this.currentChar() === '/' && this.peekChar() === '/') {
        this.skipComment();
        continue;
      }

      const line = this.line;
      const column = this.column;
      const char = this.currentChar();

      if (!char) break;

      // Numbers
      if (/[0-9]/.test(char)) {
        this.tokens.push(this.readNumber());
      }
      // Strings
      else if (char === '"' || char === "'") {
        this.tokens.push(this.readString(char));
      }
      // Identifiers and keywords
      else if (/[a-zA-Z_]/.test(char)) {
        this.tokens.push(this.readIdentifier());
      }
      // Operators and delimiters
      else if (char === '+') {
        this.tokens.push({ type: TokenType.SUMA, value: '+', line, column });
        this.advance();
      } else if (char === '-') {
        this.tokens.push({ type: TokenType.RESTA, value: '-', line, column });
        this.advance();
      } else if (char === '*') {
        this.tokens.push({ type: TokenType.MULT, value: '*', line, column });
        this.advance();
      } else if (char === '/') {
        this.tokens.push({ type: TokenType.DIV, value: '/', line, column });
        this.advance();
      } else if (char === '%') {
        this.tokens.push({ type: TokenType.MODULO, value: '%', line, column });
        this.advance();
      } else if (char === '=') {
        if (this.peekChar() === '=') {
          this.tokens.push({
            type: TokenType.IGUAL,
            value: '==',
            line,
            column,
          });
          this.advance();
          this.advance();
        } else {
          this.tokens.push({
            type: TokenType.ASIGNAR,
            value: '=',
            line,
            column,
          });
          this.advance();
        }
      } else if (char === '!') {
        if (this.peekChar() === '=') {
          this.tokens.push({
            type: TokenType.NO_IGUAL,
            value: '!=',
            line,
            column,
          });
          this.advance();
          this.advance();
        } else {
          this.advance();
        }
      } else if (char === '>') {
        if (this.peekChar() === '=') {
          this.tokens.push({
            type: TokenType.MAYOR_IGUAL,
            value: '>=',
            line,
            column,
          });
          this.advance();
          this.advance();
        } else {
          this.tokens.push({
            type: TokenType.MAYOR,
            value: '>',
            line,
            column,
          });
          this.advance();
        }
      } else if (char === '<') {
        if (this.peekChar() === '=') {
          this.tokens.push({
            type: TokenType.MENOR_IGUAL,
            value: '<=',
            line,
            column,
          });
          this.advance();
          this.advance();
        } else {
          this.tokens.push({
            type: TokenType.MENOR,
            value: '<',
            line,
            column,
          });
          this.advance();
        }
      } else if (char === '(') {
        this.tokens.push({
          type: TokenType.PAREN_ABIERTO,
          value: '(',
          line,
          column,
        });
        this.advance();
      } else if (char === ')') {
        this.tokens.push({
          type: TokenType.PAREN_CERRADO,
          value: ')',
          line,
          column,
        });
        this.advance();
      } else if (char === ',') {
        this.tokens.push({ type: TokenType.COMA, value: ',', line, column });
        this.advance();
      } else if (char === ':') {
        this.tokens.push({
          type: TokenType.DOS_PUNTOS,
          value: ':',
          line,
          column,
        });
        this.advance();
      } else {
        // Unknown character
        this.advance();
      }
    }

    this.tokens.push({ type: TokenType.EOF, value: '', line: this.line, column: this.column });
    return this.tokens;
  }
}
