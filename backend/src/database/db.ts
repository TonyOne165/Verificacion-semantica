import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'database.sqlite');

interface AnalysisRecord {
  id?: number;
  timestamp: string;
  code: string;
  error_count: number;
  warning_count: number;
  errors: string;
  warnings: string;
  analysis_time: number;
}

let db: sqlite3.Database;

export function initializeDatabase(): void {
  db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Error abriendo base de datos:', err);
    } else {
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

export function saveAnalysis(record: AnalysisRecord): Promise<number> {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO analysis_history (timestamp, code, error_count, warning_count, errors, warnings, analysis_time)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        record.timestamp,
        record.code,
        record.error_count,
        record.warning_count,
        record.errors,
        record.warnings,
        record.analysis_time,
      ],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

export function getHistory(limit: number = 50, offset: number = 0): Promise<AnalysisRecord[]> {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM analysis_history ORDER BY timestamp DESC LIMIT ? OFFSET ?`,
      [limit, offset],
      (err: any, rows: any) => {
        if (err) reject(err);
        else resolve((rows as AnalysisRecord[]) || []);
      }
    );
  });
}

export function getHistoryCount(): Promise<number> {
  return new Promise((resolve, reject) => {
    db.get('SELECT COUNT(*) as count FROM analysis_history', (err, row) => {
      if (err) reject(err);
      else resolve((row as { count: number }).count);
    });
  });
}

export function getAnalysisById(id: number): Promise<AnalysisRecord | null> {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM analysis_history WHERE id = ?', [id], (err, row) => {
      if (err) reject(err);
      else resolve((row as AnalysisRecord) || null);
    });
  });
}

export function deleteAnalysis(id: number): Promise<boolean> {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM analysis_history WHERE id = ?', [id], function (err) {
      if (err) reject(err);
      else resolve(this.changes > 0);
    });
  });
}

export function clearHistory(): Promise<number> {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM analysis_history', function (err) {
      if (err) reject(err);
      else resolve(this.changes);
    });
  });
}

export function closeDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (db) {
      db.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    } else {
      resolve();
    }
  });
}
