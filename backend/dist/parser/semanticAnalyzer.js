"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SemanticAnalyzer = void 0;
const parser_1 = require("./parser");
class SemanticAnalyzer {
    constructor() {
        this.errors = [];
        this.warnings = [];
        this.variables = new Map();
        this.scope = 0;
        this.validTypes = new Set(['entero', 'real', 'texto', 'booleano']);
    }
    analyze(ast) {
        this.errors = [];
        this.warnings = [];
        this.variables.clear();
        this.scope = 0;
        this.analyzeNode(ast);
        return {
            errors: this.errors,
            warnings: this.warnings,
        };
    }
    analyzeNode(node) {
        switch (node.type) {
            case parser_1.NodeType.Program:
                return this.analyzeProgram(node);
            case parser_1.NodeType.Declaration:
                return this.analyzeDeclaration(node);
            case parser_1.NodeType.Assignment:
                return this.analyzeAssignment(node);
            case parser_1.NodeType.IfStatement:
                return this.analyzeIfStatement(node);
            case parser_1.NodeType.WhileLoop:
                return this.analyzeWhileLoop(node);
            case parser_1.NodeType.ForLoop:
                return this.analyzeForLoop(node);
            case parser_1.NodeType.PrintStatement:
                return this.analyzeExpression(node.expression);
            case parser_1.NodeType.ReadStatement:
                return this.analyzeReadStatement(node);
            case parser_1.NodeType.BinaryExpr:
                return this.analyzeBinaryExpr(node);
            case parser_1.NodeType.Identifier:
                return this.analyzeIdentifier(node);
            case parser_1.NodeType.Literal:
                return this.analyzeLiteral(node);
            default:
                return 'unknown';
        }
    }
    analyzeProgram(node) {
        for (const stmt of node.statements) {
            this.analyzeNode(stmt);
        }
        return 'void';
    }
    analyzeDeclaration(node) {
        const dataType = node.dataType;
        if (!this.validTypes.has(dataType)) {
            this.addError('INVALID_TYPE', `Tipo de dato inválido: ${dataType}`, node.line, node.column);
        }
        for (const variable of node.variables) {
            if (this.isDeclaredInScope(variable.name, this.scope)) {
                this.addError('REDECLARATION', `Variable '${variable.name}' ya ha sido declarada`, variable.line, variable.column);
            }
            else {
                this.addVariable(variable.name, dataType, false, this.scope, variable.line, variable.column);
            }
        }
        return 'void';
    }
    analyzeAssignment(node) {
        const variable = this.getVariable(node.variable);
        if (!variable) {
            this.addError('UNDECLARED_VARIABLE', `Variable '${node.variable}' no ha sido declarada`, node.line, node.column);
            return 'unknown';
        }
        const valueType = this.analyzeExpression(node.value);
        if (!this.areTypesCompatible(variable.dataType, valueType)) {
            this.addError('TYPE_MISMATCH', `No se puede asignar tipo '${valueType}' a variable de tipo '${variable.dataType}'`, node.line, node.column);
        }
        // Mark as initialized
        if (variable) {
            variable.initialized = true;
        }
        return 'void';
    }
    analyzeIfStatement(node) {
        const condType = this.analyzeExpression(node.condition);
        if (condType !== 'booleano' && condType !== 'unknown') {
            this.addWarning('TYPE_MISMATCH', `Se esperaba tipo 'booleano' en la condición, pero se obtuvo '${condType}'`, node.line, node.column);
        }
        this.scope++;
        for (const stmt of node.thenBlock) {
            this.analyzeNode(stmt);
        }
        this.scope--;
        if (node.elseBlock) {
            this.scope++;
            for (const stmt of node.elseBlock) {
                this.analyzeNode(stmt);
            }
            this.scope--;
        }
        return 'void';
    }
    analyzeWhileLoop(node) {
        const condType = this.analyzeExpression(node.condition);
        if (condType !== 'booleano' && condType !== 'unknown') {
            this.addWarning('TYPE_MISMATCH', `Se esperaba tipo 'booleano' en la condición, pero se obtuvo '${condType}'`, node.line, node.column);
        }
        this.scope++;
        for (const stmt of node.body) {
            this.analyzeNode(stmt);
        }
        this.scope--;
        return 'void';
    }
    analyzeForLoop(node) {
        const variable = this.getVariable(node.variable);
        if (!variable) {
            this.addError('UNDECLARED_VARIABLE', `Variable '${node.variable}' no ha sido declarada`, node.line, node.column);
        }
        const startType = this.analyzeExpression(node.start);
        const endType = this.analyzeExpression(node.end);
        if (variable &&
            !this.areTypesCompatible(variable.dataType, startType) &&
            startType !== 'unknown') {
            this.addError('TYPE_MISMATCH', `Inicio del bucle debe ser compatible con tipo '${variable.dataType}'`, node.line, node.column);
        }
        this.scope++;
        for (const stmt of node.body) {
            this.analyzeNode(stmt);
        }
        this.scope--;
        return 'void';
    }
    analyzeReadStatement(node) {
        const variable = this.getVariable(node.variable);
        if (!variable) {
            this.addError('UNDECLARED_VARIABLE', `Variable '${node.variable}' no ha sido declarada`, node.line, node.column);
            return 'unknown';
        }
        if (variable) {
            variable.initialized = true;
        }
        return 'void';
    }
    analyzeExpression(node) {
        return this.analyzeNode(node);
    }
    analyzeBinaryExpr(node) {
        const leftType = this.analyzeExpression(node.left);
        const rightType = this.analyzeExpression(node.right);
        const operator = node.operator;
        // Arithmetic operators
        if (['+', '-', '*', '/', '%'].includes(operator)) {
            if ((leftType === 'texto' || rightType === 'texto') && operator !== '+') {
                this.addError('INVALID_OPERATION', `Operador '${operator}' no es válido para tipo 'texto'`, node.line, node.column);
                return 'unknown';
            }
            if (operator === '+' && (leftType === 'texto' || rightType === 'texto')) {
                return 'texto';
            }
            if ((leftType === 'real' || rightType === 'real') && leftType !== 'unknown' && rightType !== 'unknown') {
                return 'real';
            }
            if ((leftType === 'entero' || leftType === 'unknown') && (rightType === 'entero' || rightType === 'unknown')) {
                return 'entero';
            }
            if (leftType === 'desconocido' || rightType === 'desconocido') {
                return 'unknown';
            }
            return 'unknown';
        }
        // Comparison operators
        if (['==', '!=', '>', '<', '>=', '<='].includes(operator)) {
            if (!this.areComparableTypes(leftType, rightType)) {
                this.addWarning('TYPE_MISMATCH', `Comparación entre tipos incompatibles: '${leftType}' y '${rightType}'`, node.line, node.column);
            }
            return 'booleano';
        }
        // Logical operators
        if (['Y', 'O'].includes(operator)) {
            if ((leftType !== 'booleano' && leftType !== 'unknown') || (rightType !== 'booleano' && rightType !== 'unknown')) {
                this.addError('INVALID_OPERATION', `Operador '${operator}' requiere operandos de tipo 'booleano'`, node.line, node.column);
                return 'unknown';
            }
            return 'booleano';
        }
        return 'unknown';
    }
    analyzeIdentifier(node) {
        const variable = this.getVariable(node.name);
        if (!variable) {
            this.addError('UNDECLARED_VARIABLE', `Variable '${node.name}' no ha sido declarada`, node.line, node.column);
            return 'unknown';
        }
        if (!variable.initialized) {
            this.addWarning('UNINITIALIZED_VARIABLE', `Variable '${node.name}' es usada sin ser inicializada`, node.line, node.column);
        }
        return variable.dataType;
    }
    analyzeLiteral(node) {
        return node.dataType;
    }
    addVariable(name, dataType, initialized, scope, line, column) {
        if (!this.variables.has(name)) {
            this.variables.set(name, []);
        }
        this.variables.get(name).push({
            name,
            dataType,
            initialized,
            scope,
            line,
            column,
        });
    }
    getVariable(name) {
        const vars = this.variables.get(name);
        if (!vars || vars.length === 0) {
            return null;
        }
        // Return the most recent variable in the current or parent scope
        for (let i = vars.length - 1; i >= 0; i--) {
            if (vars[i].scope <= this.scope) {
                return vars[i];
            }
        }
        return null;
    }
    isDeclaredInScope(name, scope) {
        const vars = this.variables.get(name);
        if (!vars)
            return false;
        return vars.some((v) => v.scope === scope);
    }
    areTypesCompatible(type1, type2) {
        if (type1 === type2)
            return true;
        if (type1 === 'unknown' || type2 === 'unknown')
            return true;
        // Numeric types are compatible
        if ((type1 === 'entero' || type1 === 'real') && (type2 === 'entero' || type2 === 'real')) {
            return true;
        }
        return false;
    }
    areComparableTypes(type1, type2) {
        if (type1 === 'unknown' || type2 === 'unknown')
            return true;
        if (type1 === type2)
            return true;
        // Numeric types can be compared
        if ((type1 === 'entero' || type1 === 'real') && (type2 === 'entero' || type2 === 'real')) {
            return true;
        }
        return false;
    }
    addError(type, message, line, column) {
        this.errors.push({ type, message, line, column });
    }
    addWarning(type, message, line, column) {
        this.warnings.push({ type, message, line, column });
    }
}
exports.SemanticAnalyzer = SemanticAnalyzer;
//# sourceMappingURL=semanticAnalyzer.js.map