"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Parser = exports.NodeType = void 0;
const lexer_1 = require("./lexer");
var NodeType;
(function (NodeType) {
    NodeType["Program"] = "Program";
    NodeType["Declaration"] = "Declaration";
    NodeType["Assignment"] = "Assignment";
    NodeType["IfStatement"] = "IfStatement";
    NodeType["WhileLoop"] = "WhileLoop";
    NodeType["ForLoop"] = "ForLoop";
    NodeType["PrintStatement"] = "PrintStatement";
    NodeType["ReadStatement"] = "ReadStatement";
    NodeType["BinaryExpr"] = "BinaryExpr";
    NodeType["UnaryExpr"] = "UnaryExpr";
    NodeType["Literal"] = "Literal";
    NodeType["Identifier"] = "Identifier";
    NodeType["Block"] = "Block";
})(NodeType || (exports.NodeType = NodeType = {}));
class Parser {
    constructor(source) {
        this.tokens = [];
        this.current = 0;
        const lexer = new lexer_1.Lexer(source);
        this.tokens = lexer.tokenize();
    }
    currentToken() {
        if (this.current >= this.tokens.length) {
            return this.tokens[this.tokens.length - 1];
        }
        return this.tokens[this.current];
    }
    peekToken(offset = 1) {
        const pos = this.current + offset;
        if (pos >= this.tokens.length) {
            return this.tokens[this.tokens.length - 1];
        }
        return this.tokens[pos];
    }
    advance() {
        const token = this.currentToken();
        if (token.type !== lexer_1.TokenType.EOF) {
            this.current++;
        }
        return token;
    }
    expect(type) {
        const token = this.currentToken();
        if (token.type !== type) {
            throw new Error(`Expected ${type} but got ${token.type} at line ${token.line}`);
        }
        return this.advance();
    }
    match(...types) {
        return types.includes(this.currentToken().type);
    }
    parse() {
        const statements = [];
        this.expect(lexer_1.TokenType.INICIO);
        while (!this.match(lexer_1.TokenType.FIN, lexer_1.TokenType.EOF)) {
            const stmt = this.parseStatement();
            if (stmt) {
                statements.push(stmt);
            }
        }
        this.expect(lexer_1.TokenType.FIN);
        return {
            type: NodeType.Program,
            statements,
            line: 1,
            column: 1,
        };
    }
    parseStatement() {
        if (this.match(lexer_1.TokenType.DECLARAR)) {
            return this.parseDeclaration();
        }
        else if (this.match(lexer_1.TokenType.SI)) {
            return this.parseIfStatement();
        }
        else if (this.match(lexer_1.TokenType.MIENTRAS)) {
            return this.parseWhileLoop();
        }
        else if (this.match(lexer_1.TokenType.PARA)) {
            return this.parseForLoop();
        }
        else if (this.match(lexer_1.TokenType.IMPRIMIR)) {
            return this.parsePrintStatement();
        }
        else if (this.match(lexer_1.TokenType.LEER)) {
            return this.parseReadStatement();
        }
        else if (this.match(lexer_1.TokenType.IDENTIFICADOR)) {
            return this.parseAssignment();
        }
        return null;
    }
    parseDeclaration() {
        const line = this.currentToken().line;
        const column = this.currentToken().column;
        this.expect(lexer_1.TokenType.DECLARAR);
        const dataType = this.parseType();
        this.expect(lexer_1.TokenType.DOS_PUNTOS);
        const variables = [];
        do {
            const varLine = this.currentToken().line;
            const varColumn = this.currentToken().column;
            const name = this.expect(lexer_1.TokenType.IDENTIFICADOR).value;
            variables.push({ name, line: varLine, column: varColumn });
            if (this.match(lexer_1.TokenType.COMA)) {
                this.advance();
            }
            else {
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
    parseType() {
        const token = this.currentToken();
        if (this.match(lexer_1.TokenType.ENTERO, lexer_1.TokenType.REAL, lexer_1.TokenType.TEXTO, lexer_1.TokenType.BOOLEANO)) {
            this.advance();
            return token.value;
        }
        throw new Error(`Expected type but got ${token.type} at line ${token.line}`);
    }
    parseAssignment() {
        const line = this.currentToken().line;
        const column = this.currentToken().column;
        const variable = this.expect(lexer_1.TokenType.IDENTIFICADOR).value;
        this.expect(lexer_1.TokenType.ASIGNAR);
        const value = this.parseExpression();
        return {
            type: NodeType.Assignment,
            variable,
            value,
            line,
            column,
        };
    }
    parseIfStatement() {
        const line = this.currentToken().line;
        const column = this.currentToken().column;
        this.expect(lexer_1.TokenType.SI);
        const condition = this.parseExpression();
        this.expect(lexer_1.TokenType.ENTONCES);
        const thenBlock = [];
        while (!this.match(lexer_1.TokenType.FIN_SI, lexer_1.TokenType.SINO, lexer_1.TokenType.EOF)) {
            const stmt = this.parseStatement();
            if (stmt)
                thenBlock.push(stmt);
        }
        let elseBlock;
        if (this.match(lexer_1.TokenType.SINO)) {
            this.advance();
            elseBlock = [];
            while (!this.match(lexer_1.TokenType.FIN_SI, lexer_1.TokenType.EOF)) {
                const stmt = this.parseStatement();
                if (stmt)
                    elseBlock.push(stmt);
            }
        }
        this.expect(lexer_1.TokenType.FIN_SI);
        return {
            type: NodeType.IfStatement,
            condition,
            thenBlock,
            elseBlock,
            line,
            column,
        };
    }
    parseWhileLoop() {
        const line = this.currentToken().line;
        const column = this.currentToken().column;
        this.expect(lexer_1.TokenType.MIENTRAS);
        const condition = this.parseExpression();
        this.expect(lexer_1.TokenType.HACER);
        const body = [];
        while (!this.match(lexer_1.TokenType.FIN_MIENTRAS, lexer_1.TokenType.EOF)) {
            const stmt = this.parseStatement();
            if (stmt)
                body.push(stmt);
        }
        this.expect(lexer_1.TokenType.FIN_MIENTRAS);
        return {
            type: NodeType.WhileLoop,
            condition,
            body,
            line,
            column,
        };
    }
    parseForLoop() {
        const line = this.currentToken().line;
        const column = this.currentToken().column;
        this.expect(lexer_1.TokenType.PARA);
        const variable = this.expect(lexer_1.TokenType.IDENTIFICADOR).value;
        this.expect(lexer_1.TokenType.ASIGNAR);
        const start = this.parseExpression();
        this.expect(lexer_1.TokenType.HASTA);
        const end = this.parseExpression();
        this.expect(lexer_1.TokenType.HACER);
        const body = [];
        while (!this.match(lexer_1.TokenType.FIN_PARA, lexer_1.TokenType.EOF)) {
            const stmt = this.parseStatement();
            if (stmt)
                body.push(stmt);
        }
        this.expect(lexer_1.TokenType.FIN_PARA);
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
    parsePrintStatement() {
        const line = this.currentToken().line;
        const column = this.currentToken().column;
        this.expect(lexer_1.TokenType.IMPRIMIR);
        const expression = this.parseExpression();
        return {
            type: NodeType.PrintStatement,
            expression,
            line,
            column,
        };
    }
    parseReadStatement() {
        const line = this.currentToken().line;
        const column = this.currentToken().column;
        this.expect(lexer_1.TokenType.LEER);
        const variable = this.expect(lexer_1.TokenType.IDENTIFICADOR).value;
        return {
            type: NodeType.ReadStatement,
            variable,
            line,
            column,
        };
    }
    parseExpression() {
        return this.parseOr();
    }
    parseOr() {
        let left = this.parseAnd();
        while (this.match(lexer_1.TokenType.O)) {
            const token = this.advance();
            const right = this.parseAnd();
            left = {
                type: NodeType.BinaryExpr,
                left,
                operator: token.value,
                right,
                line: token.line,
                column: token.column,
            };
        }
        return left;
    }
    parseAnd() {
        let left = this.parseComparison();
        while (this.match(lexer_1.TokenType.Y)) {
            const token = this.advance();
            const right = this.parseComparison();
            left = {
                type: NodeType.BinaryExpr,
                left,
                operator: token.value,
                right,
                line: token.line,
                column: token.column,
            };
        }
        return left;
    }
    parseComparison() {
        let left = this.parseAddition();
        while (this.match(lexer_1.TokenType.IGUAL, lexer_1.TokenType.NO_IGUAL, lexer_1.TokenType.MAYOR, lexer_1.TokenType.MENOR, lexer_1.TokenType.MAYOR_IGUAL, lexer_1.TokenType.MENOR_IGUAL)) {
            const token = this.advance();
            const right = this.parseAddition();
            left = {
                type: NodeType.BinaryExpr,
                left,
                operator: token.value,
                right,
                line: token.line,
                column: token.column,
            };
        }
        return left;
    }
    parseAddition() {
        let left = this.parseMultiplication();
        while (this.match(lexer_1.TokenType.SUMA, lexer_1.TokenType.RESTA)) {
            const token = this.advance();
            const right = this.parseMultiplication();
            left = {
                type: NodeType.BinaryExpr,
                left,
                operator: token.value,
                right,
                line: token.line,
                column: token.column,
            };
        }
        return left;
    }
    parseMultiplication() {
        let left = this.parseUnary();
        while (this.match(lexer_1.TokenType.MULT, lexer_1.TokenType.DIV, lexer_1.TokenType.MODULO)) {
            const token = this.advance();
            const right = this.parseUnary();
            left = {
                type: NodeType.BinaryExpr,
                left,
                operator: token.value,
                right,
                line: token.line,
                column: token.column,
            };
        }
        return left;
    }
    parseUnary() {
        if (this.match(lexer_1.TokenType.NO, lexer_1.TokenType.RESTA)) {
            const token = this.advance();
            const operand = this.parseUnary();
            return {
                type: NodeType.UnaryExpr,
                operator: token.value,
                operand,
                line: token.line,
                column: token.column,
            };
        }
        return this.parsePrimary();
    }
    parsePrimary() {
        const token = this.currentToken();
        if (this.match(lexer_1.TokenType.NUMERO)) {
            this.advance();
            const isFloat = token.value.includes('.');
            return {
                type: NodeType.Literal,
                value: isFloat ? parseFloat(token.value) : parseInt(token.value, 10),
                dataType: isFloat ? 'numero' : 'numero',
                line: token.line,
                column: token.column,
            };
        }
        if (this.match(lexer_1.TokenType.CADENA)) {
            this.advance();
            return {
                type: NodeType.Literal,
                value: token.value,
                dataType: 'cadena',
                line: token.line,
                column: token.column,
            };
        }
        if (this.match(lexer_1.TokenType.VERDADERO, lexer_1.TokenType.FALSO)) {
            this.advance();
            return {
                type: NodeType.Literal,
                value: token.type === lexer_1.TokenType.VERDADERO,
                dataType: 'booleano',
                line: token.line,
                column: token.column,
            };
        }
        if (this.match(lexer_1.TokenType.IDENTIFICADOR)) {
            this.advance();
            return {
                type: NodeType.Identifier,
                name: token.value,
                line: token.line,
                column: token.column,
            };
        }
        if (this.match(lexer_1.TokenType.PAREN_ABIERTO)) {
            this.advance();
            const expr = this.parseExpression();
            this.expect(lexer_1.TokenType.PAREN_CERRADO);
            return expr;
        }
        throw new Error(`Unexpected token: ${token.type} at line ${token.line}`);
    }
}
exports.Parser = Parser;
//# sourceMappingURL=parser.js.map