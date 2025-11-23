# Verificador Semántico de Pseudocódigo

Sistema completo de verificación semántica para pseudocódigo con análisis léxico, sintáctico y semántico, interfaz web moderna y persistencia de datos.

## 📋 Requerimientos

- Node.js 18+ 
- npm 9+
- Python 3.8+ (para node-gyp si es necesario)

## 🚀 Instalación y Ejecución

### Backend

```bash
cd backend
npm install
npm run dev
```

El servidor se ejecutará en `http://localhost:5000`

### Frontend

```bash
cd frontend
npm install
npm start
```

La aplicación se abrirá en `http://localhost:3000`

## 📁 Estructura del Proyecto

```
pseudocode-verifier/
├── backend/
│   ├── src/
│   │   ├── server.ts              # Punto de entrada del servidor
│   │   ├── parser/
│   │   │   ├── lexer.ts           # Analizador léxico
│   │   │   ├── parser.ts          # Analizador sintáctico
│   │   │   └── semanticAnalyzer.ts # Analizador semántico
│   │   ├── routes/
│   │   │   └── analysis.ts        # Rutas de API
│   │   ├── database/
│   │   │   └── db.ts              # Funciones de base de datos
│   │   └── types/
│   ├── dist/                      # Código compilado
│   ├── package.json
│   ├── tsconfig.json
│   └── railway.json               # Configuración Railway
├── frontend/
│   ├── src/
│   │   ├── App.tsx                # Componente principal
│   │   ├── components/
│   │   │   ├── Editor.tsx         # Editor de código
│   │   │   ├── ErrorReport.tsx    # Reporte de errores
│   │   │   └── History.tsx        # Historial
│   │   ├── services/
│   │   │   └── api.ts             # Cliente HTTP
│   │   ├── styles/
│   │   ├── App.css
│   │   ├── index.tsx
│   │   └── index.css
│   ├── public/
│   ├── package.json
│   ├── tsconfig.json
│   └── vercel.json                # Configuración Vercel
└── README.md
```

## 🔧 Comandos Disponibles

### Backend

- `npm run dev` - Ejecutar en modo desarrollo con hot reload
- `npm run build` - Compilar TypeScript
- `npm start` - Ejecutar aplicación compilada
- `npm test` - Ejecutar pruebas

### Frontend

- `npm start` - Ejecutar en modo desarrollo
- `npm run build` - Compilar para producción
- `npm test` - Ejecutar pruebas

## 📚 API REST

### POST /api/analysis/verify

Verifica código pseudocódigo y retorna errores/advertencias.

**Request:**
```json
{
  "code": "INICIO\n  DECLARAR entero: x\n  x = 10\nFIN"
}
```

**Response:**
```json
{
  "success": true,
  "errors": [],
  "warnings": [],
  "analysisTime": 45,
  "summary": {
    "errorCount": 0,
    "warningCount": 0,
    "hasErrors": false
  }
}
```

### GET /api/analysis/history

Obtiene el historial de análisis.

**Query Parameters:**
- `limit`: número máximo de registros (default: 50)
- `offset`: número de registros a saltar (default: 0)

**Response:**
```json
{
  "success": true,
  "history": [...],
  "count": 10
}
```

### GET /api/analysis/history/:id

Obtiene un análisis específico por ID.

### DELETE /api/analysis/history/:id

Elimina un análisis específico.

### DELETE /api/analysis/history

Limpia todo el historial de análisis.

## 📝 Sintaxis Pseudocódigo

### Estructura Básica

```pseudocode
INICIO
  // Código aquí
FIN
```

### Declaración de Variables

```pseudocode
DECLARAR entero: x, y
DECLARAR real: precio
DECLARAR texto: nombre
DECLARAR booleano: activo
```

### Asignación

```pseudocode
x = 10
precio = 19.99
nombre = "Juan"
activo = VERDADERO
```

### Condicionales

```pseudocode
SI x > 5 ENTONCES
  IMPRIMIR "Mayor a 5"
FIN_SI

SI x > 5 ENTONCES
  IMPRIMIR "Mayor a 5"
SINO
  IMPRIMIR "Menor o igual a 5"
FIN_SI
```

### Bucles

```pseudocode
MIENTRAS x < 10 HACER
  x = x + 1
FIN_MIENTRAS

PARA i = 1 HASTA 10 HACER
  IMPRIMIR i
FIN_PARA
```

### Entrada/Salida

```pseudocode
IMPRIMIR "Hola mundo"
LEER nombre
```

## 🐛 Tipos de Errores Detectados

- **UNDECLARED_VARIABLE**: Variable usada sin ser declarada
- **TYPE_MISMATCH**: Tipos incompatibles en asignación
- **REDECLARATION**: Variable declarada múltiples veces
- **INVALID_OPERATION**: Operador inválido para tipos
- **SYNTAX_ERROR**: Error de sintaxis
- **UNINITIALIZED_VARIABLE**: Variable usada sin inicializar

## ⚠️ Advertencias

- Variables usadas sin inicializar
- Comparaciones entre tipos incompatibles

## 🗄️ Base de Datos

La aplicación usa SQLite para almacenar el historial de análisis. Los registros se guardan automáticamente en `database.sqlite`.

### Esquema

```sql
CREATE TABLE analysis_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp TEXT NOT NULL,
  code TEXT NOT NULL,
  error_count INTEGER NOT NULL,
  warning_count INTEGER NOT NULL,
  errors TEXT NOT NULL,
  warnings TEXT NOT NULL,
  analysis_time INTEGER NOT NULL
);
```

## 🚢 Despliegue

### Frontend (Vercel)

1. Conectar repositorio GitHub a Vercel
2. Configurar root directory: `frontend`
3. Variables de entorno:
   - `REACT_APP_API_URL`: URL del backend

### Backend (Railway)

1. Conectar repositorio GitHub a Railway
2. Configurar root directory: `backend`
3. Variables de entorno:
   - `PORT`: 5000
   - `NODE_ENV`: production
   - `DATABASE_PATH`: ./database.sqlite

## 📊 Rendimiento

| Tamaño Código | Tiempo Análisis | Memoria |
|---------------|-----------------|---------|
| < 100 líneas  | < 50ms          | < 10MB  |
| 100-500 líneas| < 200ms         | < 20MB  |
| 500+ líneas   | < 500ms         | < 50MB  |

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la licencia MIT. Ver `LICENSE` para más detalles.

## 📧 Contacto

Para preguntas o sugerencias, por favor abre un issue en el repositorio.

---

**Última actualización:** Noviembre 2025
**Versión:** 1.0.0
