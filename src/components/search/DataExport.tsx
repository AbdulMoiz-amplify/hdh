import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { 
  Download, FileText, Table, FileSpreadsheet, 
  FileJson, File, CheckCircle, Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { toast } from 'sonner@2.0.3';

export type ExportFormat = 'csv' | 'excel' | 'pdf' | 'json';

export interface ExportConfig {
  format: ExportFormat;
  fields: string[];
  fileName?: string;
  includeHeaders?: boolean;
}

interface DataExportProps {
  data: any[];
  availableFields?: { key: string; label: string }[];
  onExport?: (config: ExportConfig) => void;
  trigger?: React.ReactNode;
}

const FORMAT_OPTIONS = [
  { value: 'csv', label: 'CSV', icon: FileText, description: 'Comma-separated values' },
  { value: 'excel', label: 'Excel', icon: FileSpreadsheet, description: 'Microsoft Excel format' },
  { value: 'pdf', label: 'PDF', icon: File, description: 'Portable document format' },
  { value: 'json', label: 'JSON', icon: FileJson, description: 'JavaScript object notation' }
] as const;

export function DataExport({ 
  data, 
  availableFields = [],
  onExport,
  trigger 
}: DataExportProps) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [selectedFields, setSelectedFields] = useState<string[]>(
    availableFields.map(f => f.key)
  );
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const toggleField = (fieldKey: string) => {
    setSelectedFields(prev =>
      prev.includes(fieldKey)
        ? prev.filter(f => f !== fieldKey)
        : [...prev, fieldKey]
    );
  };

  const selectAllFields = () => {
    setSelectedFields(availableFields.map(f => f.key));
  };

  const clearAllFields = () => {
    setSelectedFields([]);
  };

  const handleExport = async () => {
    if (selectedFields.length === 0) {
      toast.error('Please select at least one field to export');
      return;
    }

    setIsExporting(true);

    const config: ExportConfig = {
      format,
      fields: selectedFields,
      fileName: `export_${new Date().getTime()}`,
      includeHeaders
    };

    try {
      if (onExport) {
        await onExport(config);
      } else {
        // Default export implementation
        await defaultExport(data, config);
      }

      toast.success(`Exported ${data.length} records as ${format.toUpperCase()}`);
      setOpen(false);
    } catch (error) {
      toast.error('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline">
            <Download className="size-4 mr-2" />
            Export Data
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Export Data</DialogTitle>
          <DialogDescription>
            Export {data.length} records in your preferred format
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Format selection */}
          <div>
            <Label className="mb-3 block">Export Format</Label>
            <RadioGroup value={format} onValueChange={(v) => setFormat(v as ExportFormat)}>
              <div className="grid grid-cols-2 gap-3">
                {FORMAT_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  return (
                    <motion.div
                      key={option.value}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <label
                        className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                          format === option.value
                            ? 'border-indigo-600 bg-indigo-50'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <RadioGroupItem value={option.value} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Icon className="size-5 text-indigo-600" />
                            <span className="font-medium">{option.label}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {option.description}
                          </p>
                        </div>
                      </label>
                    </motion.div>
                  );
                })}
              </div>
            </RadioGroup>
          </div>

          {/* Field selection */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <Label>Select Fields to Export</Label>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={selectAllFields}
                  className="h-8 text-xs"
                >
                  Select All
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFields}
                  className="h-8 text-xs"
                >
                  Clear All
                </Button>
              </div>
            </div>

            <Card className="max-h-60 overflow-y-auto">
              <CardContent className="p-3">
                <div className="space-y-2">
                  {availableFields.map((field) => (
                    <label
                      key={field.key}
                      className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
                    >
                      <Checkbox
                        checked={selectedFields.includes(field.key)}
                        onCheckedChange={() => toggleField(field.key)}
                      />
                      <span className="text-sm">{field.label}</span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="mt-2 flex items-center gap-2">
              <Badge variant="secondary">
                {selectedFields.length} of {availableFields.length} fields selected
              </Badge>
            </div>
          </div>

          {/* Options */}
          <div>
            <Label className="mb-3 block">Export Options</Label>
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
              <Checkbox
                checked={includeHeaders}
                onCheckedChange={(checked) => setIncludeHeaders(checked as boolean)}
              />
              <div>
                <div className="font-medium text-sm">Include Headers</div>
                <div className="text-xs text-muted-foreground">
                  First row will contain field names
                </div>
              </div>
            </label>
          </div>

          {/* Summary */}
          <Card className="bg-slate-50 border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Export Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Records:</span>
                  <span className="font-medium">{data.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Selected Fields:</span>
                  <span className="font-medium">{selectedFields.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Format:</span>
                  <span className="font-medium uppercase">{format}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estimated Size:</span>
                  <span className="font-medium">
                    {estimateFileSize(data.length, selectedFields.length, format)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Export button */}
          <Button
            onClick={handleExport}
            disabled={isExporting || selectedFields.length === 0}
            className="w-full h-12"
          >
            {isExporting ? (
              <>
                <Loader2 className="size-5 mr-2 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="size-5 mr-2" />
                Export {data.length} Records
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Default export implementation
 */
async function defaultExport(data: any[], config: ExportConfig) {
  const filteredData = data.map(item => {
    const filtered: any = {};
    config.fields.forEach(field => {
      filtered[field] = item[field];
    });
    return filtered;
  });

  switch (config.format) {
    case 'csv':
      return exportToCSV(filteredData, config);
    case 'json':
      return exportToJSON(filteredData, config);
    case 'excel':
    case 'pdf':
      toast.info(`${config.format.toUpperCase()} export coming soon!`);
      break;
  }
}

/**
 * Export to CSV
 */
function exportToCSV(data: any[], config: ExportConfig) {
  const headers = config.fields;
  const rows = data.map(item => 
    config.fields.map(field => {
      const value = item[field];
      // Escape commas and quotes
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    }).join(',')
  );

  const csv = config.includeHeaders
    ? [headers.join(','), ...rows].join('\n')
    : rows.join('\n');

  downloadFile(csv, `${config.fileName}.csv`, 'text/csv');
}

/**
 * Export to JSON
 */
function exportToJSON(data: any[], config: ExportConfig) {
  const json = JSON.stringify(data, null, 2);
  downloadFile(json, `${config.fileName}.json`, 'application/json');
}

/**
 * Download file helper
 */
function downloadFile(content: string, fileName: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Estimate file size
 */
function estimateFileSize(rows: number, fields: number, format: ExportFormat): string {
  const avgFieldSize = 50; // bytes per field
  let sizeInBytes = rows * fields * avgFieldSize;

  // Format overhead
  if (format === 'json') sizeInBytes *= 1.5;
  if (format === 'pdf') sizeInBytes *= 3;

  if (sizeInBytes < 1024) return `${sizeInBytes} B`;
  if (sizeInBytes < 1024 * 1024) return `${(sizeInBytes / 1024).toFixed(1)} KB`;
  return `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
}
