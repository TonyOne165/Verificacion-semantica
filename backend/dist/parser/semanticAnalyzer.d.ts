import { Program } from './parser';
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
export declare class SemanticAnalyzer {
    private errors;
    private warnings;
    private variables;
    private scope;
    private validTypes;
    analyze(ast: Program): {
        errors: AnalysisError[];
        warnings: AnalysisWarning[];
    };
    private analyzeNode;
    private analyzeProgram;
    private analyzeDeclaration;
    private analyzeAssignment;
    private analyzeIfStatement;
    private analyzeWhileLoop;
    private analyzeForLoop;
    private analyzeReadStatement;
    private analyzeExpression;
    private analyzeBinaryExpr;
    private analyzeIdentifier;
    private analyzeLiteral;
    private addVariable;
    private getVariable;
    private isDeclaredInScope;
    private areTypesCompatible;
    private areComparableTypes;
    private addError;
    private addWarning;
}
//# sourceMappingURL=semanticAnalyzer.d.ts.map