import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export interface SemanticError {
  type: string;
  line: number;
  column: number;
  message: string;
}

export interface SemanticWarning {
  line: number;
  column: number;
  message: string;
}

export interface AnalysisResult {
  success: boolean;
  errors: SemanticError[];
  warnings: SemanticWarning[];
  analysisTime: number;
  summary: {
    errorCount: number;
    warningCount: number;
    hasErrors: boolean;
  };
}

export interface AnalysisRecord {
  id: number;
  timestamp: string;
  code: string;
  errorCount: number;
  warningCount: number;
  errors: SemanticError[];
  warnings: SemanticWarning[];
  analysisTime: number;
}

export interface HistoryResponse {
  success: boolean;
  history: AnalysisRecord[];
  count: number;
}

export const verifyCode = async (code: string): Promise<AnalysisResult> => {
  try {
    const response = await api.post('/api/analysis/verify', { code });
    return response.data;
  } catch (error: any) {
    if (error.response) {
      throw new Error(error.response.data.error || 'Error en el análisis');
    }
    throw new Error('Error de conexión con el servidor');
  }
};

export const getHistory = async (limit: number = 50, offset: number = 0): Promise<HistoryResponse> => {
  try {
    const response = await api.get('/api/analysis/history', {
      params: { limit, offset }
    });
    return response.data;
  } catch (error: any) {
    if (error.response) {
      throw new Error(error.response.data.error || 'Error obteniendo historial');
    }
    throw new Error('Error de conexión con el servidor');
  }
};

export const getAnalysisById = async (id: number): Promise<AnalysisRecord> => {
  try {
    const response = await api.get(`/api/analysis/history/${id}`);
    return response.data.analysis;
  } catch (error: any) {
    if (error.response) {
      throw new Error(error.response.data.error || 'Error obteniendo análisis');
    }
    throw new Error('Error de conexión con el servidor');
  }
};

export const deleteAnalysis = async (id: number): Promise<void> => {
  try {
    await api.delete(`/api/analysis/history/${id}`);
  } catch (error: any) {
    if (error.response) {
      throw new Error(error.response.data.error || 'Error eliminando análisis');
    }
    throw new Error('Error de conexión con el servidor');
  }
};

export const clearHistory = async (): Promise<void> => {
  try {
    await api.delete('/api/analysis/history');
  } catch (error: any) {
    if (error.response) {
      throw new Error(error.response.data.error || 'Error limpiando historial');
    }
    throw new Error('Error de conexión con el servidor');
  }
};

export default api;