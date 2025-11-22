import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  DollarSign, CheckCircle, CreditCard, Receipt, 
  AlertCircle, Printer, FileText
} from 'lucide-react';
import { useDataStore } from '../../lib/data-store';
import { usePaymentFlow, formatPKR, generatePaymentNumber } from '../../lib/integration-engine';
import { toast } from 'sonner@2.0.3';
import { Alert, AlertDescription } from '../ui/alert';

type Company = 'al_noor' | 'falak';
type PaymentMethod = 'cash' | 'bank_transfer' | 'cheque' | 'credit';

interface PaymentProcessIntegratedProps {
  company: Company;
  userId: string;
  preSelectedCustomer?: string;
  preSelectedInvoices?: string[];
  onPaymentProcessed?: (paymentId: string) => void;
}

export function PaymentProcessIntegrated({ 
  company, 
  userId,
  preSelectedCustomer,
  preSelectedInvoices,
  onPaymentProcessed 
}: PaymentProcessIntegratedProps) {
  const { customers, invoices } = useDataStore();
  const { processPayment } = usePaymentFlow();
  
  const [selectedCustomer, setSelectedCustomer] = useState<string>(preSelectedCustomer || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [amount, setAmount] = useState<string>('');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>(preSelectedInvoices || []);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Filter data by company
  const companyCustomers = customers.filter(c => c.company === company);
  const companyInvoices = invoices.filter(i => i.company === company);
  
  // Get customer's pending invoices
  const customerInvoices = selectedCustomer
    ? companyInvoices.filter(
        inv => inv.customerId === selectedCustomer && inv.status !== 'paid'
      )
    : [];
  
  // Calculate totals
  const selectedInvoiceTotal = selectedInvoices
    .map(id => customerInvoices.find(inv => inv.id === id))
    .filter(Boolean)
    .reduce((sum, inv) => sum + (inv?.amount || 0), 0);
  
  const paymentAmount = parseFloat(amount) || 0;
  const difference = paymentAmount - selectedInvoiceTotal;
  
  const handleProcessPayment = async () => {
    // Validation
    if (!selectedCustomer) {
      toast.error('Please select a customer');
      return;
    }
    
    if (paymentAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    
    if (paymentMethod === 'cheque' && !reference) {
      toast.error('Please enter cheque number');
      return;
    }
    
    if (paymentMethod === 'bank_transfer' && !reference) {
      toast.error('Please enter transaction reference');
      return;
    }
    
    setIsProcessing(true);
    
    try {
      // Process payment using integration engine
      const result = await processPayment({
        company,
        customerId: selectedCustomer,
        amount: paymentAmount,
        method: paymentMethod,
        reference: reference || undefined,
        invoiceIds: selectedInvoices.length > 0 ? selectedInvoices : undefined,
        notes: notes || undefined,
        createdBy: userId
      });
      
      if (result.success) {
        toast.success('Payment processed successfully!', {
          description: `Payment ${result.paymentId} for ${formatPKR(paymentAmount)}`,
          action: result.receiptId ? {
            label: 'Print Receipt',
            onClick: () => {
              console.log('Print receipt:', result.receiptId);
            }
          } : undefined
        });
        
        // Reset form
        setAmount('');
        setReference('');
        setNotes('');
        setSelectedInvoices([]);
        if (!preSelectedCustomer) {
          setSelectedCustomer('');
        }
        
        // Callback
        if (onPaymentProcessed && result.paymentId) {
          onPaymentProcessed(result.paymentId);
        }
      } else {
        toast.error('Failed to process payment', {
          description: result.message
        });
      }
    } catch (error) {
      toast.error('Error processing payment', {
        description: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  const selectedCustomerData = companyCustomers.find(c => c.id === selectedCustomer);
  
  const paymentMethodLabels: Record<PaymentMethod, string> = {
    cash: 'Cash',
    bank_transfer: 'Bank Transfer',
    cheque: 'Cheque',
    credit: 'Credit Note'
  };
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="size-5" />
            Process Payment
          </CardTitle>
          <CardDescription>
            Fully integrated payment processing with credit, invoices, and receipts
          </CardDescription>
        </CardHeader>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Payment Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Payment Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Payment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Customer Selection */}
              <div className="space-y-2">
                <Label>Customer *</Label>
                <Select 
                  value={selectedCustomer} 
                  onValueChange={setSelectedCustomer}
                  disabled={!!preSelectedCustomer}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {companyCustomers.map(customer => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name} ({customer.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {/* Payment Method */}
              <div className="space-y-2">
                <Label>Payment Method *</Label>
                <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">💵 Cash</SelectItem>
                    <SelectItem value="bank_transfer">🏦 Bank Transfer</SelectItem>
                    <SelectItem value="cheque">📝 Cheque</SelectItem>
                    <SelectItem value="credit">📋 Credit Note</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {/* Amount */}
              <div className="space-y-2">
                <Label>Amount (PKR) *</Label>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              </div>
              
              {/* Reference */}
              {(paymentMethod === 'cheque' || paymentMethod === 'bank_transfer') && (
                <div className="space-y-2">
                  <Label>
                    {paymentMethod === 'cheque' ? 'Cheque Number' : 'Transaction Reference'} *
                  </Label>
                  <Input
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder={paymentMethod === 'cheque' ? 'Enter cheque number' : 'Enter transaction ID'}
                  />
                </div>
              )}
              
              {/* Notes */}
              <div className="space-y-2">
                <Label>Notes</Label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add payment notes..."
                  className="w-full min-h-20 p-3 rounded-lg border resize-none"
                />
              </div>
            </CardContent>
          </Card>
          
          {/* Pending Invoices */}
          {customerInvoices.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="size-5" />
                  Apply to Invoices ({customerInvoices.length} pending)
                </CardTitle>
                <CardDescription>
                  Select invoices to apply this payment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {customerInvoices.map(invoice => {
                    const isSelected = selectedInvoices.includes(invoice.id);
                    
                    return (
                      <Card 
                        key={invoice.id}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'border-primary bg-primary/5' : ''
                        }`}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedInvoices(selectedInvoices.filter(id => id !== invoice.id));
                          } else {
                            setSelectedInvoices([...selectedInvoices, invoice.id]);
                          }
                        }}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}}
                                className="size-4"
                              />
                              <div>
                                <div className="font-medium">{invoice.invoiceNo}</div>
                                <div className="text-sm text-muted-foreground">
                                  {new Date(invoice.date).toLocaleDateString('en-GB')}
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <div className="font-medium">{formatPKR(invoice.amount)}</div>
                              <Badge variant={invoice.status === 'overdue' ? 'destructive' : 'outline'}>
                                {invoice.status}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                  
                  {selectedInvoices.length > 0 && (
                    <div className="pt-3 border-t">
                      <div className="flex justify-between font-medium">
                        <span>Selected ({selectedInvoices.length} invoices):</span>
                        <span>{formatPKR(selectedInvoiceTotal)}</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
        
        {/* Right Column - Summary & Actions */}
        <div className="space-y-6">
          {/* Customer Info */}
          {selectedCustomerData && (
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50">
              <CardHeader>
                <CardTitle className="text-lg">Customer Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-sm text-muted-foreground">Name</div>
                  <div className="font-medium">{selectedCustomerData.name}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Code</div>
                  <div className="font-medium">{selectedCustomerData.code}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Phone</div>
                  <div className="font-medium">{selectedCustomerData.phone}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Outstanding</div>
                  <div className="font-medium text-red-600">
                    {formatPKR(customerInvoices.reduce((sum, inv) => sum + inv.amount, 0))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Payment Summary */}
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CreditCard className="size-5" />
                Payment Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Amount:</span>
                <span className="font-medium">{formatPKR(paymentAmount)}</span>
              </div>
              
              {selectedInvoices.length > 0 && (
                <>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Applied to Invoices:</span>
                    <span className="font-medium">{formatPKR(selectedInvoiceTotal)}</span>
                  </div>
                  
                  <div className="pt-3 border-t flex justify-between">
                    <span className="font-bold">Difference:</span>
                    <span className={`font-bold ${difference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatPKR(Math.abs(difference))}
                      {difference >= 0 ? ' (Credit)' : ' (Shortage)'}
                    </span>
                  </div>
                </>
              )}
              
              <div className="pt-3 space-y-2">
                <Badge variant="outline" className="w-full justify-center py-2">
                  Method: {paymentMethodLabels[paymentMethod]}
                </Badge>
                {reference && (
                  <Badge variant="outline" className="w-full justify-center py-2">
                    Ref: {reference}
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
          
          {/* Warnings */}
          {difference < 0 && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription>
                Payment amount is less than selected invoices by {formatPKR(Math.abs(difference))}
              </AlertDescription>
            </Alert>
          )}
          
          {difference > 0 && selectedInvoices.length > 0 && (
            <Alert>
              <AlertCircle className="size-4" />
              <AlertDescription>
                Excess {formatPKR(difference)} will be added to customer's credit balance
              </AlertDescription>
            </Alert>
          )}
          
          {/* Actions */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <Button
                onClick={handleProcessPayment}
                disabled={isProcessing || paymentAmount <= 0 || !selectedCustomer}
                className="w-full"
                size="lg"
              >
                {isProcessing ? (
                  <>Processing...</>
                ) : (
                  <>
                    <CheckCircle className="size-5 mr-2" />
                    Process Payment
                  </>
                )}
              </Button>
              
              <div className="text-xs text-center text-muted-foreground">
                This will:
                <ul className="mt-2 space-y-1">
                  <li>• Update credit balance</li>
                  <li>• Mark invoices as paid</li>
                  <li>• Generate receipt</li>
                  <li>• Send notifications</li>
                  <li>• Update analytics</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
