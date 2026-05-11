'use client';

import { useState, useRef } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle2, XCircle, ChevronDown, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';

type ImportStatus = 'idle' | 'parsing' | 'dry_run_preview' | 'importing' | 'done';

interface DryRunResult {
  totalRows: number;
  validCount: number;
  invalidCount: number;
  errors: { rowNumber: number; errors: string[]; rawData: Record<string, string> }[];
}

const CSV_EXAMPLE = `category,name,sku,price,status,attr:ram,attr:storage,var:color
mobiles,iPhone 16 Pro,IPH-16-PRO,129999,active,8,256,Black
mobiles,Samsung S25,SAM-S25,89999,active,12,512,Silver
fashion,Nike Air Max,NKE-AM270,12999,active,,,White`;

export default function ImportsPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [dryRunResult, setDryRunResult] = useState<DryRunResult | null>(null);
  const [importJobId, setImportJobId] = useState<number | null>(null);

  async function handleDryRun() {
    if (!file) return;
    setStatus('parsing');
    const form = new FormData();
    form.append('file', file);
    form.append('dryRun', 'true');
    // Placeholder tenant 1 for demo
    const res = await fetch('/api/1/imports', { method: 'POST', body: form });
    const data = await res.json();
    setDryRunResult(data);
    setStatus('dry_run_preview');
  }

  async function handleCommit() {
    if (!file) return;
    setStatus('importing');
    const form = new FormData();
    form.append('file', file);
    form.append('dryRun', 'false');
    const res = await fetch('/api/1/imports', { method: 'POST', body: form });
    const data = await res.json();
    setImportJobId(data.importJobId);
    setStatus('done');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">CSV Import</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Enterprise-grade import pipeline with dry-run preview, row-level validation, and background processing.
        </p>
      </div>

      <Tabs defaultValue="import">
        <TabsList>
          <TabsTrigger value="import">Import CSV</TabsTrigger>
          <TabsTrigger value="history">Import History</TabsTrigger>
          <TabsTrigger value="format">Format Guide</TabsTrigger>
        </TabsList>

        <TabsContent value="import" className="space-y-4 mt-4">
          {/* Upload Zone */}
          <Card
            className="border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors cursor-pointer"
            onClick={() => fileRef.current?.click()}
          >
            <CardContent className="flex flex-col items-center justify-center py-12 gap-3">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Upload className="h-6 w-6 text-primary" />
              </div>
              <div className="text-center">
                <p className="font-medium text-foreground">Drop your CSV file here</p>
                <p className="text-sm text-muted-foreground mt-1">or click to browse · .csv files only</p>
              </div>
              {file && (
                <div className="flex items-center gap-2 mt-2 rounded-lg bg-muted px-4 py-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">{file.name}</span>
                  <Badge variant="secondary">{(file.size / 1024).toFixed(1)} KB</Badge>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </CardContent>
          </Card>

          {/* Actions */}
          {file && status === 'idle' && (
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleDryRun} className="gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Dry Run Preview
              </Button>
            </div>
          )}

          {status === 'parsing' && (
            <Card>
              <CardContent className="py-6">
                <p className="text-sm text-muted-foreground mb-2">Validating rows…</p>
                <Progress value={60} className="h-2" />
              </CardContent>
            </Card>
          )}

          {/* Dry Run Results */}
          {status === 'dry_run_preview' && dryRunResult && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">Total Rows</p>
                    <p className="text-3xl font-bold mt-1">{dryRunResult.totalRows}</p>
                  </CardContent>
                </Card>
                <Card className="border-emerald-200">
                  <CardContent className="pt-6">
                    <p className="text-sm text-emerald-600">Valid Rows</p>
                    <p className="text-3xl font-bold mt-1 text-emerald-700">{dryRunResult.validCount}</p>
                  </CardContent>
                </Card>
                <Card className={dryRunResult.invalidCount > 0 ? 'border-red-200' : ''}>
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">Invalid Rows</p>
                    <p className={`text-3xl font-bold mt-1 ${dryRunResult.invalidCount > 0 ? 'text-red-600' : ''}`}>
                      {dryRunResult.invalidCount}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {dryRunResult.errors.length > 0 && (
                <Card className="border-red-100">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold text-red-700 flex items-center gap-2">
                      <XCircle className="h-4 w-4" />
                      Validation Errors ({dryRunResult.errors.length} rows)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-20">Row</TableHead>
                          <TableHead>Errors</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {dryRunResult.errors.map((e) => (
                          <TableRow key={e.rowNumber}>
                            <TableCell className="font-mono text-sm">#{e.rowNumber}</TableCell>
                            <TableCell>
                              <ul className="space-y-0.5">
                                {e.errors.map((msg, i) => (
                                  <li key={i} className="text-sm text-red-600">• {msg}</li>
                                ))}
                              </ul>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}

              <div className="flex gap-3">
                <Button onClick={handleCommit} className="gap-2" disabled={dryRunResult.validCount === 0}>
                  <Upload className="h-4 w-4" />
                  Commit Import ({dryRunResult.validCount} valid rows)
                </Button>
                <Button variant="outline" onClick={() => { setStatus('idle'); setDryRunResult(null); }}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {status === 'done' && importJobId && (
            <Alert>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <AlertTitle className="text-emerald-700">Import Queued</AlertTitle>
              <AlertDescription>
                Import Job <strong>#{importJobId}</strong> is processing in the background via BullMQ.
                Check Import History for progress.
              </AlertDescription>
            </Alert>
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground text-center py-8">
                No import jobs yet. Upload a CSV to get started.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="format" className="mt-4 space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>CSV Column Format</AlertTitle>
            <AlertDescription>
              Core fields are plain columns. Product attributes use <code className="font-mono bg-muted px-1 rounded">attr:</code> prefix.
              Variant attributes use <code className="font-mono bg-muted px-1 rounded">var:</code> prefix.
            </AlertDescription>
          </Alert>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Example CSV</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted rounded-lg p-4 text-xs font-mono overflow-x-auto whitespace-pre">
                {CSV_EXAMPLE}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
