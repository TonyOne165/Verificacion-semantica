"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Lexer = exports.TokenType = void 0;
var TokenType;
(function (TokenType) {
    // Palabras clave
    TokenType["INICIO"] = "INICIO";
    TokenType["FIN"] = "FIN";
    TokenType["DECLARAR"] = "DECLARAR";
    TokenType["SI"] = "SI";
    TokenType["ENTONCES"] = "ENTONCES";
    TokenType["SINO"] = "SINO";
    TokenType["FIN_SI"] = "FIN_SI";
    TokenType["MIENTRAS"] = "MIENTRAS";
    TokenType["FIN_MIENTRAS"] = "FIN_MIENTRAS";
    TokenType["PARA"] = "PARA";
    TokenType["FIN_PARA"] = "FIN_PARA";
    TokenType["HACER"] = "HACER";
    TokenType["HASTA"] = "HASTA";
    TokenType["IMPRIMIR"] = "IMPRIMIR";
    TokenType["LEER"] = "LEER";
    TokenType["Y"] = "Y";
    TokenType["O"] = "O";
    TokenType["NO"] = "NO";
    TokenType["VERDADERO"] = "VERDADERO";
    TokenType["FALSO"] = "FALSO";
    // Tipos
    TokenType["ENTERO"] = "ENTERO";
    TokenType["REAL"] = "REAL";
    TokenType["TEXTO"] = "TEXTO";
    TokenType["BOOLEANO"] = "BOOLEANO";
    // Operadores
    TokenType["SUMA"] = "SUMA";
    TokenType["RESTA"] = "RESTA";
    TokenType["MULT"] = "MULT";
    TokenType["DIV"] = "DIV";
    TokenType["MODULO"] = "MODULO";
    TokenType["ASIGNAR"] = "ASIGNAR";
    TokenType["IGUAL"] = "IGUAL";
    TokenType["NO_IGUAL"] = "NO_IGUAL";
    TokenType["MAYOR"] = "MAYOR";
    TokenType["MENOR"] = "MENOR";
    TokenType["MAYOR_IGUAL"] = "MAYOR_IGUAL";
    TokenType["MENOR_IGUAL"] = "MENOR_IGUAL";
    // Delimitadores
    TokenType["PAREN_ABIERTO"] = "PAREN_ABIERTO";
    TokenType["PAREN_CERRADO"] = "PAREN_CERRADO";
    TokenType["COMA"] = "COMA";
    TokenType["DOS_PUNTOS"] = "DOS_PUNTOS";
    // Literales
    TokenType["NUMERO"] = "NUMERO";
    TokenType["CADENA"] = "CADENA";
    TokenType["IDENTIFICADOR"] = "IDENTIFICADOR";
    // Especial
    TokenType["EOF"] = "EOF";
    TokenType["NUEVA_LINEA"] = "NUEVA_LINEA";
})(TokenType || (exports.TokenType = TokenType = {}));
class Lexer {
    constructor(source) {
        this.position = 0;
        this.line = 1;
        this.column = 1;
        this.tokens = [];
        this.keywords = new Map([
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
        this.source = source;
    }
    currentChar() {
        if (this.position >= this.source.length) {
            return null;
        }
        return this.source[this.position];
    }
    peekChar(offset = 1) {
        const pos = this.position + offset;
        if (pos >= this.source.length) {
            return null;
        }
        return this.source[pos];
    }
    advance() {
        if (this.currentChar() === '\n') {
            this.line++;
            this.column = 1;
        }
        else {
            this.column++;
        }
        this.position++;
    }
    skipWhitespace() {
        while (this.currentChar() && /\s/.test(this.currentChar())) {
            if (this.currentChar() === '\n') {
                this.advance();
            }
            else {
                this.advance();
            }
        }
    }
    skipComment() {
        // Comentarios con //
        if (this.currentChar() === '/' && this.peekChar() === '/') {
            while (this.currentChar() && this.currentChar() !== '\n') {
                this.advance();
            }
        }
    }
    readNumber() {
        const startLine = this.line;
        const startColumn = this.column;
        let value = '';
        while (this.currentChar() && /[0-9.]/.test(this.currentChar())) {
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
    readString(quote) {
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
            }
            else {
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
    readIdentifier() {
        const startLine = this.line;
        const startColumn = this.column;
        let value = '';
        while (this.currentChar() && /[a-zA-Z0-9_]/.test(this.currentChar())) {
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
    tokenize() {
        this.tokens = [];
        while (this.position < this.source.length) {
            this.skipWhitespace();
            if (this.position >= this.source.length)
                break;
            // Skip comments
            if (this.currentChar() === '/' && this.peekChar() === '/') {
                this.skipComment();
                continue;
            }
            const line = this.line;
            const column = this.column;
            const char = this.currentChar();
            if (!char)
                break;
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
            }
            else if (char === '-') {
                this.tokens.push({ type: TokenType.RESTA, value: '-', line, column });
                this.advance();
            }
            else if (char === '*') {
                this.tokens.push({ type: TokenType.MULT, value: '*', line, column });
                this.advance();
            }
            else if (char === '/') {
                this.tokens.push({ type: TokenType.DIV, value: '/', line, column });
                this.advance();
            }
            else if (char === '%') {
                this.tokens.push({ type: TokenType.MODULO, value: '%', line, column });
                this.advance();
            }
            else if (char === '=') {
                if (this.peekChar() === '=') {
                    this.tokens.push({
                        type: TokenType.IGUAL,
                        value: '==',
                        line,
                        column,
                    });
                    this.advance();
                    this.advance();
                }
                else {
                    this.tokens.push({
                        type: TokenType.ASIGNAR,
                        value: '=',
                        line,
                        column,
                    });
                    this.advance();
                }
            }
            else if (char === '!') {
                if (this.peekChar() === '=') {
                    this.tokens.push({
                        type: TokenType.NO_IGUAL,
                        value: '!=',
                        line,
                        column,
                    });
                    this.advance();
                    this.advance();
                }
                else {
                    this.advance();
                }
            }
            else if (char === '>') {
                if (this.peekChar() === '=') {
                    this.tokens.push({
                        type: TokenType.MAYOR_IGUAL,
                        value: '>=',
                        line,
                        column,
                    });
                    this.advance();
                    this.advance();
                }
                else {
                    this.tokens.push({
                        type: TokenType.MAYOR,
                        value: '>',
                        line,
                        column,
                    });
                    this.advance();
                }
            }
            else if (char === '<') {
                if (this.peekChar() === '=') {
                    this.tokens.push({
                        type: TokenType.MENOR_IGUAL,
                        value: '<=',
                        line,
                        column,
                    });
                    this.advance();
                    this.advance();
                }
                else {
                    this.tokens.push({
                        type: TokenType.MENOR,
                        value: '<',
                        line,
                        column,
                    });
                    this.advance();
                }
            }
            else if (char === '(') {
                this.tokens.push({
                    type: TokenType.PAREN_ABIERTO,
                    value: '(',
                    line,
                    column,
                });
                this.advance();
            }
            else if (char === ')') {
                this.tokens.push({
                    type: TokenType.PAREN_CERRADO,
                    value: ')',
                    line,
                    column,
                });
                this.advance();
            }
            else if (char === ',') {
                this.tokens.push({ type: TokenType.COMA, value: ',', line, column });
                this.advance();
            }
            else if (char === ':') {
                this.tokens.push({
                    type: TokenType.DOS_PUNTOS,
                    value: ':',
                    line,
                    column,
                });
                this.advance();
            }
            else {
                // Unknown character
                this.advance();
            }
        }
        this.tokens.push({ type: TokenType.EOF, value: '', line: this.line, column: this.column });
        return this.tokens;
    }
}
exports.Lexer = Lexer;
//# sourceMappingURL=lexer.js.map