import { useState, useRef } from 'react';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Printer, Download, Mail, MessageSquare } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { InvoiceData, generateInvoiceHTML } from '../../lib/enhancements-utils';

interface InvoiceViewerProps {
  invoice: InvoiceData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvoiceViewer({ invoice, open, onOpenChange }: InvoiceViewerProps) {
  const [isPrinting, setIsPrinting] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handlePrint = () => {
    setIsPrinting(true);
    const html = generateInvoiceHTML(invoice);
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.focus();
      
      // Wait for content to load then print
      printWindow.onload = () => {
        printWindow.print();
        printWindow.onafterprint = () => {
          printWindow.close();
          setIsPrinting(false);
        };
      };
    } else {
      toast.error('Please allow popups to print invoices');
      setIsPrinting(false);
    }
  };

  const handleDownloadPDF = () => {
    toast.info('PDF download will be available when connected to a backend service');
    // In production, this would call an API to generate PDF
  };

  const handleEmail = () => {
    toast.info('Email functionality will be available when connected to a backend service');
    // In production, this would call an API to send email
  };

  const handleWhatsApp = () => {
    const message = `Invoice ${invoice.invoiceNo}\nTotal: PKR ${invoice.total.toLocaleString()}\nThank you for your business!`;
    const phone = invoice.customerPhone.replace(/[^0-9]/g, '');
    const whatsappURL = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappURL, '_blank');
  };

  const html = generateInvoiceHTML(invoice);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Invoice Preview</DialogTitle>
          <DialogDescription>
            Invoice {invoice.invoiceNo} - {invoice.customerName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Action Buttons */}
          <div className="flex items-center gap-2 justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              disabled={isPrinting}
            >
              <Printer className="size-4 mr-2" />
              Print
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadPDF}
            >
              <Download className="size-4 mr-2" />
              PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleEmail}
            >
              <Mail className="size-4 mr-2" />
              Email
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleWhatsApp}
            >
              <MessageSquare className="size-4 mr-2" />
              WhatsApp
            </Button>
          </div>

          {/* Invoice Preview */}
          <div className="border rounded-lg overflow-hidden bg-white">
            <iframe
              ref={iframeRef}
              srcDoc={html}
              className="w-full h-[600px] border-0"
              title="Invoice Preview"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
