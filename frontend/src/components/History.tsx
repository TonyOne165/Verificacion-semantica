import React, { useState, useEffect } from 'react';
import { getHistory, deleteAnalysis, clearHistory, AnalysisRecord } from '../services/api';
import './History.css';

interface HistoryProps {
  onLoadCode: (code: string) => void;
  refreshTrigger?: number;
}

const History: React.FC<HistoryProps> = ({ onLoadCode, refreshTrigger }) => {
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getHistory(20);
      setHistory(response.history);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [refreshTrigger]);

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Eliminar este análisis?')) return;

    try {
      await deleteAnalysis(id);
      await loadHistory();
    } catch (err: any) {
      alert('Error eliminando: ' + err.message);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('¿Eliminar todo el historial? Esta acción no se puede deshacer.')) return;

    try {
      await clearHistory();
      await loadHistory();
    } catch (err: any) {
      alert('Error limpiando historial: ' + err.message);
    }
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (loading) {
    return (
      <div className="history-container">
        <div className="history-loading">
          <div className="spinner"></div>
          <p>Cargando historial...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="history-container">
        <div className="history-error">
          <p>Error: {error}</p>
          <button onClick={loadHistory} className="btn-retry">Reintentar</button>
        </div>
      </div>
    );
  }

  return (
    <div className="history-container">
      <div className="history-header">
        <h2>Historial de Análisis</h2>
        {history.length > 0 && (
          <button onClick={handleClearAll} className="btn-clear">
            Limpiar Todo
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="history-empty">
          <p>No hay análisis en el historial</p>
        </div>
      ) : (
        <div className="history-list">
          {history.map((record) => (
            <div key={record.id} className="history-item">
              <div className="history-item-header" onClick={() => toggleExpand(record.id)}>
                <div className="history-item-info">
                  <span className="history-date">{formatDate(record.timestamp)}</span>
                  <div className="history-stats">
                    <span className={`stat-badge ${record.errorCount > 0 ? 'errors' : 'success'}`}>
                      {record.errorCount} errores
                    </span>
                    <span className="stat-badge warnings">
                      {record.warningCount} advertencias
                    </span>
                    <span className="stat-badge time">
                      {record.analysisTime}ms
                    </span>
                  </div>
                </div>
                <div className="history-item-actions">
                  <button
                    className="btn-icon expand-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpand(record.id);
                    }}
                    title={expandedId === record.id ? 'Contraer' : 'Expandir'}
                  >
                    {expandedId === record.id ? '▲' : '▼'}
                  </button>
                </div>
              </div>

              {expandedId === record.id && (
                <div className="history-item-content">
                  <div className="code-preview">
                    <pre>{record.code}</pre>
                  </div>
                  <div className="history-item-buttons">
                    <button
                      onClick={() => onLoadCode(record.code)}
                      className="btn-load"
                    >
                      Cargar en Editor
                    </button>
                    <button
                      onClick={() => handleDelete(record.id)}
                      className="btn-delete"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;