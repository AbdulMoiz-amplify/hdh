import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { 
  DollarSign, CreditCard, Building2, Smartphone, 
  FileText, Calendar, Loader2, CheckCircle, X
} from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PaymentMethod, PAYMENT_METHODS, PaymentAllocation, usePaymentProcessor } from '../../lib/payment-engine';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { toast } from 'sonner@2.0.3';

interface PaymentFormProps {
  customerId: string;
  customerName: string;
  outstandingInvoices: {
    orderNo: string;
    date: string;
    total: number;
    paid: number;
    remaining: number;
  }[];
  onSuccess?: (paymentNo: string) => void;
  onCancel?: () => void;
  company: 'al_noor' | 'falak';
}

export function PaymentForm({
  customerId,
  customerName,
  outstandingInvoices,
  onSuccess,
  onCancel,
  company
}: PaymentFormProps) {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  
  // Method-specific fields
  const [chequeNo, setChequeNo] = useState('');
  const [chequeDate, setChequeDate] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [mobileNo, setMobileNo] = useState('');
  const [walletTransactionId, setWalletTransactionId] = useState('');

  const [allocations, setAllocations] = useState<PaymentAllocation[]>(
    outstandingInvoices.map(inv => ({
      invoiceNo: inv.orderNo,
      invoiceAmount: inv.total,
      paidAmount: 0,
      remainingAmount: inv.remaining
    }))
  );

  const { process, isProcessing, error } = usePaymentProcessor();

  const totalAllocated = allocations.reduce((sum, a) => sum + a.paidAmount, 0);
  const unallocated = parseFloat(amount || '0') - totalAllocated;

  const handleAutoAllocate = () => {
    const paymentAmount = parseFloat(amount || '0');
    let remaining = paymentAmount;

    const newAllocations = allocations.map(alloc => {
      if (remaining <= 0) return { ...alloc, paidAmount: 0 };

      const toAllocate = Math.min(remaining, alloc.remainingAmount);
      remaining -= toAllocate;

      return {
        ...alloc,
        paidAmount: toAllocate
      };
    });

    setAllocations(newAllocations);
  };

  const handleAllocationChange = (index: number, value: string) => {
    const numValue = parseFloat(value || '0');
    const invoice = allocations[index];

    if (numValue > invoice.remainingAmount) {
      toast.error('Cannot allocate more than remaining amount');
      return;
    }

    const newAllocations = [...allocations];
    newAllocations[index].paidAmount = numValue;
    setAllocations(newAllocations);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const paymentAmount = parseFloat(amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      toast.error('Please enter a valid payment amount');
      return;
    }

    if (totalAllocated > paymentAmount) {
      toast.error('Total allocated cannot exceed payment amount');
      return;
    }

    const now = new Date();
    const payment = {
      date: now.toLocaleDateString('en-GB'),
      time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      customerId,
      customerName,
      amount: paymentAmount,
      method,
      reference: reference || undefined,
      invoiceNos: allocations.filter(a => a.paidAmount > 0).map(a => a.invoiceNo),
      notes: notes || undefined,
      receivedBy: 'Current User', // From auth context
      company,
      branch: 'Main Branch',
      
      // Method-specific
      ...(method === 'cheque' && { chequeNo, chequeDate, bankName }),
      ...(method === 'bank_transfer' && { accountNo, transactionId }),
      ...((method === 'jazzcash' || method === 'easypaisa') && { mobileNo, walletTransactionId })
    };

    const result = await process(payment, allocations.filter(a => a.paidAmount > 0));

    if (result) {
      toast.success(`Payment ${result.paymentNo} recorded successfully!`);
      onSuccess?.(result.paymentNo);
    } else if (error) {
      toast.error(error);
    }
  };

  const getMethodIcon = (m: PaymentMethod) => {
    switch (m) {
      case 'cash': return DollarSign;
      case 'card': return CreditCard;
      case 'bank_transfer': return Building2;
      case 'jazzcash':
      case 'easypaisa': return Smartphone;
      case 'cheque': return FileText;
      default: return CreditCard;
    }
  };

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <form onSubmit={handleSubmit}>
      <Card className="border-t-4 border-t-emerald-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Record Payment</CardTitle>
              <CardDescription>
                Customer: {customerName}
              </CardDescription>
            </div>
            <Badge variant="outline" className={`bg-gradient-to-r ${gradientColor} text-white border-0`}>
              Phase 6
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Payment Amount */}
          <div>
            <Label htmlFor="amount">Payment Amount (PKR) *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="text-xl h-14 mt-2"
              required
            />
          </div>

          {/* Payment Method */}
          <div>
            <Label className="mb-3 block">Payment Method *</Label>
            <RadioGroup value={method} onValueChange={(v) => setMethod(v as PaymentMethod)}>
              <div className="grid grid-cols-2 gap-3">
                {(Object.keys(PAYMENT_METHODS) as PaymentMethod[]).map((m) => {
                  const info = PAYMENT_METHODS[m];
                  const Icon = getMethodIcon(m);
                  
                  return (
                    <motion.div
                      key={m}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <label
                        className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-all ${
                          method === m
                            ? 'border-emerald-600 bg-emerald-50 shadow-sm'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <RadioGroupItem value={m} />
                        <Icon className={`size-5 text-${info.color}-600`} />
                        <div className="flex-1">
                          <div className="font-medium text-sm">{info.label}</div>
                        </div>
                      </label>
                    </motion.div>
                  );
                })}
              </div>
            </RadioGroup>
          </div>

          {/* Method-specific fields */}
          <AnimatePresence mode="wait">
            {method === 'cheque' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 p-4 bg-slate-50 rounded-lg"
              >
                <h4 className="font-medium flex items-center gap-2">
                  <FileText className="size-4" />
                  Cheque Details
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="chequeNo">Cheque No *</Label>
                    <Input
                      id="chequeNo"
                      value={chequeNo}
                      onChange={(e) => setChequeNo(e.target.value)}
                      placeholder="123456"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="chequeDate">Cheque Date *</Label>
                    <Input
                      id="chequeDate"
                      type="date"
                      value={chequeDate}
                      onChange={(e) => setChequeDate(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="bankName">Bank Name *</Label>
                  <Input
                    id="bankName"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="e.g., HBL, UBL, MCB"
                    required
                  />
                </div>
              </motion.div>
            )}

            {method === 'bank_transfer' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 p-4 bg-slate-50 rounded-lg"
              >
                <h4 className="font-medium flex items-center gap-2">
                  <Building2 className="size-4" />
                  Bank Transfer Details
                </h4>
                <div>
                  <Label htmlFor="accountNo">Account No *</Label>
                  <Input
                    id="accountNo"
                    value={accountNo}
                    onChange={(e) => setAccountNo(e.target.value)}
                    placeholder="PK12XXXX..."
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="transactionId">Transaction ID *</Label>
                  <Input
                    id="transactionId"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="TXN123456"
                    required
                  />
                </div>
              </motion.div>
            )}

            {(method === 'jazzcash' || method === 'easypaisa') && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 p-4 bg-slate-50 rounded-lg"
              >
                <h4 className="font-medium flex items-center gap-2">
                  <Smartphone className="size-4" />
                  {PAYMENT_METHODS[method].label} Details
                </h4>
                <div>
                  <Label htmlFor="mobileNo">Mobile No *</Label>
                  <Input
                    id="mobileNo"
                    value={mobileNo}
                    onChange={(e) => setMobileNo(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="walletTransactionId">Transaction ID *</Label>
                  <Input
                    id="walletTransactionId"
                    value={walletTransactionId}
                    onChange={(e) => setWalletTransactionId(e.target.value)}
                    placeholder="JAZZ123456 or EP123456"
                    required
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Payment Allocation */}
          {outstandingInvoices.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label>Payment Allocation</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAutoAllocate}
                  disabled={!amount}
                >
                  Auto Allocate
                </Button>
              </div>

              <Card>
                <CardContent className="p-0">
                  <div className="divide-y max-h-60 overflow-y-auto">
                    {allocations.map((alloc, index) => (
                      <div key={alloc.invoiceNo} className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <div className="font-medium">{alloc.invoiceNo}</div>
                            <div className="text-sm text-muted-foreground">
                              Total: PKR {alloc.invoiceAmount.toLocaleString()} • 
                              Remaining: PKR {alloc.remainingAmount.toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <Input
                          type="number"
                          step="0.01"
                          value={alloc.paidAmount || ''}
                          onChange={(e) => handleAllocationChange(index, e.target.value)}
                          placeholder="0.00"
                          max={alloc.remainingAmount}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                <div className="flex justify-between text-sm mb-1">
                  <span>Total Payment:</span>
                  <span className="font-medium">PKR {parseFloat(amount || '0').toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Allocated:</span>
                  <span className="font-medium text-emerald-600">PKR {totalAllocated.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Unallocated:</span>
                  <span className={`font-medium ${unallocated < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                    PKR {unallocated.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any additional notes..."
              rows={3}
              className="mt-2"
            />
          </div>

          {/* Error message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
              <X className="size-5" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={isProcessing || !amount}
              className="flex-1 h-12"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="size-5 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle className="size-5 mr-2" />
                  Record Payment
                </>
              )}
            </Button>
            
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isProcessing}
                className="h-12"
              >
                Cancel
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
