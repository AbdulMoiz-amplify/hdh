import { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Separator } from '../ui/separator';
import { Textarea } from '../ui/textarea';
import {
  FileText,
  Receipt,
  DollarSign,
  CheckCircle,
  Clock,
  XCircle,
  Plus,
  Search,
  Download,
  Eye,
  Printer,
  Send,
  AlertCircle,
  Calendar,
  CreditCard,
  Building2
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
}

interface InvoicingProps {
  user: User;
  company: Company;
}

interface InvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface Invoice {
  id: string;
  date: string;
  orderId: string;
  customer: string;
  customerId: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'paid' | 'partial' | 'overdue' | 'cancelled';
  dueDate: string;
  paymentDate?: string;
  paidAmount?: number;
  paymentMethod?: string;
  notes?: string;
  deliveryAddress?: string;
}

interface Payment {
  id: string;
  date: string;
  invoiceId: string;
  customer: string;
  amount: number;
  method: 'cash' | 'cheque' | 'bank_transfer' | 'online';
  reference?: string;
  chequeNo?: string;
  bankName?: string;
  notes?: string;
}

const MOCK_ITEMS: InvoiceItem[] = [
  { productId: 'P-001', productName: 'Tapal Tea 900g', quantity: 10, unitPrice: 820, total: 8200 },
  { productId: 'P-002', productName: 'National Salt 800g', quantity: 20, unitPrice: 43, total: 860 },
  { productId: 'P-003', productName: 'Dalda Oil 1L', quantity: 15, unitPrice: 660, total: 9900 },
];

const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'INV-2547',
    date: '17/11/2024',
    orderId: 'SO-2547',
    customer: 'Zahid Traders',
    customerId: 'C-001',
    items: MOCK_ITEMS,
    subtotal: 18960,
    tax: 1896,
    total: 20856,
    status: 'sent',
    dueDate: '17/12/2024',
    deliveryAddress: 'Shop 12, Main Market, Gulshan',
  },
  {
    id: 'INV-2546',
    date: '16/11/2024',
    orderId: 'SO-2546',
    customer: 'Ahmed Store',
    customerId: 'C-002',
    items: MOCK_ITEMS.slice(0, 2),
    subtotal: 9060,
    tax: 906,
    total: 9966,
    status: 'paid',
    dueDate: '01/12/2024',
    paymentDate: '18/11/2024',
    paidAmount: 9966,
    paymentMethod: 'cash',
  },
  {
    id: 'INV-2545',
    date: '15/11/2024',
    orderId: 'SO-2545',
    customer: 'Bilal Mart',
    customerId: 'C-003',
    items: MOCK_ITEMS,
    subtotal: 18960,
    tax: 1896,
    total: 20856,
    status: 'partial',
    dueDate: '15/12/2024',
    paidAmount: 10000,
  },
  {
    id: 'INV-2544',
    date: '10/11/2024',
    orderId: 'SO-2544',
    customer: 'Khan Traders',
    customerId: 'C-004',
    items: MOCK_ITEMS.slice(1),
    subtotal: 10760,
    tax: 1076,
    total: 11836,
    status: 'overdue',
    dueDate: '10/11/2024',
  },
];

const INITIAL_PAYMENTS: Payment[] = [
  {
    id: 'PMT-001',
    date: '18/11/2024',
    invoiceId: 'INV-2546',
    customer: 'Ahmed Store',
    amount: 9966,
    method: 'cash',
    notes: 'Cash payment received',
  },
  {
    id: 'PMT-002',
    date: '17/11/2024',
    invoiceId: 'INV-2545',
    customer: 'Bilal Mart',
    amount: 10000,
    method: 'cheque',
    chequeNo: 'CHQ-12345',
    bankName: 'HBL',
    notes: 'Partial payment via cheque',
  },
];

const STATUS_CONFIG = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-800 border-gray-200' },
  sent: { label: 'Sent', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  paid: { label: 'Paid', color: 'bg-green-100 text-green-800 border-green-200' },
  partial: { label: 'Partially Paid', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  overdue: { label: 'Overdue', color: 'bg-red-100 text-red-800 border-red-200' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800 border-gray-200' },
};

export function InvoicingEnhanced({ user, company }: InvoicingProps) {
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [payments, setPayments] = useState<Payment[]>(INITIAL_PAYMENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [isRecordPaymentDialogOpen, setIsRecordPaymentDialogOpen] = useState(false);
  
  const [paymentForm, setPaymentForm] = useState<Partial<Payment>>({
    method: 'cash',
  });

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  const stats = {
    total: invoices.length,
    totalAmount: invoices.reduce((sum, inv) => sum + inv.total, 0),
    paid: invoices.filter(i => i.status === 'paid').length,
    paidAmount: invoices.filter(i => i.status === 'paid').reduce((sum, inv) => sum + inv.total, 0),
    pending: invoices.filter(i => ['sent', 'partial'].includes(i.status)).length,
    pendingAmount: invoices.filter(i => ['sent', 'partial'].includes(i.status)).reduce((sum, inv) => sum + (inv.total - (inv.paidAmount || 0)), 0),
    overdue: invoices.filter(i => i.status === 'overdue').length,
    overdueAmount: invoices.filter(i => i.status === 'overdue').reduce((sum, inv) => sum + inv.total, 0),
  };

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsInvoiceDialogOpen(true);
  };

  const handleViewPayment = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsPaymentDialogOpen(true);
  };

  const handleRecordPayment = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setPaymentForm({
      method: 'cash',
      date: new Date().toLocaleDateString('en-GB'),
      amount: invoice.total - (invoice.paidAmount || 0),
    });
    setIsRecordPaymentDialogOpen(true);
  };

  const handleSavePayment = () => {
    if (!selectedInvoice || !paymentForm.amount || paymentForm.amount <= 0) {
      toast.error('Please enter a valid payment amount');
      return;
    }

    const newPayment: Payment = {
      id: `PMT-${String(payments.length + 1).padStart(3, '0')}`,
      date: paymentForm.date || new Date().toLocaleDateString('en-GB'),
      invoiceId: selectedInvoice.id,
      customer: selectedInvoice.customer,
      amount: paymentForm.amount,
      method: paymentForm.method as any,
      reference: paymentForm.reference,
      chequeNo: paymentForm.chequeNo,
      bankName: paymentForm.bankName,
      notes: paymentForm.notes,
    };

    setPayments([newPayment, ...payments]);

    // Update invoice status
    const newPaidAmount = (selectedInvoice.paidAmount || 0) + paymentForm.amount;
    const newStatus = newPaidAmount >= selectedInvoice.total ? 'paid' : 'partial';

    setInvoices(invoices.map(inv =>
      inv.id === selectedInvoice.id
        ? {
            ...inv,
            paidAmount: newPaidAmount,
            status: newStatus,
            paymentDate: newStatus === 'paid' ? paymentForm.date : inv.paymentDate,
            paymentMethod: paymentForm.method,
          }
        : inv
    ));

    toast.success(`Payment of PKR ${paymentForm.amount.toLocaleString()} recorded successfully`);
    setIsRecordPaymentDialogOpen(false);
    setIsInvoiceDialogOpen(false);
  };

  const handlePrintInvoice = (invoice: Invoice) => {
    toast.success(`Printing invoice ${invoice.id}`);
  };

  const handleSendInvoice = (invoice: Invoice) => {
    setInvoices(invoices.map(inv =>
      inv.id === invoice.id ? { ...inv, status: 'sent' } : inv
    ));
    toast.success(`Invoice ${invoice.id} sent via WhatsApp`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl mb-2">Invoicing & Payments</h1>
        <p className="text-gray-600">Manage invoices and payment collections</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div whileHover={{ scale: 1.02 }}>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Invoices</p>
                  <p className="text-2xl mt-1">{stats.total}</p>
                  <p className="text-xs text-gray-500 mt-1">PKR {(stats.totalAmount / 1000).toFixed(0)}K</p>
                </div>
                <div className={`p-3 rounded-lg bg-gradient-to-r ${gradientColor}`}>
                  <FileText className="size-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }}>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Paid</p>
                  <p className="text-2xl mt-1">{stats.paid}</p>
                  <p className="text-xs text-green-600 mt-1">PKR {(stats.paidAmount / 1000).toFixed(0)}K</p>
                </div>
                <div className="p-3 rounded-lg bg-green-100">
                  <CheckCircle className="size-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }}>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending</p>
                  <p className="text-2xl mt-1">{stats.pending}</p>
                  <p className="text-xs text-amber-600 mt-1">PKR {(stats.pendingAmount / 1000).toFixed(0)}K</p>
                </div>
                <div className="p-3 rounded-lg bg-amber-100">
                  <Clock className="size-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }}>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Overdue</p>
                  <p className="text-2xl mt-1">{stats.overdue}</p>
                  <p className="text-xs text-red-600 mt-1">PKR {(stats.overdueAmount / 1000).toFixed(0)}K</p>
                </div>
                <div className="p-3 rounded-lg bg-red-100">
                  <AlertCircle className="size-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="invoices" className="space-y-6">
        <TabsList>
          <TabsTrigger value="invoices">
            <FileText className="size-4 mr-2" />
            Invoices
          </TabsTrigger>
          <TabsTrigger value="payments">
            <Receipt className="size-4 mr-2" />
            Payments
          </TabsTrigger>
        </TabsList>

        {/* Invoices Tab */}
        <TabsContent value="invoices" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Invoices</CardTitle>
                  <CardDescription>View and manage customer invoices</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="size-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                  <Input
                    placeholder="Search invoices..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Invoice ID</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Paid</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoices.map((invoice) => (
                        <TableRow
                          key={invoice.id}
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => handleViewInvoice(invoice)}
                        >
                          <TableCell>{invoice.id}</TableCell>
                          <TableCell>{invoice.date}</TableCell>
                          <TableCell>{invoice.customer}</TableCell>
                          <TableCell>{invoice.orderId}</TableCell>
                          <TableCell>PKR {invoice.total.toLocaleString()}</TableCell>
                          <TableCell>
                            {invoice.paidAmount ? `PKR ${invoice.paidAmount.toLocaleString()}` : '-'}
                          </TableCell>
                          <TableCell>{invoice.dueDate}</TableCell>
                          <TableCell>
                            <Badge className={STATUS_CONFIG[invoice.status].color}>
                              {STATUS_CONFIG[invoice.status].label}
                            </Badge>
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <div className="flex gap-2">
                              {!['paid', 'cancelled'].includes(invoice.status) && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRecordPayment(invoice)}
                                  className="text-green-600"
                                >
                                  <DollarSign className="size-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handlePrintInvoice(invoice)}
                              >
                                <Printer className="size-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payments Tab */}
        <TabsContent value="payments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>View all payment transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Payment ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Invoice ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Reference</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow
                        key={payment.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => handleViewPayment(payment)}
                      >
                        <TableCell>{payment.id}</TableCell>
                        <TableCell>{payment.date}</TableCell>
                        <TableCell>{payment.invoiceId}</TableCell>
                        <TableCell>{payment.customer}</TableCell>
                        <TableCell>PKR {payment.amount.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {payment.method === 'cash' ? 'Cash' :
                             payment.method === 'cheque' ? 'Cheque' :
                             payment.method === 'bank_transfer' ? 'Bank Transfer' : 'Online'}
                          </Badge>
                        </TableCell>
                        <TableCell>{payment.chequeNo || payment.reference || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Invoice Detail Dialog */}
      <Dialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Invoice Details - {selectedInvoice?.id}</DialogTitle>
            <DialogDescription>Complete invoice information</DialogDescription>
          </DialogHeader>

          {selectedInvoice && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge className={STATUS_CONFIG[selectedInvoice.status].color + ' text-sm px-3 py-1'}>
                  {STATUS_CONFIG[selectedInvoice.status].label}
                </Badge>
                <div className="text-right text-sm text-gray-600">
                  <p>Invoice Date: {selectedInvoice.date}</p>
                  <p>Due Date: {selectedInvoice.dueDate}</p>
                </div>
              </div>

              <Separator />

              {/* Customer Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="mb-2">Bill To:</h3>
                  <p>{selectedInvoice.customer}</p>
                  <p className="text-sm text-gray-600">{selectedInvoice.customerId}</p>
                  {selectedInvoice.deliveryAddress && (
                    <p className="text-sm text-gray-600 mt-1">{selectedInvoice.deliveryAddress}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Order Reference:</p>
                  <p>{selectedInvoice.orderId}</p>
                </div>
              </div>

              <Separator />

              {/* Items */}
              <div>
                <h3 className="mb-3">Invoice Items</h3>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead className="text-right">Quantity</TableHead>
                        <TableHead className="text-right">Unit Price</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedInvoice.items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <div>
                              <p>{item.productName}</p>
                              <p className="text-xs text-gray-500">{item.productId}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">{item.quantity}</TableCell>
                          <TableCell className="text-right">PKR {item.unitPrice.toLocaleString()}</TableCell>
                          <TableCell className="text-right">PKR {item.total.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Totals */}
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal:</span>
                    <span>PKR {selectedInvoice.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax (10%):</span>
                    <span>PKR {selectedInvoice.tax.toLocaleString()}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span>Total:</span>
                    <span>PKR {selectedInvoice.total.toLocaleString()}</span>
                  </div>
                  {selectedInvoice.paidAmount && selectedInvoice.paidAmount > 0 && (
                    <>
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Paid Amount:</span>
                        <span>PKR {selectedInvoice.paidAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-red-600">Balance Due:</span>
                        <span className="text-red-600">
                          PKR {(selectedInvoice.total - selectedInvoice.paidAmount).toLocaleString()}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsInvoiceDialogOpen(false)}>
              Close
            </Button>
            {selectedInvoice && selectedInvoice.status === 'draft' && (
              <Button
                onClick={() => handleSendInvoice(selectedInvoice)}
                className={`bg-gradient-to-r ${gradientColor} text-white`}
              >
                <Send className="size-4 mr-2" />
                Send Invoice
              </Button>
            )}
            {selectedInvoice && (
              <Button
                onClick={() => handlePrintInvoice(selectedInvoice)}
                variant="outline"
              >
                <Printer className="size-4 mr-2" />
                Print
              </Button>
            )}
            {selectedInvoice && !['paid', 'cancelled'].includes(selectedInvoice.status) && (
              <Button
                onClick={() => {
                  setIsInvoiceDialogOpen(false);
                  handleRecordPayment(selectedInvoice);
                }}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <DollarSign className="size-4 mr-2" />
                Record Payment
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Record Payment Dialog */}
      <Dialog open={isRecordPaymentDialogOpen} onOpenChange={setIsRecordPaymentDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Record payment for invoice {selectedInvoice?.id}
            </DialogDescription>
          </DialogHeader>

          {selectedInvoice && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Customer:</span>
                  <span>{selectedInvoice.customer}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Invoice Total:</span>
                  <span>PKR {selectedInvoice.total.toLocaleString()}</span>
                </div>
                {selectedInvoice.paidAmount && selectedInvoice.paidAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Already Paid:</span>
                    <span className="text-green-600">PKR {selectedInvoice.paidAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Balance Due:</span>
                  <span className="text-red-600">
                    PKR {(selectedInvoice.total - (selectedInvoice.paidAmount || 0)).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Payment Date *</Label>
                  <Input
                    type="text"
                    value={paymentForm.date || ''}
                    onChange={(e) => setPaymentForm({ ...paymentForm, date: e.target.value })}
                    placeholder="DD/MM/YYYY"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Amount (PKR) *</Label>
                  <Input
                    type="number"
                    value={paymentForm.amount || ''}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Payment Method *</Label>
                <Select
                  value={paymentForm.method}
                  onValueChange={(value: any) => setPaymentForm({ ...paymentForm, method: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="cheque">Cheque</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="online">Online Payment</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {paymentForm.method === 'cheque' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Cheque Number</Label>
                    <Input
                      value={paymentForm.chequeNo || ''}
                      onChange={(e) => setPaymentForm({ ...paymentForm, chequeNo: e.target.value })}
                      placeholder="CHQ-XXXXX"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Bank Name</Label>
                    <Input
                      value={paymentForm.bankName || ''}
                      onChange={(e) => setPaymentForm({ ...paymentForm, bankName: e.target.value })}
                      placeholder="Bank name"
                    />
                  </div>
                </div>
              )}

              {(paymentForm.method === 'bank_transfer' || paymentForm.method === 'online') && (
                <div className="space-y-2">
                  <Label>Reference Number</Label>
                  <Input
                    value={paymentForm.reference || ''}
                    onChange={(e) => setPaymentForm({ ...paymentForm, reference: e.target.value })}
                    placeholder="Transaction reference"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  value={paymentForm.notes || ''}
                  onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                  placeholder="Additional notes..."
                  rows={2}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRecordPaymentDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSavePayment}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <DollarSign className="size-4 mr-2" />
              Record Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Detail Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Payment Details - {selectedPayment?.id}</DialogTitle>
          </DialogHeader>

          {selectedPayment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Payment Date:</span>
                  <p>{selectedPayment.date}</p>
                </div>
                <div>
                  <span className="text-gray-600">Invoice ID:</span>
                  <p>{selectedPayment.invoiceId}</p>
                </div>
                <div>
                  <span className="text-gray-600">Customer:</span>
                  <p>{selectedPayment.customer}</p>
                </div>
                <div>
                  <span className="text-gray-600">Amount:</span>
                  <p>PKR {selectedPayment.amount.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-gray-600">Method:</span>
                  <p className="capitalize">{selectedPayment.method.replace('_', ' ')}</p>
                </div>
                {selectedPayment.chequeNo && (
                  <div>
                    <span className="text-gray-600">Cheque No:</span>
                    <p>{selectedPayment.chequeNo}</p>
                  </div>
                )}
                {selectedPayment.bankName && (
                  <div>
                    <span className="text-gray-600">Bank:</span>
                    <p>{selectedPayment.bankName}</p>
                  </div>
                )}
                {selectedPayment.reference && (
                  <div>
                    <span className="text-gray-600">Reference:</span>
                    <p>{selectedPayment.reference}</p>
                  </div>
                )}
              </div>

              {selectedPayment.notes && (
                <>
                  <Separator />
                  <div>
                    <span className="text-sm text-gray-600">Notes:</span>
                    <p className="text-sm mt-1">{selectedPayment.notes}</p>
                  </div>
                </>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
              Close
            </Button>
            <Button variant="outline">
              <Printer className="size-4 mr-2" />
              Print Receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
