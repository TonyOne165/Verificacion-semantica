import React from 'react';
import { SemanticError, SemanticWarning } from '../services/api';
import './ErrorReport.css';

interface ErrorReportProps {
  errors: SemanticError[];
  warnings: SemanticWarning[];
  analysisTime?: number;
}

const ErrorReport: React.FC<ErrorReportProps> = ({ errors, warnings, analysisTime }) => {
  const getErrorTypeLabel = (type: string): string => {
    const labels: { [key: string]: string } = {
      'UNDECLARED_VARIABLE': 'Variable no declarada',
      'TYPE_MISMATCH': 'Tipos incompatibles',
      'REDECLARATION': 'Redeclaración',
      'INVALID_OPERATOR': 'Operador inválido',
      'SCOPE_ERROR': 'Error de alcance',
      'UNINITIALIZED_VARIABLE': 'Variable no inicializada',
      'SYNTAX_ERROR': 'Error de sintaxis'
    };
    return labels[type] || type;
  };

  const hasErrors = errors.length > 0;
  const hasWarnings = warnings.length > 0;

  return (
    <div className="error-report">
      <div className="report-header">
        <h2>Reporte de Análisis</h2>
        {analysisTime !== undefined && (
          <span className="analysis-time">
            Tiempo: {analysisTime}ms
          </span>
        )}
      </div>

      <div className="report-summary">
        <div className={`summary-item ${hasErrors ? 'has-errors' : 'success'}`}>
          <span className="summary-count">{errors.length}</span>
          <span className="summary-label">Errores</span>
        </div>
        <div className={`summary-item ${hasWarnings ? 'has-warnings' : ''}`}>
          <span className="summary-count">{warnings.length}</span>
          <span className="summary-label">Advertencias</span>
        </div>
      </div>

      {!hasErrors && !hasWarnings && (
        <div className="success-message">
          <div className="success-icon">✓</div>
          <p>¡Código correcto! No se encontraron errores ni advertencias.</p>
        </div>
      )}

      {hasErrors && (
        <div className="errors-section">
          <h3 className="section-title">Errores</h3>
          <div className="issues-list">
            {errors.map((error, index) => (
              <div key={index} className="issue-item error-item">
                <div className="issue-header">
                  <span className="issue-type">{getErrorTypeLabel(error.type)}</span>
                  <span className="issue-location">
                    Línea {error.line}, Columna {error.column}
                  </span>
                </div>
                <div className="issue-message">{error.message}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasWarnings && (
        <div className="warnings-section">
          <h3 className="section-title">Advertencias</h3>
          <div className="issues-list">
            {warnings.map((warning, index) => (
              <div key={index} className="issue-item warning-item">
                <div className="issue-header">
                  <span className="issue-type">Advertencia</span>
                  <span className="issue-location">
                    Línea {warning.line}, Columna {warning.column}
                  </span>
                </div>
                <div className="issue-message">{warning.message}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ErrorReport;