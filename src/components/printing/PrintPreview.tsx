import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Printer, Download, Eye, X, FileText, Receipt as ReceiptIcon
} from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import {
  InvoiceDocument,
  ReceiptDocument,
  generateInvoiceHTML,
  generateReceiptHTML,
  printDocument,
  downloadAsPDF,
  numberToWords
} from '../../lib/print-engine';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { toast } from 'sonner@2.0.3';

type DocumentData = InvoiceDocument | ReceiptDocument;

interface PrintPreviewProps {
  document: DocumentData;
  open: boolean;
  onClose: () => void;
}

export function PrintPreview({ document, open, onClose }: PrintPreviewProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const generateHTML = (): string => {
    switch (document.type) {
      case 'invoice':
        return generateInvoiceHTML(document);
      case 'receipt':
        return generateReceiptHTML(document);
      default:
        return '';
    }
  };

  const handlePrint = () => {
    setIsGenerating(true);
    
    try {
      const html = generateHTML();
      printDocument(html);
      toast.success('Print dialog opened!');
    } catch (error) {
      toast.error('Failed to generate document');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPDF = () => {
    setIsGenerating(true);
    
    try {
      const html = generateHTML();
      const filename = document.type === 'invoice' 
        ? `Invoice-${document.invoice.invoiceNo}.pdf`
        : `Receipt-${document.payment.paymentNo}.pdf`;
      
      downloadAsPDF(html, filename);
      toast.success('PDF download started!');
    } catch (error) {
      toast.error('Failed to generate PDF');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePreview = () => {
    const html = generateHTML();
    const previewWindow = window.open('', '_blank');
    
    if (previewWindow) {
      previewWindow.document.write(html);
      previewWindow.document.close();
    }
  };

  const getDocumentIcon = () => {
    return document.type === 'invoice' ? FileText : ReceiptIcon;
  };

  const getDocumentTitle = () => {
    return document.type === 'invoice'
      ? `Invoice ${document.invoice.invoiceNo}`
      : `Receipt ${document.payment.paymentNo}`;
  };

  const getDocumentAmount = () => {
    return document.type === 'invoice'
      ? document.total
      : document.payment.amount;
  };

  const Icon = getDocumentIcon();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon className="size-6" />
            {getDocumentTitle()}
          </DialogTitle>
          <DialogDescription>
            Preview and print your document
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Document Summary */}
          <Card className="bg-gradient-to-br from-purple-50 to-indigo-50">
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Customer</div>
                  <div className="font-medium">
                    {document.type === 'invoice' 
                      ? document.customer.name
                      : document.customer.name}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Amount</div>
                  <div className="text-2xl font-bold">
                    PKR {getDocumentAmount().toLocaleString()}
                  </div>
                </div>

                {document.type === 'invoice' && (
                  <>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Invoice Date</div>
                      <div className="font-medium">
                        {new Date(document.invoice.date).toLocaleDateString('en-GB')}
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Due Date</div>
                      <div className="font-medium">
                        {new Date(document.invoice.dueDate).toLocaleDateString('en-GB')}
                      </div>
                    </div>
                  </>
                )}

                {document.type === 'receipt' && (
                  <>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Payment Date</div>
                      <div className="font-medium">
                        {new Date(document.payment.date).toLocaleDateString('en-GB')}
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Payment Method</div>
                      <div className="font-medium">{document.payment.method}</div>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-4 pt-4 border-t">
                <div className="text-sm text-muted-foreground mb-1">Amount in Words</div>
                <div className="font-medium italic">
                  {numberToWords(getDocumentAmount())}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Items Summary (for invoices) */}
          {document.type === 'invoice' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {document.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-slate-50 rounded">
                      <div>
                        <div className="font-medium">{item.product.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {item.quantity} × PKR {item.rate.toLocaleString()}
                        </div>
                      </div>
                      <div className="font-medium">
                        PKR {item.amount.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>PKR {document.subtotal.toLocaleString()}</span>
                  </div>
                  {document.discount > 0 && (
                    <div className="flex justify-between text-sm text-red-600">
                      <span>Discount:</span>
                      <span>- PKR {document.discount.toLocaleString()}</span>
                    </div>
                  )}
                  {document.tax > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>Tax:</span>
                      <span>PKR {document.tax.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg pt-2 border-t">
                    <span>Total:</span>
                    <span>PKR {document.total.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handlePreview}
              variant="outline"
              className="flex-1"
            >
              <Eye className="size-4 mr-2" />
              Preview
            </Button>

            <Button
              onClick={handlePrint}
              disabled={isGenerating}
              className="flex-1"
            >
              <Printer className="size-4 mr-2" />
              Print
            </Button>

            <Button
              onClick={handleDownloadPDF}
              disabled={isGenerating}
              variant="outline"
              className="flex-1"
            >
              <Download className="size-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
