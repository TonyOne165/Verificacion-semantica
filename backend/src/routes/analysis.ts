import { Router, Request, Response } from 'express';
import { Lexer } from '../parser/lexer';
import { Parser } from '../parser/parser';
import { SemanticAnalyzer } from '../parser/semanticAnalyzer';
import { saveAnalysis, getHistory, getAnalysisById, deleteAnalysis, clearHistory } from '../database/db';

const router = Router();

router.post('/verify', async (req: Request, res: Response) => {
  try {
    const { code } = req.body;
    
    if (!code || typeof code !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Código inválido'
      });
    }
    
    const startTime = Date.now();
    const errors: any[] = [];
    const warnings: any[] = [];
    
    try {
      // Análisis léxico
      const lexer = new Lexer(code);
      const tokens = lexer.tokenize();
      
      // Análisis sintáctico
      const parser = new Parser(code);
      const ast = parser.parse();
      
      // Análisis semántico
      const analyzer = new SemanticAnalyzer();
      const result = analyzer.analyze(ast);
      
      errors.push(...result.errors);
      warnings.push(...result.warnings);
      
    } catch (error: any) {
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
      await saveAnalysis({
        timestamp: new Date().toISOString(),
        code,
        error_count: errors.length,
        warning_count: warnings.length,
        errors: JSON.stringify(errors),
        warnings: JSON.stringify(warnings),
        analysis_time: analysisTime
      });
    } catch (dbError) {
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
    
  } catch (error: any) {
    console.error('Error en análisis:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: error.message
    });
  }
});

router.get('/history', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;
    
    const history = await getHistory(limit, offset);
    
    // Parsear JSON strings
    const parsedHistory = history.map((record: any) => ({
      ...record,
      errors: JSON.parse(record.errors),
      warnings: JSON.parse(record.warnings)
    }));
    
    res.json({
      success: true,
      history: parsedHistory,
      count: history.length
    });
    
  } catch (error: any) {
    console.error('Error obteniendo historial:', error);
    res.status(500).json({
      success: false,
      error: 'Error obteniendo historial',
      message: error.message
    });
  }
});

router.get('/history/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'ID inválido'
      });
    }
    
    const record = await getAnalysisById(id);
    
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
    
  } catch (error: any) {
    console.error('Error obteniendo registro:', error);
    res.status(500).json({
      success: false,
      error: 'Error obteniendo registro',
      message: error.message
    });
  }
});

router.delete('/history/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'ID inválido'
      });
    }
    
    const deleted = await deleteAnalysis(id);
    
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
    
  } catch (error: any) {
    console.error('Error eliminando registro:', error);
    res.status(500).json({
      success: false,
      error: 'Error eliminando registro',
      message: error.message
    });
  }
});

router.delete('/history', async (req: Request, res: Response) => {
  try {
    const count = await clearHistory();
    
    res.json({
      success: true,
      message: `${count} registros eliminados`
    });
    
  } catch (error: any) {
    console.error('Error limpiando historial:', error);
    res.status(500).json({
      success: false,
      error: 'Error limpiando historial',
      message: error.message
    });
  }
});

export default router;