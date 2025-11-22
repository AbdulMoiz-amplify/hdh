import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  FileText, Receipt as ReceiptIcon, Printer, Download,
  Package, FileBarChart, Truck
} from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import { useDataStore } from '../../lib/data-store';
import { PrintPreview } from './PrintPreview';
import { InvoiceDocument, ReceiptDocument, numberToWords } from '../../lib/print-engine';

type Company = 'al_noor' | 'falak';

interface PrintingDemoProps {
  company: Company;
  user?: any; // Optional user prop for future use
}

export function PrintingDemo({ company }: PrintingDemoProps) {
  const { invoices, customers, products } = useDataStore();
  const [previewDoc, setPreviewDoc] = useState<InvoiceDocument | ReceiptDocument | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Get sample data
  const companyInvoices = invoices?.filter(inv => inv.company === company) || [];
  
  // Mock payments since they don't exist in data store yet
  const mockPayments = [
    {
      id: 'PAY-001',
      paymentNo: 'AN-PAY-001',
      company,
      customerId: customers[0]?.id || 'CUST-001',
      amount: 50000,
      method: 'cash' as const,
      date: new Date().toISOString(),
      status: 'completed' as const
    }
  ];

  const sampleInvoice = companyInvoices[0];
  const samplePayment = mockPayments[0];

  const handlePrintInvoice = (invoiceId: string) => {
    const invoice = invoices.find(inv => inv.id === invoiceId);
    if (!invoice) return;

    const customer = customers.find(c => c.id === invoice.customerId);
    if (!customer) return;

    // Mock items
    const items = [
      {
        product: products[0],
        quantity: 10,
        rate: 1500,
        amount: 15000
      },
      {
        product: products[1],
        quantity: 5,
        rate: 2500,
        amount: 12500
      },
      {
        product: products[2],
        quantity: 8,
        rate: 800,
        amount: 6400
      }
    ];

    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const discount = subtotal * 0.05; // 5% discount
    const tax = (subtotal - discount) * 0.17; // 17% GST
    const total = subtotal - discount + tax;

    const doc: InvoiceDocument = {
      type: 'invoice',
      invoice: {
        ...invoice,
        amount: total,
        status: 'paid'
      },
      customer,
      items,
      company,
      subtotal,
      tax,
      discount,
      total,
      notes: 'Please make payment within the due date. Thank you for your business!'
    };

    setPreviewDoc(doc);
    setPreviewOpen(true);
  };

  const handlePrintReceipt = (paymentId: string) => {
    const payment = mockPayments.find(p => p.id === paymentId);
    if (!payment) return;

    const customer = customers.find(c => c.id === payment.customerId);
    if (!customer) return;

    const doc: ReceiptDocument = {
      type: 'receipt',
      payment,
      customer,
      company,
      amountInWords: numberToWords(payment.amount)
    };

    setPreviewDoc(doc);
    setPreviewOpen(true);
  };

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  const documentTypes = [
    {
      id: 'invoice',
      title: 'Tax Invoice',
      description: 'Professional invoice with GST',
      icon: FileText,
      color: 'blue',
      features: ['Company header', 'Item details', 'Tax calculation', 'Amount in words', 'Signatures']
    },
    {
      id: 'receipt',
      title: 'Payment Receipt',
      description: 'Official payment acknowledgment',
      icon: ReceiptIcon,
      color: 'green',
      features: ['Payment details', 'Customer info', 'Amount in words', 'Company stamp', 'Date & reference']
    },
    {
      id: 'delivery',
      title: 'Delivery Note',
      description: 'Packing slip for deliveries',
      icon: Truck,
      color: 'purple',
      features: ['Items list', 'Delivery address', 'Driver details', 'Vehicle number', 'Signatures']
    },
    {
      id: 'report',
      title: 'Stock Report',
      description: 'Inventory status report',
      icon: FileBarChart,
      color: 'orange',
      features: ['Stock levels', 'Warehouse wise', 'Low stock alerts', 'Valuation', 'Charts']
    }
  ];

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <Card className="border-t-4 border-t-purple-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Printing & Documents</CardTitle>
              <CardDescription>
                Professional document printing and PDF generation
              </CardDescription>
            </div>
            <Badge variant="outline" className={`bg-gradient-to-r ${gradientColor} text-white border-0`}>
              Phase 8
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-blue-700">Invoices</span>
              <FileText className="size-5 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-blue-600">{companyInvoices.length}</div>
            <div className="text-sm text-blue-600">Ready to print</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-green-700">Receipts</span>
              <ReceiptIcon className="size-5 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-green-600">{mockPayments.length}</div>
            <div className="text-sm text-green-600">Ready to print</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-purple-700">Delivery Notes</span>
              <Package className="size-5 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-purple-600">24</div>
            <div className="text-sm text-purple-600">This month</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-orange-700">Reports</span>
              <FileBarChart className="size-5 text-orange-600" />
            </div>
            <div className="text-2xl font-bold text-orange-600">12</div>
            <div className="text-sm text-orange-600">Generated</div>
          </CardContent>
        </Card>
      </div>

      {/* Document Types */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {documentTypes.map((doc, index) => {
          const Icon = doc.icon;
          
          return (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-lg bg-${doc.color}-100`}>
                        <Icon className={`size-6 text-${doc.color}-600`} />
                      </div>
                      <div>
                        <CardTitle>{doc.title}</CardTitle>
                        <CardDescription>{doc.description}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Features */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-muted-foreground">Features:</div>
                    <div className="grid grid-cols-2 gap-2">
                      {doc.features.map((feature) => (
                        <div key={feature} className="flex items-center gap-2 text-sm">
                          <div className={`size-1.5 rounded-full bg-${doc.color}-600`} />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        if (doc.id === 'invoice' && sampleInvoice) {
                          handlePrintInvoice(sampleInvoice.id);
                        } else if (doc.id === 'receipt' && samplePayment) {
                          handlePrintReceipt(samplePayment.id);
                        }
                      }}
                      disabled={doc.id !== 'invoice' && doc.id !== 'receipt'}
                    >
                      <Printer className="size-4 mr-2" />
                      Print
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      disabled={doc.id !== 'invoice' && doc.id !== 'receipt'}
                    >
                      <Download className="size-4 mr-2" />
                      PDF
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Documents */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Documents</CardTitle>
          <CardDescription>
            Quick access to recently generated documents
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {/* Sample Invoice */}
            {companyInvoices.slice(0, 3).map((invoice) => {
              const customer = customers.find(c => c.id === invoice.customerId);
              
              return (
                <Card key={invoice.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-100">
                          <FileText className="size-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium">{invoice.invoiceNo}</div>
                          <div className="text-sm text-muted-foreground">
                            {customer?.name} • {new Date(invoice.date).toLocaleDateString('en-GB')}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right mr-4">
                          <div className="font-medium">PKR {invoice.amount.toLocaleString()}</div>
                          <Badge variant={invoice.status === 'paid' ? 'default' : 'outline'}>
                            {invoice.status}
                          </Badge>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePrintInvoice(invoice.id)}
                        >
                          <Printer className="size-4 mr-2" />
                          Print
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {/* Sample Receipt */}
            {mockPayments.slice(0, 2).map((payment) => {
              const customer = customers.find(c => c.id === payment.customerId);
              
              return (
                <Card key={payment.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-100">
                          <ReceiptIcon className="size-5 text-green-600" />
                        </div>
                        <div>
                          <div className="font-medium">{payment.paymentNo}</div>
                          <div className="text-sm text-muted-foreground">
                            {customer?.name} • {new Date(payment.date).toLocaleDateString('en-GB')}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right mr-4">
                          <div className="font-medium">PKR {payment.amount.toLocaleString()}</div>
                          <div className="text-sm text-muted-foreground">{payment.method}</div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePrintReceipt(payment.id)}
                        >
                          <Printer className="size-4 mr-2" />
                          Print
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Print Preview Dialog */}
      {previewDoc && (
        <PrintPreview
          document={previewDoc}
          open={previewOpen}
          onClose={() => {
            setPreviewOpen(false);
            setPreviewDoc(null);
          }}
        />
      )}
    </div>
  );
}