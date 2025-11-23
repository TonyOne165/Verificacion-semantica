import React, { useRef } from 'react';
import MonacoEditor from '@monaco-editor/react';
import { editor } from 'monaco-editor';

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
  errors: Array<{ line: number; message: string }>;
}

const Editor: React.FC<EditorProps> = ({ value, onChange, errors }) => {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const handleEditorDidMount = (editorInstance: editor.IStandaloneCodeEditor, monaco: any) => {
    editorRef.current = editorInstance;

    // Definir lenguaje personalizado para pseudocódigo
    monaco.languages.register({ id: 'pseudocode' });

    monaco.languages.setMonarchTokensProvider('pseudocode', {
      keywords: [
        'INICIO', 'FIN', 'DECLARAR', 'SI', 'ENTONCES', 'SINO', 'FIN_SI',
        'MIENTRAS', 'FIN_MIENTRAS', 'PARA', 'FIN_PARA', 'HACER', 'HASTA',
        'IMPRIMIR', 'LEER', 'Y', 'O', 'NO',
        'VERDADERO', 'FALSO'
      ],
      typeKeywords: ['entero', 'real', 'texto', 'booleano'],
      operators: [
        '=', '>', '<', '!', '==', '<=', '>=', '!=',
        '+', '-', '*', '/', '(', ')', ',', ':'
      ],

      tokenizer: {
        root: [
          [/[A-Z_]+/, {
            cases: {
              '@keywords': 'keyword',
              '@default': 'identifier'
            }
          }],
          [/[a-z_][a-zA-Z0-9_]*/, {
            cases: {
              '@typeKeywords': 'type',
              '@default': 'identifier'
            }
          }],
          [/[0-9]+(\.[0-9]+)?/, 'number'],
          [/"([^"\\]|\\.)*"/, 'string'],
          [/'([^'\\]|\\.)*'/, 'string'],
          [/\/\/.*$/, 'comment'],
          [/[+\-*\/=<>!]+/, 'operator'],
          [/[(),:]/, 'delimiter'],
        ]
      }
    });

    // Tema personalizado
    monaco.editor.defineTheme('pseudocode-theme', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: '5C7CFA', fontStyle: 'bold' },
        { token: 'type', foreground: '748FFC', fontStyle: 'italic' },
        { token: 'identifier', foreground: '37474F' },
        { token: 'number', foreground: '4CAF50' },
        { token: 'string', foreground: 'F57C00' },
        { token: 'comment', foreground: '90A4AE', fontStyle: 'italic' },
        { token: 'operator', foreground: '546E7A' },
      ],
      colors: {
        'editor.background': '#FFFFFF',
        'editor.foreground': '#37474F',
        'editor.lineHighlightBackground': '#E8EEF2',
        'editorLineNumber.foreground': '#B0BEC5',
        'editorLineNumber.activeForeground': '#546E7A',
        'editor.selectionBackground': '#C5CAE9',
      }
    });

    monaco.editor.setTheme('pseudocode-theme');

    // Agregar marcadores de error
    updateErrorMarkers(monaco, editorInstance.getModel(), errors);
  };

  const updateErrorMarkers = (monaco: any, model: any, errors: Array<{ line: number; message: string }>) => {
    if (!model) return;

    const markers = errors.map(error => ({
      startLineNumber: error.line,
      startColumn: 1,
      endLineNumber: error.line,
      endColumn: model.getLineMaxColumn(error.line),
      message: error.message,
      severity: monaco.MarkerSeverity.Error
    }));

    monaco.editor.setModelMarkers(model, 'pseudocode', markers);
  };

  React.useEffect(() => {
    if (editorRef.current) {
      const monaco = (window as any).monaco;
      const model = editorRef.current.getModel();
      if (monaco && model) {
        updateErrorMarkers(monaco, model, errors);
      }
    }
  }, [errors]);

  return (
    <div style={{ height: '100%', border: '1px solid #B0BEC5', borderRadius: '4px', overflow: 'hidden' }}>
      <MonacoEditor
        height="100%"
        language="pseudocode"
        value={value}
        onChange={(val) => onChange(val || '')}
        onMount={handleEditorDidMount}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 4,
          wordWrap: 'on',
          renderLineHighlight: 'all',
          scrollbar: {
            verticalScrollbarSize: 10,
            horizontalScrollbarSize: 10
          }
        }}
      />
    </div>
  );
};

export default Editor;