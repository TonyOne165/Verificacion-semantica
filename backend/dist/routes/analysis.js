"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const lexer_1 = require("../parser/lexer");
const parser_1 = require("../parser/parser");
const semanticAnalyzer_1 = require("../parser/semanticAnalyzer");
const db_1 = require("../database/db");
const router = (0, express_1.Router)();
router.post('/verify', async (req, res) => {
    try {
        const { code } = req.body;
        if (!code || typeof code !== 'string') {
            return res.status(400).json({
                success: false,
                error: 'Código inválido'
            });
        }
        const startTime = Date.now();
        const errors = [];
        const warnings = [];
        try {
            // Análisis léxico
            const lexer = new lexer_1.Lexer(code);
            const tokens = lexer.tokenize();
            // Análisis sintáctico
            const parser = new parser_1.Parser(code);
            const ast = parser.parse();
            // Análisis semántico
            const analyzer = new semanticAnalyzer_1.SemanticAnalyzer();
            const result = analyzer.analyze(ast);
            errors.push(...result.errors);
            warnings.push(...result.warnings);
        }
        catch (error) {
            // Errores de sintaxis
            errors.push({
                type: 'SYNTAX_ERROR',
                line: 0,
                column: 0,
                message: error.message
            });
        }
        const analysisTime = Date.now() - startTime;
        // Guardar en base de datos
        try {
            await (0, db_1.saveAnalysis)({
                timestamp: new Date().toISOString(),
                code,
                error_count: errors.length,
                warning_count: warnings.length,
                errors: JSON.stringify(errors),
                warnings: JSON.stringify(warnings),
                analysis_time: analysisTime
            });
        }
        catch (dbError) {
            console.error('Error guardando en base de datos:', dbError);
        }
        res.json({
            success: true,
            errors,
            warnings,
            analysisTime,
            summary: {
                errorCount: errors.length,
                warningCount: warnings.length,
                hasErrors: errors.length > 0
            }
        });
    }
    catch (error) {
        console.error('Error en análisis:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});
router.get('/history', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        const history = await (0, db_1.getHistory)(limit, offset);
        // Parsear JSON strings
        const parsedHistory = history.map((record) => ({
            ...record,
            errors: JSON.parse(record.errors),
            warnings: JSON.parse(record.warnings)
        }));
        res.json({
            success: true,
            history: parsedHistory,
            count: history.length
        });
    }
    catch (error) {
        console.error('Error obteniendo historial:', error);
        res.status(500).json({
            success: false,
            error: 'Error obteniendo historial',
            message: error.message
        });
    }
});
router.get('/history/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: 'ID inválido'
            });
        }
        const record = await (0, db_1.getAnalysisById)(id);
        if (!record) {
            return res.status(404).json({
                success: false,
                error: 'Registro no encontrado'
            });
        }
        const parsedRecord = {
            ...record,
            errors: JSON.parse(record.errors),
            warnings: JSON.parse(record.warnings)
        };
        res.json({
            success: true,
            analysis: parsedRecord
        });
    }
    catch (error) {
        console.error('Error obteniendo registro:', error);
        res.status(500).json({
            success: false,
            error: 'Error obteniendo registro',
            message: error.message
        });
    }
});
router.delete('/history/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: 'ID inválido'
            });
        }
        const deleted = await (0, db_1.deleteAnalysis)(id);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                error: 'Registro no encontrado'
            });
        }
        res.json({
            success: true,
            message: 'Registro eliminado'
        });
    }
    catch (error) {
        console.error('Error eliminando registro:', error);
        res.status(500).json({
            success: false,
            error: 'Error eliminando registro',
            message: error.message
        });
    }
});
router.delete('/history', async (req, res) => {
    try {
        const count = await (0, db_1.clearHistory)();
        res.json({
            success: true,
            message: `${count} registros eliminados`
        });
    }
    catch (error) {
        console.error('Error limpiando historial:', error);
        res.status(500).json({
            success: false,
            error: 'Error limpiando historial',
            message: error.message
        });
    }
});
exports.default = router;
//# sourceMappingURL=analysis.js.map