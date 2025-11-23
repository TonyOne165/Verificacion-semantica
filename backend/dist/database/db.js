"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeDatabase = initializeDatabase;
exports.saveAnalysis = saveAnalysis;
exports.getHistory = getHistory;
exports.getHistoryCount = getHistoryCount;
exports.getAnalysisById = getAnalysisById;
exports.deleteAnalysis = deleteAnalysis;
exports.clearHistory = clearHistory;
exports.closeDatabase = closeDatabase;
const sqlite3_1 = __importDefault(require("sqlite3"));
const path_1 = __importDefault(require("path"));
const dbPath = process.env.DATABASE_PATH || path_1.default.join(process.cwd(), 'database.sqlite');
let db;
function initializeDatabase() {
    db = new sqlite3_1.default.Database(dbPath, (err) => {
        if (err) {
            console.error('Error abriendo base de datos:', err);
        }
        else {
            console.log('Base de datos conectada');
        }
    });
    db.serialize(() => {
        db.run(`
      CREATE TABLE IF NOT EXISTS analysis_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        code TEXT NOT NULL,
        error_count INTEGER NOT NULL,
        warning_count INTEGER NOT NULL,
        errors TEXT NOT NULL,
        warnings TEXT NOT NULL,
        analysis_time INTEGER NOT NULL
      )
    `);
        db.run(`
      CREATE INDEX IF NOT EXISTS idx_timestamp ON analysis_history(timestamp DESC)
    `);
    });
}
function saveAnalysis(record) {
    return new Promise((resolve, reject) => {
        db.run(`INSERT INTO analysis_history (timestamp, code, error_count, warning_count, errors, warnings, analysis_time)
       VALUES (?, ?, ?, ?, ?, ?, ?)`, [
            record.timestamp,
            record.code,
            record.error_count,
            record.warning_count,
            record.errors,
            record.warnings,
            record.analysis_time,
        ], function (err) {
            if (err)
                reject(err);
            else
                resolve(this.lastID);
        });
    });
}
function getHistory(limit = 50, offset = 0) {
    return new Promise((resolve, reject) => {
        db.all(`SELECT * FROM analysis_history ORDER BY timestamp DESC LIMIT ? OFFSET ?`, [limit, offset], (err, rows) => {
            if (err)
                reject(err);
            else
                resolve(rows || []);
        });
    });
}
function getHistoryCount() {
    return new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM analysis_history', (err, row) => {
            if (err)
                reject(err);
            else
                resolve(row.count);
        });
    });
}
function getAnalysisById(id) {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM analysis_history WHERE id = ?', [id], (err, row) => {
            if (err)
                reject(err);
            else
                resolve(row || null);
        });
    });
}
function deleteAnalysis(id) {
    return new Promise((resolve, reject) => {
        db.run('DELETE FROM analysis_history WHERE id = ?', [id], function (err) {
            if (err)
                reject(err);
            else
                resolve(this.changes > 0);
        });
    });
}
function clearHistory() {
    return new Promise((resolve, reject) => {
        db.run('DELETE FROM analysis_history', function (err) {
            if (err)
                reject(err);
            else
                resolve(this.changes);
        });
    });
}
function closeDatabase() {
    return new Promise((resolve, reject) => {
        if (db) {
            db.close((err) => {
                if (err)
                    reject(err);
                else
                    resolve();
            });
        }
        else {
            resolve();
        }
    });
}
//# sourceMappingURL=db.js.map