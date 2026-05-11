export interface ImportJobPayload {
  importJobId: number;
  tenantId: number;
  filePath: string; // Path or Buffer reference to the uploaded CSV
  dryRun: boolean;
}

export interface ImportJobStatus {
  id: number;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'partial_success';
  totalRows: number;
  successRows: number;
  failedRows: number;
  errorReportUrl: string | null;
}
