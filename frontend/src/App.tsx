import React, { useState } from 'react';
import Editor from './components/Editor';
import ErrorReport from './components/ErrorReport';
import History from './components/History';
import { verifyCode, SemanticError, SemanticWarning } from './services/api';
import './App.css';

const EXAMPLE_CODE = `INICIO
    DECLARAR entero: edad, contador
    DECLARAR texto: nombre
    DECLARAR booleano: esMayor
    
    nombre = "Juan"
    edad = 25
    contador = 0
    
    SI edad >= 18 ENTONCES
        esMayor = VERDADERO
        IMPRIMIR "Mayor de edad"
    SINO
        esMayor = FALSO
        IMPRIMIR "Menor de edad"
    FIN_SI
    
    MIENTRAS contador < 5 HACER
        IMPRIMIR contador
        contador = contador + 1
    FIN_MIENTRAS
    
    PARA i = 1 HASTA 10 HACER
        IMPRIMIR i * 2
    FIN_PARA
FIN`;

function App() {
  const [code, setCode] = useState<string>(EXAMPLE_CODE);
  const [errors, setErrors] = useState<SemanticError[]>([]);
  const [warnings, setWarnings] = useState<SemanticWarning[]>([]);
  const [analysisTime, setAnalysisTime] = useState<number | undefined>();
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleVerify = async () => {
    setLoading(true);
    try {
      const result = await verifyCode(code);
      setErrors(result.errors);
      setWarnings(result.warnings);
      setAnalysisTime(result.analysisTime);
      setRefreshTrigger(prev => prev + 1);
    } catch (error: any) {
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setCode('');
    setErrors([]);
    setWarnings([]);
    setAnalysisTime(undefined);
  };

  const handleLoadExample = () => {
    setCode(EXAMPLE_CODE);
  };

  const handleLoadFromHistory = (historyCode: string) => {
    setCode(historyCode);
    setShowHistory(false);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <h1>Verificador Semántico de Pseudocódigo</h1>
            <p className="subtitle">Análisis sintáctico y semántico en tiempo real</p>
          </div>
          <div className="header-right">
            <button
              className={`btn-toggle ${showHistory ? 'active' : ''}`}
              onClick={() => setShowHistory(!showHistory)}
            >
              {showHistory ? '📝 Editor' : '📋 Historial'}
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {!showHistory ? (
          <>
            <div className="editor-section">
              <div className="section-header">
                <h2>Editor de Pseudocódigo</h2>
                <div className="editor-actions">
                  <button
                    onClick={handleLoadExample}
                    className="btn-secondary"
                  >
                    Cargar Ejemplo
                  </button>
                  <button
                    onClick={handleClear}
                    className="btn-secondary"
                  >
                    Limpiar
                  </button>
                  <button
                    onClick={handleVerify}
                    disabled={loading || !code.trim()}
                    className="btn-primary"
                  >
                    {loading ? (
                      <>
                        <span className="spinner-small"></span>
                        Analizando...
                      </>
                    ) : (
                      '▶ Verificar'
                    )}
                  </button>
                </div>
              </div>
              <div className="editor-wrapper">
                <Editor
                  value={code}
                  onChange={setCode}
                  errors={errors.map(e => ({ line: e.line, message: e.message }))}
                />
              </div>
            </div>

            <div className="report-section">
              <ErrorReport
                errors={errors}
                warnings={warnings}
                analysisTime={analysisTime}
              />
            </div>
          </>
        ) : (
          <div className="history-section">
            <History
              onLoadCode={handleLoadFromHistory}
              refreshTrigger={refreshTrigger}
            />
          </div>
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <p>© 2025 Verificador Semántico de Pseudocódigo</p>
          <div className="footer-links">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a>
            <span>•</span>
            <a href="#docs">Documentación</a>
            <span>•</span>
            <a href="#about">Acerca de</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;