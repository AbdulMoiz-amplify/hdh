import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Upload, FileSpreadsheet, Download, AlertCircle, CheckCircle2, X, FileText } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  templateColumns: string[];
  templateData?: any[];
  onImport: (data: any[]) => Promise<{ success: boolean; message: string; errors?: any[] }>;
  validateRow?: (row: any, index: number) => { valid: boolean; errors?: string[] };
}

export function ImportDialog({
  open,
  onOpenChange,
  title,
  description,
  templateColumns,
  templateData = [],
  onImport,
  validateRow
}: ImportDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState<{ success: boolean; message: string; errors?: any[] } | null>(null);
  const [step, setStep] = useState<'upload' | 'preview' | 'result'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      parseFile(selectedFile);
    }
  };

  const parseFile = async (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const rows = text.split('\n').map(row => row.split(',').map(cell => cell.trim()));
      
      // Remove header row
      const headers = rows[0];
      const data = rows.slice(1).filter(row => row.some(cell => cell)).map(row => {
        const obj: any = {};
        headers.forEach((header, index) => {
          obj[header] = row[index] || '';
        });
        return obj;
      });

      setPreviewData(data);
      
      // Validate data
      if (validateRow) {
        const errors: any[] = [];
        data.forEach((row, index) => {
          const validation = validateRow(row, index);
          if (!validation.valid) {
            errors.push({ row: index + 2, errors: validation.errors });
          }
        });
        setValidationErrors(errors);
      }
      
      setStep('preview');
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (validationErrors.length > 0) {
      return;
    }

    setImporting(true);
    setImportProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setImportProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 10;
      });
    }, 200);

    const result = await onImport(previewData);
    
    clearInterval(progressInterval);
    setImportProgress(100);
    setImportResult(result);
    setImporting(false);
    setStep('result');
  };

  const handleDownloadTemplate = () => {
    const csvContent = [
      templateColumns.join(','),
      ...templateData.map(row => templateColumns.map(col => row[col] || '').join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, '_')}_template.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const resetDialog = () => {
    setFile(null);
    setPreviewData([]);
    setValidationErrors([]);
    setImportResult(null);
    setImportProgress(0);
    setStep('upload');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetDialog();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="size-5 text-primary" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {/* Upload Step */}
          {step === 'upload' && (
            <div className="space-y-6">
              {/* Download Template */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <FileSpreadsheet className="size-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="text-sm text-blue-900 mb-1">Download Template First</h4>
                      <p className="text-xs text-blue-700">Download the CSV template with correct column headers before importing.</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleDownloadTemplate} className="flex items-center gap-2">
                    <Download className="size-4" />
                    Download Template
                  </Button>
                </div>
              </div>

              {/* Template Columns Preview */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <h4 className="text-sm text-slate-900 mb-3">Required Columns</h4>
                <div className="flex flex-wrap gap-2">
                  {templateColumns.map((col, index) => (
                    <Badge key={index} variant="secondary" className="bg-white">
                      {col}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* File Upload Area */}
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-primary transition-colors">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="flex flex-col items-center gap-3">
                    <div className="size-16 bg-primary/10 rounded-full flex items-center justify-center">
                      <Upload className="size-8 text-primary" />
                    </div>
                    <div>
                      <p className="text-slate-900 mb-1">Click to upload or drag and drop</p>
                      <p className="text-xs text-slate-500">CSV or Excel files (MAX. 10MB)</p>
                    </div>
                    {file && (
                      <div className="flex items-center gap-2 mt-2 px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
                        <FileText className="size-4 text-green-600" />
                        <span className="text-sm text-green-900">{file.name}</span>
                      </div>
                    )}
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* Preview Step */}
          {step === 'preview' && (
            <div className="space-y-4 h-full flex flex-col">
              {/* Summary */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-xs text-slate-600">Total Rows</p>
                    <p className="text-2xl text-slate-900">{previewData.length}</p>
                  </div>
                  {validationErrors.length > 0 && (
                    <>
                      <div className="h-8 w-px bg-slate-300" />
                      <div>
                        <p className="text-xs text-red-600">Errors Found</p>
                        <p className="text-2xl text-red-600">{validationErrors.length}</p>
                      </div>
                    </>
                  )}
                </div>
                <Button variant="ghost" size="sm" onClick={resetDialog}>
                  <X className="size-4 mr-2" />
                  Change File
                </Button>
              </div>

              {/* Validation Errors */}
              {validationErrors.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />
                  <AlertDescription>
                    <p className="mb-2">Found {validationErrors.length} error(s). Please fix them before importing:</p>
                    <ul className="text-xs space-y-1 ml-4 list-disc">
                      {validationErrors.slice(0, 5).map((error, index) => (
                        <li key={index}>
                          Row {error.row}: {error.errors?.join(', ')}
                        </li>
                      ))}
                      {validationErrors.length > 5 && (
                        <li>... and {validationErrors.length - 5} more errors</li>
                      )}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {/* Preview Table */}
              <div className="flex-1 border rounded-xl overflow-hidden">
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">#</TableHead>
                        {templateColumns.map((col, index) => (
                          <TableHead key={index}>{col}</TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {previewData.slice(0, 50).map((row, rowIndex) => (
                        <TableRow key={rowIndex} className={validationErrors.some(e => e.row === rowIndex + 2) ? 'bg-red-50' : ''}>
                          <TableCell className="text-slate-500">{rowIndex + 1}</TableCell>
                          {templateColumns.map((col, colIndex) => (
                            <TableCell key={colIndex} className="text-sm">
                              {row[col]}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {previewData.length > 50 && (
                    <div className="p-4 text-center text-sm text-slate-500 border-t">
                      Showing first 50 rows of {previewData.length}
                    </div>
                  )}
                </ScrollArea>
              </div>
            </div>
          )}

          {/* Result Step */}
          {step === 'result' && (
            <div className="space-y-6 py-8">
              <div className="flex flex-col items-center gap-4">
                {importResult?.success ? (
                  <>
                    <div className="size-20 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="size-10 text-green-600" />
                    </div>
                    <div className="text-center">
                      <h3 className="text-xl text-slate-900 mb-2">Import Successful!</h3>
                      <p className="text-sm text-slate-600">{importResult.message}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="size-20 bg-red-100 rounded-full flex items-center justify-center">
                      <AlertCircle className="size-10 text-red-600" />
                    </div>
                    <div className="text-center">
                      <h3 className="text-xl text-slate-900 mb-2">Import Failed</h3>
                      <p className="text-sm text-slate-600">{importResult?.message}</p>
                    </div>
                  </>
                )}
              </div>

              {importResult?.errors && importResult.errors.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />
                  <AlertDescription>
                    <p className="mb-2">Errors encountered:</p>
                    <ul className="text-xs space-y-1 ml-4 list-disc">
                      {importResult.errors.slice(0, 10).map((error: any, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </div>

        {/* Progress Bar */}
        {importing && (
          <div className="space-y-2">
            <Progress value={importProgress} className="h-2" />
            <p className="text-xs text-center text-slate-600">Importing data... {importProgress}%</p>
          </div>
        )}

        <DialogFooter>
          {step === 'upload' && (
            <Button onClick={handleClose} variant="outline">
              Cancel
            </Button>
          )}
          {step === 'preview' && (
            <>
              <Button onClick={resetDialog} variant="outline">
                Back
              </Button>
              <Button 
                onClick={handleImport} 
                disabled={validationErrors.length > 0 || importing}
                className="bg-gradient-to-r from-indigo-500 to-purple-600"
              >
                {importing ? 'Importing...' : `Import ${previewData.length} Records`}
              </Button>
            </>
          )}
          {step === 'result' && (
            <>
              <Button onClick={resetDialog} variant="outline">
                Import More
              </Button>
              <Button onClick={handleClose}>
                Done
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
