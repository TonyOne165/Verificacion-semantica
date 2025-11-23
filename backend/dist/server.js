"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const compression_1 = __importDefault(require("compression"));
const helmet_1 = __importDefault(require("helmet"));
const analysis_1 = __importDefault(require("./routes/analysis"));
const db_1 = require("./database/db");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use((0, compression_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ limit: '10mb', extended: true }));
// Initialize database
(0, db_1.initializeDatabase)();
// Routes
app.use('/api/analysis', analysis_1.default);
// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});
// Error handler
app.use((err, req, res) => {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
});
// Start server
const server = app.listen(PORT, () => {
    console.log(`✓ Servidor ejecutándose en puerto ${PORT}`);
});
// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM recibido, cerrando servidor...');
    server.close(() => {
        console.log('Servidor cerrado');
        (0, db_1.closeDatabase)();
        process.exit(0);
    });
});
process.on('SIGINT', () => {
    console.log('SIGINT recibido, cerrando servidor...');
    server.close(() => {
        console.log('Servidor cerrado');
        (0, db_1.closeDatabase)();
        process.exit(0);
    });
});
exports.default = app;
//# sourceMappingURL=server.js.map