/**
 * PHASE 6 - PAYMENT ENGINE
 * Complete payment processing and financial management
 */

import { useState } from 'react';

/**
 * Payment methods available in Pakistan
 */
export type PaymentMethod = 
  | 'cash'
  | 'card'
  | 'bank_transfer'
  | 'jazzcash'
  | 'easypaisa'
  | 'cheque'
  | 'credit';

export const PAYMENT_METHODS = {
  cash: { label: 'Cash', icon: '💵', color: 'emerald' },
  card: { label: 'Debit/Credit Card', icon: '💳', color: 'blue' },
  bank_transfer: { label: 'Bank Transfer', icon: '🏦', color: 'indigo' },
  jazzcash: { label: 'JazzCash', icon: '📱', color: 'red' },
  easypaisa: { label: 'EasyPaisa', icon: '📱', color: 'green' },
  cheque: { label: 'Cheque', icon: '📝', color: 'slate' },
  credit: { label: 'Credit/Account', icon: '💳', color: 'purple' }
};

/**
 * Payment transaction record
 */
export interface Payment {
  id: string;
  paymentNo: string;
  date: string;
  time: string;
  customerId: string;
  customerName: string;
  amount: number;
  method: PaymentMethod;
  reference?: string; // Cheque no, transaction ID, etc.
  invoiceNos: string[]; // Invoices this payment is applied to
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  notes?: string;
  receivedBy: string;
  company: 'al_noor' | 'falak';
  branch: string;
  
  // For cheque
  chequeNo?: string;
  chequeDate?: string;
  bankName?: string;
  
  // For bank transfer
  accountNo?: string;
  transactionId?: string;
  
  // For digital wallets
  mobileNo?: string;
  walletTransactionId?: string;
}

/**
 * Payment allocation to invoices
 */
export interface PaymentAllocation {
  invoiceNo: string;
  invoiceAmount: number;
  paidAmount: number;
  remainingAmount: number;
}

/**
 * Customer account statement
 */
export interface AccountStatement {
  customerId: string;
  customerName: string;
  openingBalance: number;
  totalInvoices: number;
  totalPayments: number;
  closingBalance: number;
  creditLimit: number;
  availableCredit: number;
  transactions: AccountTransaction[];
}

export interface AccountTransaction {
  id: string;
  date: string;
  type: 'invoice' | 'payment' | 'credit_note' | 'opening_balance';
  referenceNo: string;
  debit: number; // Invoices
  credit: number; // Payments
  balance: number;
  description: string;
}

/**
 * Receivables aging analysis
 */
export interface ReceivableAging {
  customerId: string;
  customerName: string;
  totalOutstanding: number;
  current: number; // 0-30 days
  days30: number; // 31-60 days
  days60: number; // 61-90 days
  days90: number; // 90+ days
  overdueAmount: number;
  oldestInvoiceDate: string;
}

/**
 * Financial summary
 */
export interface FinancialSummary {
  date: string;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  
  // Revenue
  totalSales: number;
  totalCollections: number;
  
  // Outstanding
  totalOutstanding: number;
  overdueAmount: number;
  
  // By payment method
  cashCollections: number;
  cardCollections: number;
  bankCollections: number;
  digitalWalletCollections: number;
  
  // Metrics
  collectionRate: number; // Percentage
  averageCollectionDays: number;
  
  // By price tier
  distributorSales: number;
  wholesaleSales: number;
  retailSales: number;
}

/**
 * Process payment
 */
export function processPayment(
  payment: Omit<Payment, 'id' | 'paymentNo' | 'status'>,
  allocations: PaymentAllocation[]
): { success: boolean; payment?: Payment; error?: string } {
  
  // Validate payment amount
  const totalAllocated = allocations.reduce((sum, a) => sum + a.paidAmount, 0);
  if (totalAllocated > payment.amount) {
    return {
      success: false,
      error: 'Total allocated amount exceeds payment amount'
    };
  }

  // Validate payment method requirements
  if (payment.method === 'cheque') {
    if (!payment.chequeNo || !payment.chequeDate || !payment.bankName) {
      return {
        success: false,
        error: 'Cheque number, date, and bank name are required'
      };
    }
  }

  if (payment.method === 'bank_transfer') {
    if (!payment.accountNo || !payment.transactionId) {
      return {
        success: false,
        error: 'Account number and transaction ID are required'
      };
    }
  }

  if (payment.method === 'jazzcash' || payment.method === 'easypaisa') {
    if (!payment.mobileNo || !payment.walletTransactionId) {
      return {
        success: false,
        error: 'Mobile number and transaction ID are required'
      };
    }
  }

  // Create payment record
  const processedPayment: Payment = {
    ...payment,
    id: `PAY-${Date.now()}`,
    paymentNo: generatePaymentNumber(payment.company),
    status: 'completed'
  };

  return {
    success: true,
    payment: processedPayment
  };
}

/**
 * Generate payment number
 */
function generatePaymentNumber(company: 'al_noor' | 'falak'): string {
  const prefix = company === 'al_noor' ? 'ANP' : 'FTP';
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Calculate account statement
 */
export function calculateAccountStatement(
  customerId: string,
  invoices: any[],
  payments: Payment[],
  creditLimit: number
): AccountStatement {
  const customerInvoices = invoices.filter(inv => inv.customerId === customerId);
  const customerPayments = payments.filter(pay => pay.customerId === customerId);

  const transactions: AccountTransaction[] = [];
  let runningBalance = 0;

  // Sort all transactions by date
  const allTransactions = [
    ...customerInvoices.map(inv => ({ ...inv, type: 'invoice' as const })),
    ...customerPayments.map(pay => ({ ...pay, type: 'payment' as const }))
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Build transaction list
  allTransactions.forEach(trans => {
    if (trans.type === 'invoice') {
      runningBalance += trans.total;
      transactions.push({
        id: trans.id,
        date: trans.date,
        type: 'invoice',
        referenceNo: trans.orderNo,
        debit: trans.total,
        credit: 0,
        balance: runningBalance,
        description: `Invoice ${trans.orderNo}`
      });
    } else {
      runningBalance -= trans.amount;
      transactions.push({
        id: trans.id,
        date: trans.date,
        type: 'payment',
        referenceNo: trans.paymentNo,
        debit: 0,
        credit: trans.amount,
        balance: runningBalance,
        description: `Payment via ${PAYMENT_METHODS[trans.method].label}`
      });
    }
  });

  const totalInvoices = customerInvoices.reduce((sum, inv) => sum + inv.total, 0);
  const totalPayments = customerPayments.reduce((sum, pay) => sum + pay.amount, 0);
  const closingBalance = totalInvoices - totalPayments;

  return {
    customerId,
    customerName: customerInvoices[0]?.customerName || customerPayments[0]?.customerName || '',
    openingBalance: 0,
    totalInvoices,
    totalPayments,
    closingBalance,
    creditLimit,
    availableCredit: creditLimit - closingBalance,
    transactions
  };
}

/**
 * Calculate receivables aging
 */
export function calculateReceivablesAging(
  invoices: any[],
  payments: Payment[],
  asOfDate: Date = new Date()
): ReceivableAging[] {
  const customerMap = new Map<string, ReceivableAging>();

  // Group invoices by customer
  invoices.forEach(invoice => {
    if (invoice.status === 'cancelled') return;

    const customerId = invoice.customerId;
    if (!customerMap.has(customerId)) {
      customerMap.set(customerId, {
        customerId,
        customerName: invoice.customerName,
        totalOutstanding: 0,
        current: 0,
        days30: 0,
        days60: 0,
        days90: 0,
        overdueAmount: 0,
        oldestInvoiceDate: invoice.date
      });
    }

    const aging = customerMap.get(customerId)!;

    // Calculate how much of this invoice is unpaid
    const invoicePayments = payments
      .filter(p => p.invoiceNos.includes(invoice.orderNo))
      .reduce((sum, p) => sum + p.amount, 0);
    
    const unpaidAmount = invoice.total - invoicePayments;
    if (unpaidAmount <= 0) return;

    // Calculate days outstanding
    const invoiceDate = new Date(invoice.date.split('/').reverse().join('-'));
    const daysOutstanding = Math.floor(
      (asOfDate.getTime() - invoiceDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    aging.totalOutstanding += unpaidAmount;

    if (daysOutstanding <= 30) {
      aging.current += unpaidAmount;
    } else if (daysOutstanding <= 60) {
      aging.days30 += unpaidAmount;
      aging.overdueAmount += unpaidAmount;
    } else if (daysOutstanding <= 90) {
      aging.days60 += unpaidAmount;
      aging.overdueAmount += unpaidAmount;
    } else {
      aging.days90 += unpaidAmount;
      aging.overdueAmount += unpaidAmount;
    }

    // Track oldest invoice
    if (invoiceDate < new Date(aging.oldestInvoiceDate.split('/').reverse().join('-'))) {
      aging.oldestInvoiceDate = invoice.date;
    }
  });

  return Array.from(customerMap.values())
    .filter(a => a.totalOutstanding > 0)
    .sort((a, b) => b.totalOutstanding - a.totalOutstanding);
}

/**
 * Calculate financial summary
 */
export function calculateFinancialSummary(
  invoices: any[],
  payments: Payment[],
  period: 'daily' | 'weekly' | 'monthly' | 'yearly',
  date: Date = new Date()
): FinancialSummary {
  // Filter transactions by period
  const periodInvoices = filterByPeriod(invoices, period, date);
  const periodPayments = filterByPeriod(payments, period, date);

  const totalSales = periodInvoices.reduce((sum, inv) => sum + inv.total, 0);
  const totalCollections = periodPayments.reduce((sum, pay) => sum + pay.amount, 0);

  // Calculate outstanding
  const allUnpaidInvoices = invoices.filter(inv => {
    const invoicePayments = payments
      .filter(p => p.invoiceNos.includes(inv.orderNo))
      .reduce((sum, p) => sum + p.amount, 0);
    return inv.total > invoicePayments;
  });

  const totalOutstanding = allUnpaidInvoices.reduce((sum, inv) => {
    const paid = payments
      .filter(p => p.invoiceNos.includes(inv.orderNo))
      .reduce((sum, p) => sum + p.amount, 0);
    return sum + (inv.total - paid);
  }, 0);

  // Calculate overdue (invoices > 30 days old)
  const overdueAmount = allUnpaidInvoices.reduce((sum, inv) => {
    const invoiceDate = new Date(inv.date.split('/').reverse().join('-'));
    const daysOld = Math.floor((date.getTime() - invoiceDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysOld > 30) {
      const paid = payments
        .filter(p => p.invoiceNos.includes(inv.orderNo))
        .reduce((sum, p) => sum + p.amount, 0);
      return sum + (inv.total - paid);
    }
    return sum;
  }, 0);

  // Collections by payment method
  const cashCollections = periodPayments.filter(p => p.method === 'cash').reduce((s, p) => s + p.amount, 0);
  const cardCollections = periodPayments.filter(p => p.method === 'card').reduce((s, p) => s + p.amount, 0);
  const bankCollections = periodPayments.filter(p => p.method === 'bank_transfer').reduce((s, p) => s + p.amount, 0);
  const digitalWalletCollections = periodPayments
    .filter(p => p.method === 'jazzcash' || p.method === 'easypaisa')
    .reduce((s, p) => s + p.amount, 0);

  // Sales by tier
  const distributorSales = periodInvoices.filter(i => i.priceGroup === 'distributor').reduce((s, i) => s + i.total, 0);
  const wholesaleSales = periodInvoices.filter(i => i.priceGroup === 'wholesale').reduce((s, i) => s + i.total, 0);
  const retailSales = periodInvoices.filter(i => i.priceGroup === 'retail').reduce((s, i) => s + i.total, 0);

  // Metrics
  const collectionRate = totalSales > 0 ? (totalCollections / totalSales) * 100 : 0;

  return {
    date: date.toLocaleDateString('en-GB'),
    period,
    totalSales,
    totalCollections,
    totalOutstanding,
    overdueAmount,
    cashCollections,
    cardCollections,
    bankCollections,
    digitalWalletCollections,
    collectionRate,
    averageCollectionDays: 15, // Simplified
    distributorSales,
    wholesaleSales,
    retailSales
  };
}

/**
 * Filter transactions by period
 */
function filterByPeriod(items: any[], period: string, date: Date): any[] {
  return items.filter(item => {
    const itemDate = new Date(item.date.split('/').reverse().join('-'));
    
    switch (period) {
      case 'daily':
        return itemDate.toDateString() === date.toDateString();
      
      case 'weekly':
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        return itemDate >= weekStart && itemDate <= weekEnd;
      
      case 'monthly':
        return itemDate.getMonth() === date.getMonth() && 
               itemDate.getFullYear() === date.getFullYear();
      
      case 'yearly':
        return itemDate.getFullYear() === date.getFullYear();
      
      default:
        return true;
    }
  });
}

/**
 * Payment processing hook
 */
export function usePaymentProcessor() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const process = async (
    payment: Omit<Payment, 'id' | 'paymentNo' | 'status'>,
    allocations: PaymentAllocation[]
  ): Promise<Payment | null> => {
    setIsProcessing(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      const result = processPayment(payment, allocations);
      
      if (!result.success) {
        setError(result.error || 'Payment processing failed');
        return null;
      }

      return result.payment!;
    } catch (err) {
      setError('An error occurred while processing payment');
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    process,
    isProcessing,
    error
  };
}
