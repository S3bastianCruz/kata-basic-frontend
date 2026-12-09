export interface TranspileResponse {
  ParseResult?: string;
  Report?: ReportResponse;
  message?: string;
  error?: string;
}

export interface ReportResponse {
    Conditionals?: string;
    Variables?: string;
    Comments?: string;
    Logs?: string;
    Errors?: any;
    Loops?: string;
    Assignments?: string;
    TotalBlocks?: number;
    BlockCounts?: any;
    AppliedRules?: any;
}