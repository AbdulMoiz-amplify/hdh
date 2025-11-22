import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { 
  DollarSign, TrendingUp, AlertCircle, Clock, 
  Phone, Mail, MessageCircle, CheckCircle, Search
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { usePaymentManagement, type Payment } from '../../lib/payment-engine';
import { PaymentForm } from './PaymentForm';
import { toast } from 'sonner@2.0.3';

interface CollectionDashboardProps {
  invoices: any[];
  payments: Payment[];
  onPayment: (payment: Partial<Payment>) => void;
  company: 'al_noor' | 'falak';
}

export function CollectionDashboard({ 
  invoices, 
  payments, 
  onPayment,
  company 
}: CollectionDashboardProps) {
  const {
    selectedInvoice,
    setSelectedInvoice,
    pendingPayments,
    recentPayments,
    overdueInvoices,
    totalOutstanding,
    todaysCollections
  } = usePaymentManagement(invoices, payments);

  const [searchQuery, setSearchQuery] = useState('');
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const filteredPending = pendingPayments.filter(inv =>
    inv.orderNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.customerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRecordPayment = (invoice: any) => {
    setSelectedInvoice(invoice);
    setShowPaymentForm(true);
  };

  const handlePaymentSubmit = (payment: Partial<Payment>) => {
    onPayment(payment);
    setShowPaymentForm(false);
    setSelectedInvoice(null);
  };

  const handleSendReminder = (invoice: any, method: 'whatsapp' | 'sms' | 'email') => {
    toast.success(`Reminder sent to ${invoice.customerName} via ${method}!`);
  };

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-t-4 border-t-indigo-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Collection Dashboard</CardTitle>
              <CardDescription>
                Manage payments and track collections
              </CardDescription>
            </div>
            <Badge variant="outline" className={`bg-gradient-to-r ${gradientColor} text-white border-0`}>
              Finance Module
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Today's Collections</div>
                <div className="text-2xl font-bold text-green-600">
                  PKR {todaysCollections.toLocaleString()}
                </div>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="size-6 text-green-600" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3 text-sm text-green-600">
              <TrendingUp className="size-4" />
              <span>+15% from yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Total Outstanding</div>
                <div className="text-2xl font-bold text-orange-600">
                  PKR {totalOutstanding.toLocaleString()}
                </div>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <AlertCircle className="size-6 text-orange-600" />
              </div>
            </div>
            <div className="text-sm text-muted-foreground mt-3">
              {pendingPayments.length} pending invoice(s)
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Overdue Amount</div>
                <div className="text-2xl font-bold text-red-600">
                  PKR {overdueInvoices.reduce((sum, inv) => sum + inv.total, 0).toLocaleString()}
                </div>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <Clock className="size-6 text-red-600" />
              </div>
            </div>
            <div className="text-sm text-muted-foreground mt-3">
              {overdueInvoices.length} overdue invoice(s)
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Recent Payments</div>
                <div className="text-2xl font-bold">
                  {recentPayments.length}
                </div>
              </div>
              <div className="p-3 bg-indigo-100 rounded-lg">
                <CheckCircle className="size-6 text-indigo-600" />
              </div>
            </div>
            <div className="text-sm text-muted-foreground mt-3">
              Last 30 days
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Payments (Left - 2 columns) */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Pending Payments</CardTitle>
                  <CardDescription>Invoices awaiting payment</CardDescription>
                </div>
                <Badge variant="secondary" className="text-base px-3 py-1">
                  {filteredPending.length} invoice(s)
                </Badge>
              </div>
              
              {/* Search */}
              <div className="relative mt-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by order number or customer..."
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y max-h-[600px] overflow-y-auto">
                {filteredPending.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <DollarSign className="size-12 mx-auto mb-3 opacity-50" />
                    <p>No pending payments</p>
                    <p className="text-sm">All invoices are paid!</p>
                  </div>
                ) : (
                  filteredPending.map((invoice, index) => {
                    const isOverdue = overdueInvoices.some(ov => ov.id === invoice.id);
                    
                    return (
                      <motion.div
                        key={invoice.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.02 }}
                        className="p-4 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">{invoice.orderNo}</span>
                              {isOverdue && (
                                <Badge variant="destructive" className="text-xs">
                                  Overdue
                                </Badge>
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {invoice.customerName}
                            </div>
                            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                              <span>Date: {invoice.date}</span>
                              <span>•</span>
                              <span>Age: {calculateAge(invoice.date)} days</span>
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="text-lg font-bold text-orange-600 mb-2">
                              PKR {invoice.total.toLocaleString()}
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleRecordPayment(invoice)}
                                className="h-8"
                              >
                                <DollarSign className="size-3 mr-1" />
                                Pay
                              </Button>
                              <div className="flex gap-1">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => handleSendReminder(invoice, 'whatsapp')}
                                  className="h-8 w-8"
                                  title="WhatsApp Reminder"
                                >
                                  <MessageCircle className="size-3" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => handleSendReminder(invoice, 'sms')}
                                  className="h-8 w-8"
                                  title="SMS Reminder"
                                >
                                  <Phone className="size-3" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => handleSendReminder(invoice, 'email')}
                                  className="h-8 w-8"
                                  title="Email Reminder"
                                >
                                  <Mail className="size-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Payments (Right - 1 column) */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Recent Collections</CardTitle>
              <CardDescription>Latest payments received</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y max-h-[600px] overflow-y-auto">
                {recentPayments.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground px-4">
                    <CheckCircle className="size-12 mx-auto mb-3 opacity-50" />
                    <p>No recent payments</p>
                  </div>
                ) : (
                  recentPayments.slice(0, 10).map((payment, index) => (
                    <motion.div
                      key={payment.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-4 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle className="size-4 text-green-600" />
                        <span className="font-medium text-sm">{payment.invoiceNo}</span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-2">
                        {payment.customerName}
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
                          {payment.method.replace('_', ' ').toUpperCase()}
                        </Badge>
                        <span className="font-medium text-sm text-green-600">
                          PKR {payment.paidAmount.toLocaleString()}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-2">
                        {payment.date} at {payment.time}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Payment Form Dialog */}
      {selectedInvoice && (
        <PaymentForm
          invoice={selectedInvoice}
          open={showPaymentForm}
          onClose={() => {
            setShowPaymentForm(false);
            setSelectedInvoice(null);
          }}
          onSubmit={handlePaymentSubmit}
        />
      )}
    </div>
  );
}

/**
 * Calculate invoice age in days
 */
function calculateAge(dateString: string): number {
  const invoiceDate = new Date(dateString.split('/').reverse().join('-'));
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - invoiceDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}
