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
export declare function initializeDatabase(): void;
export declare function saveAnalysis(record: AnalysisRecord): Promise<number>;
export declare function getHistory(limit?: number, offset?: number): Promise<AnalysisRecord[]>;
export declare function getHistoryCount(): Promise<number>;
export declare function getAnalysisById(id: number): Promise<AnalysisRecord | null>;
export declare function deleteAnalysis(id: number): Promise<boolean>;
export declare function clearHistory(): Promise<number>;
export declare function closeDatabase(): Promise<void>;
export {};
//# sourceMappingURL=db.d.ts.map