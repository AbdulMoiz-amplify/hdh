import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useState } from 'react';
import { 
  DollarSign, FileText, TrendingUp, CreditCard,
  Users, Plus, Sparkles
} from 'lucide-react';
import { PaymentForm } from './PaymentForm';
import { AccountStatement } from './AccountStatement';
import { ReceivablesAging } from './ReceivablesAging';
import { FinancialDashboard } from './FinancialDashboard';
import { PaymentProcessIntegrated } from './PaymentProcessIntegrated';
import { useDataStore } from '../../lib/data-store';
import { 
  calculateAccountStatement, 
  calculateReceivablesAging, 
  calculateFinancialSummary,
  Payment 
} from '../../lib/payment-engine';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

type Company = 'al_noor' | 'falak';

interface FinanceDemoProps {
  company: Company;
  userId?: string;
}

export function FinanceDemo({ company, userId }: FinanceDemoProps) {
  const { orders, customers } = useDataStore();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'integrated' | 'payments' | 'statements' | 'aging'>('dashboard');
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);

  // Mock payments for demo
  const mockPayments: Payment[] = [
    {
      id: 'PAY-1',
      paymentNo: 'ANP-1732099200000-001',
      date: '19/11/2024',
      time: '10:30 AM',
      customerId: 'CUST-001',
      customerName: 'Ahmed Traders',
      amount: 50000,
      method: 'cash',
      invoiceNos: ['ORD-001'],
      status: 'completed',
      receivedBy: 'Finance Manager',
      company: 'al_noor',
      branch: 'Main Branch'
    },
    {
      id: 'PAY-2',
      paymentNo: 'ANP-1732099200000-002',
      date: '19/11/2024',
      time: '02:15 PM',
      customerId: 'CUST-002',
      customerName: 'Karachi Store',
      amount: 75000,
      method: 'bank_transfer',
      invoiceNos: ['ORD-002'],
      status: 'completed',
      receivedBy: 'Finance Manager',
      company: 'al_noor',
      branch: 'Main Branch',
      accountNo: 'PK12HABB0012345678',
      transactionId: 'TXN123456'
    },
    {
      id: 'PAY-3',
      paymentNo: 'ANP-1732099200000-003',
      date: '19/11/2024',
      time: '04:45 PM',
      customerId: 'CUST-003',
      customerName: 'Lahore Wholesale',
      amount: 30000,
      method: 'jazzcash',
      invoiceNos: ['ORD-003'],
      status: 'completed',
      receivedBy: 'Finance Manager',
      company: 'al_noor',
      branch: 'Main Branch',
      mobileNo: '0300-1234567',
      walletTransactionId: 'JAZZ789012'
    }
  ];

  // Filter company data
  const companyOrders = orders.filter(o => o.company === company);
  const companyCustomers = customers.filter(c => c.company === company);

  // Calculate financial data
  const financialSummary = calculateFinancialSummary(
    companyOrders,
    mockPayments.filter(p => p.company === company),
    'daily'
  );

  const receivablesAging = calculateReceivablesAging(
    companyOrders,
    mockPayments.filter(p => p.company === company)
  );

  // Get customer with outstanding invoices for payment form
  const customerForPayment = selectedCustomer 
    ? companyCustomers.find(c => c.id === selectedCustomer)
    : companyCustomers[0];

  const outstandingInvoices = customerForPayment
    ? companyOrders
        .filter(o => o.customerId === customerForPayment.id && o.status === 'pending')
        .map(o => ({
          orderNo: o.orderNo,
          date: o.date,
          total: o.total,
          paid: 0,
          remaining: o.total
        }))
    : [];

  // Get account statement for selected customer
  const accountStatement = customerForPayment
    ? calculateAccountStatement(
        customerForPayment.id,
        companyOrders,
        mockPayments.filter(p => p.company === company),
        customerForPayment.creditLimit
      )
    : null;

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-t-4 border-t-emerald-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Finance & Payments</CardTitle>
              <CardDescription>
                Complete financial management system with Pakistan payment methods
              </CardDescription>
            </div>
            <Badge variant="outline" className={`bg-gradient-to-r ${gradientColor} text-white border-0`}>
              Phase 6
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Tab Navigation */}
      <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex gap-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
            { id: 'integrated', label: 'Integrated Payment Process', icon: CreditCard },
            { id: 'payments', label: 'Payments', icon: CreditCard },
            { id: 'statements', label: 'Statements', icon: FileText },
            { id: 'aging', label: 'Aging Report', icon: DollarSign }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <TabsTrigger key={tab.id} value={tab.id}>
                <Icon className="size-4 mr-2" />
                {tab.label}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      {/* Content */}
      <TabsContent value="dashboard">
        <FinancialDashboard
          summary={financialSummary}
          company={company}
        />
      </TabsContent>

      <TabsContent value="integrated">
        <PaymentProcessIntegrated
          company={company}
          userId={userId || 'admin-1'}
          onPaymentProcessed={(paymentId) => {
            console.log('Payment processed:', paymentId);
          }}
        />
      </TabsContent>

      <TabsContent value="payments">
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium">Payment Records</h3>
              <p className="text-sm text-muted-foreground">
                {mockPayments.length} payments recorded today
              </p>
            </div>
            <Button onClick={() => setShowPaymentForm(true)}>
              <Plus className="size-4 mr-2" />
              Record Payment
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {mockPayments.map((payment) => (
                  <div key={payment.id} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="font-medium">{payment.paymentNo}</div>
                          <Badge variant="outline" className="bg-emerald-100 text-emerald-700">
                            {payment.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {payment.customerName} • {payment.date} {payment.time}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Method: {payment.method === 'cash' ? '💵 Cash' : 
                                   payment.method === 'card' ? '💳 Card' :
                                   payment.method === 'bank_transfer' ? '🏦 Bank Transfer' :
                                   payment.method === 'jazzcash' ? '📱 JazzCash' :
                                   payment.method === 'easypaisa' ? '📱 EasyPaisa' : payment.method}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-emerald-600">
                          PKR {payment.amount.toLocaleString()}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {payment.invoiceNos.length} invoice(s)
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="statements">
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium">Customer Accounts</h3>
              <p className="text-sm text-muted-foreground">
                Select a customer to view account statement
              </p>
            </div>
            <div className="flex gap-2">
              {companyCustomers.slice(0, 3).map((customer) => (
                <Button
                  key={customer.id}
                  variant={selectedCustomer === customer.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCustomer(customer.id)}
                >
                  {customer.name}
                </Button>
              ))}
            </div>
          </div>

          {accountStatement && (
            <AccountStatement
              customerId={customerForPayment!.id}
              statement={accountStatement}
              company={company}
              onExport={() => console.log('Export statement')}
              onPrint={() => console.log('Print statement')}
              onEmail={() => console.log('Email statement')}
            />
          )}
        </div>
      </TabsContent>

      <TabsContent value="aging">
        <ReceivablesAging
          agingData={receivablesAging}
          company={company}
          onExport={() => console.log('Export aging report')}
        />
      </TabsContent>

      {/* Payment Form Dialog */}
      <Dialog open={showPaymentForm} onOpenChange={setShowPaymentForm}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Record New Payment</DialogTitle>
          </DialogHeader>
          {customerForPayment && (
            <PaymentForm
              customerId={customerForPayment.id}
              customerName={customerForPayment.name}
              outstandingInvoices={outstandingInvoices}
              onSuccess={(paymentNo) => {
                console.log('Payment recorded:', paymentNo);
                setShowPaymentForm(false);
              }}
              onCancel={() => setShowPaymentForm(false)}
              company={company}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}