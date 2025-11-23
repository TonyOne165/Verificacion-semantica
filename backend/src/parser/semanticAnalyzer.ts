import {
  ASTNode,
  NodeType,
  Program,
  Declaration,
  Assignment,
  IfStatement,
  WhileLoop,
  ForLoop,
  BinaryExpr,
  Identifier,
  Literal,
} from './parser';

export interface AnalysisError {
  type: string;
  message: string;
  line: number;
  column: number;
}

export interface AnalysisWarning {
  type: string;
  message: string;
  line: number;
  column: number;
}

interface Variable {
  name: string;
  dataType: string;
  initialized: boolean;
  scope: number;
  line: number;
  column: number;
}

export class SemanticAnalyzer {
  private errors: AnalysisError[] = [];
  private warnings: AnalysisWarning[] = [];
  private variables: Map<string, Variable[]> = new Map();
  private scope: number = 0;
  private validTypes = new Set(['entero', 'real', 'texto', 'booleano']);

  analyze(ast: Program): { errors: AnalysisError[]; warnings: AnalysisWarning[] } {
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

  private analyzeNode(node: ASTNode): string {
    switch (node.type) {
      case NodeType.Program:
        return this.analyzeProgram(node as Program);
      case NodeType.Declaration:
        return this.analyzeDeclaration(node as Declaration);
      case NodeType.Assignment:
        return this.analyzeAssignment(node as Assignment);
      case NodeType.IfStatement:
        return this.analyzeIfStatement(node as IfStatement);
      case NodeType.WhileLoop:
        return this.analyzeWhileLoop(node as WhileLoop);
      case NodeType.ForLoop:
        return this.analyzeForLoop(node as ForLoop);
      case NodeType.PrintStatement:
        return this.analyzeExpression((node as any).expression);
      case NodeType.ReadStatement:
        return this.analyzeReadStatement(node as any);
      case NodeType.BinaryExpr:
        return this.analyzeBinaryExpr(node as BinaryExpr);
      case NodeType.Identifier:
        return this.analyzeIdentifier(node as Identifier);
      case NodeType.Literal:
        return this.analyzeLiteral(node as Literal);
      default:
        return 'unknown';
    }
  }

  private analyzeProgram(node: Program): string {
    for (const stmt of node.statements) {
      this.analyzeNode(stmt);
    }
    return 'void';
  }

  private analyzeDeclaration(node: Declaration): string {
    const dataType = node.dataType;

    if (!this.validTypes.has(dataType)) {
      this.addError(
        'INVALID_TYPE',
        `Tipo de dato inválido: ${dataType}`,
        node.line,
        node.column
      );
    }

    for (const variable of node.variables) {
      if (this.isDeclaredInScope(variable.name, this.scope)) {
        this.addError(
          'REDECLARATION',
          `Variable '${variable.name}' ya ha sido declarada`,
          variable.line,
          variable.column
        );
      } else {
        this.addVariable(variable.name, dataType, false, this.scope, variable.line, variable.column);
      }
    }

    return 'void';
  }

  private analyzeAssignment(node: Assignment): string {
    const variable = this.getVariable(node.variable);

    if (!variable) {
      this.addError(
        'UNDECLARED_VARIABLE',
        `Variable '${node.variable}' no ha sido declarada`,
        node.line,
        node.column
      );
      return 'unknown';
    }

    const valueType = this.analyzeExpression(node.value);

    if (!this.areTypesCompatible(variable.dataType, valueType)) {
      this.addError(
        'TYPE_MISMATCH',
        `No se puede asignar tipo '${valueType}' a variable de tipo '${variable.dataType}'`,
        node.line,
        node.column
      );
    }

    // Mark as initialized
    if (variable) {
      variable.initialized = true;
    }

    return 'void';
  }

  private analyzeIfStatement(node: IfStatement): string {
    const condType = this.analyzeExpression(node.condition);

    if (condType !== 'booleano' && condType !== 'unknown') {
      this.addWarning(
        'TYPE_MISMATCH',
        `Se esperaba tipo 'booleano' en la condición, pero se obtuvo '${condType}'`,
        node.line,
        node.column
      );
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

  private analyzeWhileLoop(node: WhileLoop): string {
    const condType = this.analyzeExpression(node.condition);

    if (condType !== 'booleano' && condType !== 'unknown') {
      this.addWarning(
        'TYPE_MISMATCH',
        `Se esperaba tipo 'booleano' en la condición, pero se obtuvo '${condType}'`,
        node.line,
        node.column
      );
    }

    this.scope++;
    for (const stmt of node.body) {
      this.analyzeNode(stmt);
    }
    this.scope--;

    return 'void';
  }

  private analyzeForLoop(node: ForLoop): string {
    const variable = this.getVariable(node.variable);

    if (!variable) {
      this.addError(
        'UNDECLARED_VARIABLE',
        `Variable '${node.variable}' no ha sido declarada`,
        node.line,
        node.column
      );
    }

    const startType = this.analyzeExpression(node.start);
    const endType = this.analyzeExpression(node.end);

    if (
      variable &&
      !this.areTypesCompatible(variable.dataType, startType) &&
      startType !== 'unknown'
    ) {
      this.addError(
        'TYPE_MISMATCH',
        `Inicio del bucle debe ser compatible con tipo '${variable.dataType}'`,
        node.line,
        node.column
      );
    }

    this.scope++;
    for (const stmt of node.body) {
      this.analyzeNode(stmt);
    }
    this.scope--;

    return 'void';
  }

  private analyzeReadStatement(node: any): string {
    const variable = this.getVariable(node.variable);

    if (!variable) {
      this.addError(
        'UNDECLARED_VARIABLE',
        `Variable '${node.variable}' no ha sido declarada`,
        node.line,
        node.column
      );
      return 'unknown';
    }

    if (variable) {
      variable.initialized = true;
    }

    return 'void';
  }

  private analyzeExpression(node: ASTNode): string {
    return this.analyzeNode(node);
  }

  private analyzeBinaryExpr(node: BinaryExpr): string {
    const leftType = this.analyzeExpression(node.left);
    const rightType = this.analyzeExpression(node.right);

    const operator = node.operator;

    // Arithmetic operators
    if (['+', '-', '*', '/', '%'].includes(operator)) {
      if ((leftType === 'texto' || rightType === 'texto') && operator !== '+') {
        this.addError(
          'INVALID_OPERATION',
          `Operador '${operator}' no es válido para tipo 'texto'`,
          node.line,
          node.column
        );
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
        this.addWarning(
          'TYPE_MISMATCH',
          `Comparación entre tipos incompatibles: '${leftType}' y '${rightType}'`,
          node.line,
          node.column
        );
      }
      return 'booleano';
    }

    // Logical operators
    if (['Y', 'O'].includes(operator)) {
      if ((leftType !== 'booleano' && leftType !== 'unknown') || (rightType !== 'booleano' && rightType !== 'unknown')) {
        this.addError(
          'INVALID_OPERATION',
          `Operador '${operator}' requiere operandos de tipo 'booleano'`,
          node.line,
          node.column
        );
        return 'unknown';
      }
      return 'booleano';
    }

    return 'unknown';
  }

  private analyzeIdentifier(node: Identifier): string {
    const variable = this.getVariable(node.name);

    if (!variable) {
      this.addError(
        'UNDECLARED_VARIABLE',
        `Variable '${node.name}' no ha sido declarada`,
        node.line,
        node.column
      );
      return 'unknown';
    }

    if (!variable.initialized) {
      this.addWarning(
        'UNINITIALIZED_VARIABLE',
        `Variable '${node.name}' es usada sin ser inicializada`,
        node.line,
        node.column
      );
    }

    return variable.dataType;
  }

  private analyzeLiteral(node: Literal): string {
    return node.dataType;
  }

  private addVariable(
    name: string,
    dataType: string,
    initialized: boolean,
    scope: number,
    line: number,
    column: number
  ): void {
    if (!this.variables.has(name)) {
      this.variables.set(name, []);
    }

    this.variables.get(name)!.push({
      name,
      dataType,
      initialized,
      scope,
      line,
      column,
    });
  }

  private getVariable(name: string): Variable | null {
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

  private isDeclaredInScope(name: string, scope: number): boolean {
    const vars = this.variables.get(name);
    if (!vars) return false;

    return vars.some((v) => v.scope === scope);
  }

  private areTypesCompatible(type1: string, type2: string): boolean {
    if (type1 === type2) return true;
    if (type1 === 'unknown' || type2 === 'unknown') return true;

    // Numeric types are compatible
    if ((type1 === 'entero' || type1 === 'real') && (type2 === 'entero' || type2 === 'real')) {
      return true;
    }

    return false;
  }

  private areComparableTypes(type1: string, type2: string): boolean {
    if (type1 === 'unknown' || type2 === 'unknown') return true;
    if (type1 === type2) return true;

    // Numeric types can be compared
    if ((type1 === 'entero' || type1 === 'real') && (type2 === 'entero' || type2 === 'real')) {
      return true;
    }

    return false;
  }

  private addError(type: string, message: string, line: number, column: number): void {
    this.errors.push({ type, message, line, column });
  }

  private addWarning(type: string, message: string, line: number, column: number): void {
    this.warnings.push({ type, message, line, column });
  }
}