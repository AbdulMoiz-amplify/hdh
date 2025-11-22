// ============================================================================
// PHASE 1 ENHANCEMENT UTILITIES
// Stock Alerts, Credit Warnings, Invoice Generation, Reports
// ============================================================================

import { Product, StockItem, Customer, Order, POSTransaction } from './data-store';

// ============================================================================
// 1. STOCK ALERTS & NOTIFICATIONS
// ============================================================================

export type AlertSeverity = 'critical' | 'warning' | 'info';
export type AlertType = 'stock' | 'credit' | 'order' | 'payment' | 'system';

export interface StockAlert {
  id: string;
  productId: string;
  productName: string;
  warehouse: string;
  currentStock: number;
  minLevel: number;
  severity: AlertSeverity;
  message: string;
  timestamp: string;
}

export interface CreditAlert {
  id: string;
  customerId: string;
  customerName: string;
  creditLimit: number;
  currentBalance: number;
  availableCredit: number;
  utilizationPercent: number;
  severity: AlertSeverity;
  message: string;
}

export const getStockAlerts = (
  products: Product[],
  stock: StockItem[]
): StockAlert[] => {
  const alerts: StockAlert[] = [];

  stock.forEach(item => {
    const product = products.find(p => p.id === item.productId);
    if (!product) return;

    const availableStock = item.quantity - item.reserved;

    // Critical: Out of stock
    if (availableStock <= 0) {
      alerts.push({
        id: `alert-${item.productId}-${item.warehouse}`,
        productId: item.productId,
        productName: product.name,
        warehouse: item.warehouse,
        currentStock: availableStock,
        minLevel: item.minLevel,
        severity: 'critical',
        message: `OUT OF STOCK - ${product.name} in ${item.warehouse}`,
        timestamp: new Date().toISOString(),
      });
    }
    // Warning: Below minimum level
    else if (availableStock < item.minLevel) {
      alerts.push({
        id: `alert-${item.productId}-${item.warehouse}`,
        productId: item.productId,
        productName: product.name,
        warehouse: item.warehouse,
        currentStock: availableStock,
        minLevel: item.minLevel,
        severity: 'warning',
        message: `LOW STOCK - ${product.name} in ${item.warehouse}: ${availableStock} units (Min: ${item.minLevel})`,
        timestamp: new Date().toISOString(),
      });
    }
    // Info: Approaching minimum
    else if (availableStock < item.minLevel * 1.2) {
      alerts.push({
        id: `alert-${item.productId}-${item.warehouse}`,
        productId: item.productId,
        productName: product.name,
        warehouse: item.warehouse,
        currentStock: availableStock,
        minLevel: item.minLevel,
        severity: 'info',
        message: `APPROACHING LOW - ${product.name} in ${item.warehouse}: ${availableStock} units`,
        timestamp: new Date().toISOString(),
      });
    }
  });

  return alerts;
};

export const getCreditAlerts = (customers: Customer[]): CreditAlert[] => {
  const alerts: CreditAlert[] = [];

  customers.forEach(customer => {
    if (customer.creditLimit <= 0 || !customer.active) return;

    const availableCredit = customer.creditLimit - customer.balance;
    const utilizationPercent = (customer.balance / customer.creditLimit) * 100;

    // Critical: Exceeded or at limit
    if (utilizationPercent >= 100) {
      alerts.push({
        id: `credit-${customer.id}`,
        customerId: customer.id,
        customerName: customer.name,
        creditLimit: customer.creditLimit,
        currentBalance: customer.balance,
        availableCredit: availableCredit,
        utilizationPercent: utilizationPercent,
        severity: 'critical',
        message: `${customer.name} has EXCEEDED credit limit (${utilizationPercent.toFixed(0)}% used)`,
      });
    }
    // Warning: 80-99% utilized
    else if (utilizationPercent >= 80) {
      alerts.push({
        id: `credit-${customer.id}`,
        customerId: customer.id,
        customerName: customer.name,
        creditLimit: customer.creditLimit,
        currentBalance: customer.balance,
        availableCredit: availableCredit,
        utilizationPercent: utilizationPercent,
        severity: 'warning',
        message: `${customer.name} approaching credit limit (${utilizationPercent.toFixed(0)}% used)`,
      });
    }
    // Info: 60-79% utilized
    else if (utilizationPercent >= 60) {
      alerts.push({
        id: `credit-${customer.id}`,
        customerId: customer.id,
        customerName: customer.name,
        creditLimit: customer.creditLimit,
        currentBalance: customer.balance,
        availableCredit: availableCredit,
        utilizationPercent: utilizationPercent,
        severity: 'info',
        message: `${customer.name} using ${utilizationPercent.toFixed(0)}% of credit limit`,
      });
    }
  });

  return alerts;
};

// ============================================================================
// 2. CREDIT LIMIT UTILITIES
// ============================================================================

export const getCreditUtilizationColor = (percent: number): string => {
  if (percent >= 100) return 'text-red-600 bg-red-50 border-red-200';
  if (percent >= 80) return 'text-orange-600 bg-orange-50 border-orange-200';
  if (percent >= 60) return 'text-amber-600 bg-amber-50 border-amber-200';
  return 'text-green-600 bg-green-50 border-green-200';
};

export const getCreditUtilizationLabel = (percent: number): string => {
  if (percent >= 100) return 'LIMIT EXCEEDED';
  if (percent >= 80) return 'CRITICAL';
  if (percent >= 60) return 'WARNING';
  return 'GOOD';
};

export const canPlaceOrder = (
  customer: Customer,
  orderTotal: number,
  allowAdminOverride: boolean = false
): { allowed: boolean; reason?: string } => {
  // No credit limit means cash customer - always allowed
  if (customer.creditLimit <= 0) {
    return { allowed: true };
  }

  const availableCredit = customer.creditLimit - customer.balance;
  
  if (orderTotal > availableCredit) {
    if (allowAdminOverride) {
      return { 
        allowed: true, 
        reason: 'Order exceeds credit limit but admin override allowed' 
      };
    }
    return { 
      allowed: false, 
      reason: `Insufficient credit. Available: PKR ${availableCredit.toLocaleString()}, Required: PKR ${orderTotal.toLocaleString()}` 
    };
  }

  return { allowed: true };
};

// ============================================================================
// 3. INVOICE / RECEIPT GENERATION
// ============================================================================

export interface InvoiceData {
  invoiceNo: string;
  date: string;
  time: string;
  company: 'al_noor' | 'falak';
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  items: Array<{
    name: string;
    code: string;
    quantity: number;
    price: number;
    discount: number;
    tax: number;
    total: number;
  }>;
  subtotal: number;
  totalDiscount: number;
  totalTax: number;
  total: number;
  payment: string;
  amountPaid: number;
  change: number;
  notes?: string;
  cashier?: string;
}

export const generateInvoiceHTML = (invoice: InvoiceData): string => {
  const companyInfo = invoice.company === 'al_noor' 
    ? {
        name: 'Al Noor Traders',
        tagline: 'Distribution • Wholesale • Retail',
        address: 'Karachi, Pakistan',
        phone: '+92-300-XXXXXXX',
        ntn: 'NTN: XXXXXXX-X',
      }
    : {
        name: 'Falak Traders',
        tagline: 'Premium Beverages Distribution',
        address: 'Karachi, Pakistan',
        phone: '+92-321-XXXXXXX',
        ntn: 'NTN: XXXXXXX-X',
      };

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; }
    .invoice { max-width: 800px; margin: 0 auto; border: 2px solid #333; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
    .company-name { font-size: 32px; font-weight: bold; margin-bottom: 5px; }
    .tagline { font-size: 14px; opacity: 0.9; }
    .info-section { padding: 20px; background: #f8f9fa; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .info-block { }
    .info-label { font-size: 11px; color: #666; text-transform: uppercase; margin-bottom: 4px; }
    .info-value { font-size: 14px; font-weight: 600; color: #333; }
    .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .items-table th { background: #f1f1f1; padding: 12px; text-align: left; font-size: 12px; border-bottom: 2px solid #ddd; }
    .items-table td { padding: 10px 12px; border-bottom: 1px solid #eee; font-size: 13px; }
    .items-table tr:hover { background: #f9f9f9; }
    .text-right { text-align: right; }
    .totals { padding: 20px; background: #f8f9fa; }
    .total-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
    .total-row.grand { font-size: 18px; font-weight: bold; color: #667eea; border-top: 2px solid #ddd; padding-top: 12px; margin-top: 8px; }
    .footer { padding: 20px; text-align: center; background: #f1f1f1; font-size: 12px; color: #666; }
    .notes { padding: 15px 20px; background: #fff9e6; border-left: 4px solid #ffc107; margin: 20px; }
    @media print {
      body { padding: 0; }
      .invoice { border: none; }
    }
  </style>
</head>
<body>
  <div class="invoice">
    <!-- Header -->
    <div class="header">
      <div class="company-name">${companyInfo.name}</div>
      <div class="tagline">${companyInfo.tagline}</div>
      <div style="margin-top: 10px; font-size: 12px;">${companyInfo.address} • ${companyInfo.phone}</div>
      <div style="font-size: 11px; margin-top: 5px;">${companyInfo.ntn}</div>
    </div>

    <!-- Invoice Info -->
    <div class="info-section">
      <div class="info-grid">
        <div class="info-block">
          <div class="info-label">Invoice Number</div>
          <div class="info-value">${invoice.invoiceNo}</div>
        </div>
        <div class="info-block">
          <div class="info-label">Date & Time</div>
          <div class="info-value">${invoice.date} ${invoice.time}</div>
        </div>
        <div class="info-block">
          <div class="info-label">Customer</div>
          <div class="info-value">${invoice.customerName}</div>
          <div style="font-size: 12px; color: #666; margin-top: 2px;">${invoice.customerPhone}</div>
          ${invoice.customerAddress ? `<div style="font-size: 12px; color: #666;">${invoice.customerAddress}</div>` : ''}
        </div>
        <div class="info-block">
          <div class="info-label">Payment Method</div>
          <div class="info-value" style="text-transform: capitalize;">${invoice.payment}</div>
          ${invoice.cashier ? `<div style="font-size: 12px; color: #666; margin-top: 2px;">Cashier: ${invoice.cashier}</div>` : ''}
        </div>
      </div>
    </div>

    <!-- Items Table -->
    <table class="items-table">
      <thead>
        <tr>
          <th>Item</th>
          <th class="text-right">Qty</th>
          <th class="text-right">Price</th>
          <th class="text-right">Disc.</th>
          <th class="text-right">Tax</th>
          <th class="text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        ${invoice.items.map(item => `
          <tr>
            <td>
              <div style="font-weight: 600;">${item.name}</div>
              <div style="font-size: 11px; color: #666;">${item.code}</div>
            </td>
            <td class="text-right">${item.quantity}</td>
            <td class="text-right">PKR ${item.price.toLocaleString()}</td>
            <td class="text-right">${item.discount > 0 ? 'PKR ' + item.discount.toLocaleString() : '-'}</td>
            <td class="text-right">${item.tax > 0 ? 'PKR ' + item.tax.toLocaleString() : '-'}</td>
            <td class="text-right" style="font-weight: 600;">PKR ${item.total.toLocaleString()}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    <!-- Totals -->
    <div class="totals">
      <div class="total-row">
        <span>Subtotal</span>
        <span>PKR ${invoice.subtotal.toLocaleString()}</span>
      </div>
      ${invoice.totalDiscount > 0 ? `
        <div class="total-row" style="color: #28a745;">
          <span>Total Discount</span>
          <span>- PKR ${invoice.totalDiscount.toLocaleString()}</span>
        </div>
      ` : ''}
      ${invoice.totalTax > 0 ? `
        <div class="total-row">
          <span>Total Tax</span>
          <span>PKR ${invoice.totalTax.toLocaleString()}</span>
        </div>
      ` : ''}
      <div class="total-row grand">
        <span>TOTAL AMOUNT</span>
        <span>PKR ${invoice.total.toLocaleString()}</span>
      </div>
      ${invoice.payment === 'cash' ? `
        <div class="total-row" style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #ddd;">
          <span>Amount Paid</span>
          <span>PKR ${invoice.amountPaid.toLocaleString()}</span>
        </div>
        <div class="total-row">
          <span>Change</span>
          <span>PKR ${invoice.change.toLocaleString()}</span>
        </div>
      ` : ''}
    </div>

    ${invoice.notes ? `
      <div class="notes">
        <strong>Notes:</strong> ${invoice.notes}
      </div>
    ` : ''}

    <!-- Footer -->
    <div class="footer">
      <div style="margin-bottom: 8px;">Thank you for your business!</div>
      <div>This is a computer-generated invoice and does not require a signature.</div>
      <div style="margin-top: 8px; font-size: 10px;">Powered by DMS - Distribution Management System</div>
    </div>
  </div>
</body>
</html>
  `;
};

// ============================================================================
// 4. BASIC REPORTS GENERATION
// ============================================================================

export interface SalesReportData {
  period: string;
  totalSales: number;
  totalOrders: number;
  totalCustomers: number;
  averageOrderValue: number;
  byBusinessType: {
    distributor: { sales: number; orders: number };
    wholesaler: { sales: number; orders: number };
    retailer: { sales: number; orders: number };
  };
  topProducts: Array<{
    productId: string;
    productName: string;
    quantitySold: number;
    revenue: number;
  }>;
  topCustomers: Array<{
    customerId: string;
    customerName: string;
    orderCount: number;
    totalSpent: number;
  }>;
}

export const generateSalesReport = (
  orders: Order[],
  posTransactions: POSTransaction[],
  products: Product[],
  customers: Customer[],
  startDate?: string,
  endDate?: string
): SalesReportData => {
  // Combine orders and POS transactions
  const allTransactions = [
    ...orders.map(o => ({
      date: o.date,
      total: o.total,
      customerId: o.customerId,
      items: o.items,
    })),
    ...posTransactions.map(t => ({
      date: t.date,
      total: t.total,
      customerId: t.customerId,
      items: t.items,
    })),
  ];

  // Filter by date if provided
  let filteredTransactions = allTransactions;
  if (startDate || endDate) {
    filteredTransactions = allTransactions.filter(t => {
      if (startDate && t.date < startDate) return false;
      if (endDate && t.date > endDate) return false;
      return true;
    });
  }

  // Calculate totals
  const totalSales = filteredTransactions.reduce((sum, t) => sum + t.total, 0);
  const totalOrders = filteredTransactions.length;
  const uniqueCustomers = new Set(filteredTransactions.map(t => t.customerId)).size;
  const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

  // Sales by business type
  const byBusinessType = {
    distributor: { sales: 0, orders: 0 },
    wholesaler: { sales: 0, orders: 0 },
    retailer: { sales: 0, orders: 0 },
  };

  filteredTransactions.forEach(t => {
    const customer = customers.find(c => c.id === t.customerId);
    if (customer && customer.businessType !== 'walk-in') {
      byBusinessType[customer.businessType].sales += t.total;
      byBusinessType[customer.businessType].orders += 1;
    }
  });

  // Top products
  const productSales: Record<string, { quantity: number; revenue: number }> = {};
  filteredTransactions.forEach(t => {
    t.items.forEach(item => {
      if (!productSales[item.productId]) {
        productSales[item.productId] = { quantity: 0, revenue: 0 };
      }
      productSales[item.productId].quantity += item.quantity;
      productSales[item.productId].revenue += item.total;
    });
  });

  const topProducts = Object.entries(productSales)
    .map(([productId, data]) => {
      const product = products.find(p => p.id === productId);
      return {
        productId,
        productName: product?.name || 'Unknown',
        quantitySold: data.quantity,
        revenue: data.revenue,
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  // Top customers
  const customerSpending: Record<string, { orders: number; total: number }> = {};
  filteredTransactions.forEach(t => {
    if (!customerSpending[t.customerId]) {
      customerSpending[t.customerId] = { orders: 0, total: 0 };
    }
    customerSpending[t.customerId].orders += 1;
    customerSpending[t.customerId].total += t.total;
  });

  const topCustomers = Object.entries(customerSpending)
    .map(([customerId, data]) => {
      const customer = customers.find(c => c.id === customerId);
      return {
        customerId,
        customerName: customer?.name || 'Unknown',
        orderCount: data.orders,
        totalSpent: data.total,
      };
    })
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 10);

  return {
    period: startDate && endDate ? `${startDate} to ${endDate}` : 'All Time',
    totalSales,
    totalOrders,
    totalCustomers: uniqueCustomers,
    averageOrderValue,
    byBusinessType,
    topProducts,
    topCustomers,
  };
};

export interface StockReportData {
  totalProducts: number;
  totalStockValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  byWarehouse: Record<string, {
    totalItems: number;
    stockValue: number;
    lowStock: number;
    outOfStock: number;
  }>;
  itemDetails: Array<{
    productId: string;
    productName: string;
    warehouse: string;
    quantity: number;
    reserved: number;
    available: number;
    minLevel: number;
    value: number;
    status: 'good' | 'low' | 'out';
  }>;
}

export const generateStockReport = (
  products: Product[],
  stock: StockItem[]
): StockReportData => {
  const byWarehouse: Record<string, any> = {};
  const itemDetails: any[] = [];

  let totalStockValue = 0;
  let lowStockItems = 0;
  let outOfStockItems = 0;

  stock.forEach(item => {
    const product = products.find(p => p.id === item.productId);
    if (!product) return;

    const available = item.quantity - item.reserved;
    const value = available * product.retailPrice;
    totalStockValue += value;

    let status: 'good' | 'low' | 'out' = 'good';
    if (available <= 0) {
      status = 'out';
      outOfStockItems++;
    } else if (available < item.minLevel) {
      status = 'low';
      lowStockItems++;
    }

    // By warehouse
    if (!byWarehouse[item.warehouse]) {
      byWarehouse[item.warehouse] = {
        totalItems: 0,
        stockValue: 0,
        lowStock: 0,
        outOfStock: 0,
      };
    }
    byWarehouse[item.warehouse].totalItems++;
    byWarehouse[item.warehouse].stockValue += value;
    if (status === 'low') byWarehouse[item.warehouse].lowStock++;
    if (status === 'out') byWarehouse[item.warehouse].outOfStock++;

    itemDetails.push({
      productId: item.productId,
      productName: product.name,
      warehouse: item.warehouse,
      quantity: item.quantity,
      reserved: item.reserved,
      available,
      minLevel: item.minLevel,
      value,
      status,
    });
  });

  return {
    totalProducts: products.length,
    totalStockValue,
    lowStockItems,
    outOfStockItems,
    byWarehouse,
    itemDetails: itemDetails.sort((a, b) => b.value - a.value),
  };
};
