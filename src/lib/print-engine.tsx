/**
 * PHASE 8 - PRINT ENGINE
 * Professional document printing and PDF generation
 */

import { Order, Invoice, Payment, Customer, Product } from './data-store';

/**
 * Document types
 */
export type DocumentType = 
  | 'invoice' 
  | 'receipt' 
  | 'delivery_note' 
  | 'quotation' 
  | 'purchase_order'
  | 'account_statement'
  | 'stock_report';

/**
 * Print format
 */
export type PrintFormat = 'a4' | 'a5' | 'thermal' | 'letter';

/**
 * Print orientation
 */
export type PrintOrientation = 'portrait' | 'landscape';

/**
 * Company info for documents
 */
export interface CompanyInfo {
  name: string;
  tagline?: string;
  address: string;
  phone: string;
  email?: string;
  website?: string;
  ntn?: string; // National Tax Number (Pakistan)
  strn?: string; // Sales Tax Registration Number (Pakistan)
  logo?: string;
}

export const COMPANY_INFO = {
  al_noor: {
    name: 'Al Noor Traders',
    tagline: 'Your Trusted Distribution Partner',
    address: 'Shop #45, Main Market, Johar Town, Lahore, Pakistan',
    phone: '+92-42-35123456',
    email: 'info@alnoortraders.pk',
    website: 'www.alnoortraders.pk',
    ntn: '1234567-8',
    strn: '3210987654321'
  },
  falak: {
    name: 'Falak Traders',
    tagline: 'Premium Beverage Distribution',
    address: 'Plot #12, Industrial Area, Karachi, Pakistan',
    phone: '+92-21-34567890',
    email: 'contact@falaktraders.pk',
    website: 'www.falaktraders.pk',
    ntn: '9876543-2',
    strn: '1234567890123'
  }
} as const;

/**
 * Invoice data for printing
 */
export interface InvoiceDocument {
  type: 'invoice';
  invoice: Invoice;
  customer: Customer;
  items: Array<{
    product: Product;
    quantity: number;
    rate: number;
    amount: number;
  }>;
  company: 'al_noor' | 'falak';
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  notes?: string;
}

/**
 * Receipt data for printing
 */
export interface ReceiptDocument {
  type: 'receipt';
  payment: Payment;
  customer: Customer;
  invoices?: Invoice[];
  company: 'al_noor' | 'falak';
  amountInWords: string;
}

/**
 * Delivery note data
 */
export interface DeliveryNoteDocument {
  type: 'delivery_note';
  order: Order;
  customer: Customer;
  items: Array<{
    product: Product;
    quantity: number;
  }>;
  company: 'al_noor' | 'falak';
  deliveryDate: string;
  driverName?: string;
  vehicleNumber?: string;
}

/**
 * Convert number to words (for Pakistani Rupees)
 */
export function numberToWords(num: number): string {
  if (num === 0) return 'Zero';
  
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  
  const convertLessThanThousand = (n: number): string => {
    if (n === 0) return '';
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) {
      const remainder = n % 10;
      return tens[Math.floor(n / 10)] + (remainder > 0 ? ' ' + ones[remainder] : '');
    }
    const remainder = n % 100;
    return ones[Math.floor(n / 100)] + ' Hundred' + (remainder > 0 ? ' ' + convertLessThanThousand(remainder) : '');
  };
  
  const convertNumber = (n: number): string => {
    if (n === 0) return 'Zero';
    
    // Handle crores (10 million)
    if (n >= 10000000) {
      const crores = Math.floor(n / 10000000);
      const remainder = n % 10000000;
      return convertLessThanThousand(crores) + ' Crore' + (remainder > 0 ? ' ' + convertNumber(remainder) : '');
    }
    
    // Handle lakhs (100 thousand)
    if (n >= 100000) {
      const lakhs = Math.floor(n / 100000);
      const remainder = n % 100000;
      return convertLessThanThousand(lakhs) + ' Lakh' + (remainder > 0 ? ' ' + convertNumber(remainder) : '');
    }
    
    // Handle thousands
    if (n >= 1000) {
      const thousands = Math.floor(n / 1000);
      const remainder = n % 1000;
      return convertLessThanThousand(thousands) + ' Thousand' + (remainder > 0 ? ' ' + convertLessThanThousand(remainder) : '');
    }
    
    return convertLessThanThousand(n);
  };
  
  const rupees = Math.floor(num);
  const paisa = Math.round((num - rupees) * 100);
  
  let result = convertNumber(rupees) + ' Rupee' + (rupees !== 1 ? 's' : '');
  
  if (paisa > 0) {
    result += ' and ' + convertNumber(paisa) + ' Paisa';
  }
  
  return result + ' Only';
}

/**
 * Format currency for Pakistan
 */
export function formatCurrency(amount: number): string {
  return 'PKR ' + amount.toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/**
 * Format date for Pakistan (DD/MM/YYYY)
 */
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-GB');
}

/**
 * Generate invoice HTML for printing
 */
export function generateInvoiceHTML(doc: InvoiceDocument): string {
  const company = COMPANY_INFO[doc.company];
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Invoice - ${doc.invoice.invoiceNo}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Arial', sans-serif; 
      padding: 20mm;
      font-size: 11pt;
      line-height: 1.5;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none; }
    }
    .header { 
      border-bottom: 3px solid #333; 
      padding-bottom: 10px; 
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .company-info { flex: 1; }
    .company-name { 
      font-size: 24pt; 
      font-weight: bold; 
      color: #333;
      margin-bottom: 5px;
    }
    .company-tagline { 
      font-size: 10pt; 
      color: #666; 
      font-style: italic;
      margin-bottom: 10px;
    }
    .company-details { font-size: 9pt; color: #666; }
    .document-title {
      text-align: right;
      font-size: 28pt;
      font-weight: bold;
      color: #333;
    }
    .document-info { 
      background: #f5f5f5; 
      padding: 15px; 
      margin: 20px 0;
      border-radius: 5px;
    }
    .info-row { 
      display: flex; 
      justify-content: space-between; 
      margin-bottom: 8px;
    }
    .info-label { font-weight: bold; color: #333; }
    .customer-section {
      margin: 20px 0;
      padding: 15px;
      border: 1px solid #ddd;
      border-radius: 5px;
    }
    .customer-title { 
      font-weight: bold; 
      margin-bottom: 10px;
      font-size: 12pt;
      color: #333;
    }
    table { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 20px 0;
    }
    th { 
      background: #333; 
      color: white; 
      padding: 12px 8px;
      text-align: left;
      font-weight: bold;
    }
    td { 
      padding: 10px 8px; 
      border-bottom: 1px solid #ddd;
    }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
    .totals-section { 
      margin-top: 30px;
      display: flex;
      justify-content: flex-end;
    }
    .totals-table { 
      width: 300px;
      border: 2px solid #333;
    }
    .totals-table td { 
      padding: 10px;
      border-bottom: 1px solid #ddd;
    }
    .total-row { 
      background: #f5f5f5; 
      font-weight: bold;
      font-size: 13pt;
    }
    .total-row td { border-bottom: none; }
    .amount-words {
      margin: 20px 0;
      padding: 15px;
      background: #f9f9f9;
      border-left: 4px solid #333;
      font-style: italic;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #ddd;
      text-align: center;
      font-size: 9pt;
      color: #666;
    }
    .notes {
      margin: 20px 0;
      padding: 15px;
      background: #fffdf0;
      border-left: 4px solid #ffc107;
    }
    .signature-section {
      margin-top: 50px;
      display: flex;
      justify-content: space-between;
    }
    .signature-box {
      width: 200px;
      text-align: center;
    }
    .signature-line {
      border-top: 1px solid #333;
      margin-top: 60px;
      padding-top: 10px;
      font-size: 10pt;
    }
  </style>
</head>
<body>
  <!-- Header -->
  <div class="header">
    <div class="company-info">
      <div class="company-name">${company.name}</div>
      ${company.tagline ? `<div class="company-tagline">${company.tagline}</div>` : ''}
      <div class="company-details">
        ${company.address}<br>
        Phone: ${company.phone} | Email: ${company.email || ''}<br>
        ${company.ntn ? `NTN: ${company.ntn} | ` : ''}${company.strn ? `STRN: ${company.strn}` : ''}
      </div>
    </div>
    <div class="document-title">INVOICE</div>
  </div>

  <!-- Document Info -->
  <div class="document-info">
    <div class="info-row">
      <div><span class="info-label">Invoice No:</span> ${doc.invoice.invoiceNo}</div>
      <div><span class="info-label">Date:</span> ${formatDate(doc.invoice.date)}</div>
    </div>
    <div class="info-row">
      <div><span class="info-label">Due Date:</span> ${formatDate(doc.invoice.dueDate)}</div>
      <div><span class="info-label">Payment Terms:</span> ${doc.invoice.paymentTerms || 'N/A'}</div>
    </div>
  </div>

  <!-- Customer Info -->
  <div class="customer-section">
    <div class="customer-title">Bill To:</div>
    <strong>${doc.customer.name}</strong><br>
    ${doc.customer.address || 'N/A'}<br>
    Phone: ${doc.customer.phone}<br>
    ${doc.customer.ntn ? `NTN: ${doc.customer.ntn}` : ''}
  </div>

  <!-- Items Table -->
  <table>
    <thead>
      <tr>
        <th style="width: 40px;">#</th>
        <th>Description</th>
        <th class="text-center" style="width: 80px;">Qty</th>
        <th class="text-right" style="width: 120px;">Rate</th>
        <th class="text-right" style="width: 120px;">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${doc.items.map((item, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>
            <strong>${item.product.name}</strong><br>
            <span style="font-size: 9pt; color: #666;">${item.product.sku}</span>
          </td>
          <td class="text-center">${item.quantity}</td>
          <td class="text-right">${formatCurrency(item.rate)}</td>
          <td class="text-right">${formatCurrency(item.amount)}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <!-- Totals -->
  <div class="totals-section">
    <table class="totals-table">
      <tr>
        <td>Subtotal:</td>
        <td class="text-right">${formatCurrency(doc.subtotal)}</td>
      </tr>
      ${doc.discount > 0 ? `
      <tr>
        <td>Discount:</td>
        <td class="text-right">(${formatCurrency(doc.discount)})</td>
      </tr>
      ` : ''}
      ${doc.tax > 0 ? `
      <tr>
        <td>Tax (${Math.round((doc.tax / doc.subtotal) * 100)}%):</td>
        <td class="text-right">${formatCurrency(doc.tax)}</td>
      </tr>
      ` : ''}
      <tr class="total-row">
        <td>Total:</td>
        <td class="text-right">${formatCurrency(doc.total)}</td>
      </tr>
    </table>
  </div>

  <!-- Amount in Words -->
  <div class="amount-words">
    <strong>Amount in Words:</strong> ${numberToWords(doc.total)}
  </div>

  ${doc.notes ? `
  <!-- Notes -->
  <div class="notes">
    <strong>Notes:</strong><br>
    ${doc.notes}
  </div>
  ` : ''}

  <!-- Signature Section -->
  <div class="signature-section">
    <div class="signature-box">
      <div class="signature-line">Customer Signature</div>
    </div>
    <div class="signature-box">
      <div class="signature-line">Authorized Signature</div>
    </div>
  </div>

  <!-- Footer -->
  <div class="footer">
    Thank you for your business!<br>
    This is a computer-generated invoice and does not require a signature.
  </div>
</body>
</html>
  `;
}

/**
 * Generate receipt HTML for printing
 */
export function generateReceiptHTML(doc: ReceiptDocument): string {
  const company = COMPANY_INFO[doc.company];
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Receipt - ${doc.payment.paymentNo}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Arial', sans-serif; 
      padding: 20mm;
      font-size: 11pt;
      line-height: 1.5;
    }
    @media print {
      body { padding: 0; }
    }
    .header { 
      border-bottom: 3px solid #333; 
      padding-bottom: 10px; 
      margin-bottom: 20px;
      text-align: center;
    }
    .company-name { 
      font-size: 24pt; 
      font-weight: bold; 
      color: #333;
      margin-bottom: 5px;
    }
    .company-tagline { 
      font-size: 10pt; 
      color: #666; 
      font-style: italic;
      margin-bottom: 10px;
    }
    .company-details { font-size: 9pt; color: #666; }
    .document-title {
      text-align: center;
      font-size: 28pt;
      font-weight: bold;
      color: #333;
      margin: 20px 0;
      padding: 20px;
      background: #f5f5f5;
      border-radius: 10px;
    }
    .receipt-info {
      display: flex;
      justify-content: space-between;
      margin: 20px 0;
      padding: 20px;
      background: #f9f9f9;
      border-radius: 5px;
    }
    .info-group { flex: 1; }
    .info-label { 
      font-weight: bold; 
      color: #666;
      font-size: 9pt;
      text-transform: uppercase;
      margin-bottom: 5px;
    }
    .info-value { 
      font-size: 12pt;
      color: #333;
      margin-bottom: 15px;
    }
    .amount-box {
      margin: 30px 0;
      padding: 30px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 10px;
      text-align: center;
    }
    .amount-label {
      font-size: 12pt;
      margin-bottom: 10px;
      opacity: 0.9;
    }
    .amount-value {
      font-size: 36pt;
      font-weight: bold;
      margin-bottom: 10px;
    }
    .amount-words {
      font-size: 11pt;
      opacity: 0.95;
      font-style: italic;
    }
    .payment-details {
      margin: 20px 0;
      padding: 20px;
      border: 2px solid #ddd;
      border-radius: 5px;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #eee;
    }
    .detail-row:last-child {
      border-bottom: none;
    }
    .detail-label { 
      font-weight: bold; 
      color: #666;
    }
    .detail-value { 
      color: #333;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #ddd;
      text-align: center;
      font-size: 9pt;
      color: #666;
    }
    .stamp-section {
      margin-top: 50px;
      display: flex;
      justify-content: space-between;
    }
    .stamp-box {
      width: 200px;
      text-align: center;
    }
    .stamp-line {
      border-top: 1px solid #333;
      margin-top: 60px;
      padding-top: 10px;
      font-size: 10pt;
    }
  </style>
</head>
<body>
  <!-- Header -->
  <div class="header">
    <div class="company-name">${company.name}</div>
    ${company.tagline ? `<div class="company-tagline">${company.tagline}</div>` : ''}
    <div class="company-details">
      ${company.address}<br>
      Phone: ${company.phone} | Email: ${company.email || ''}
    </div>
  </div>

  <!-- Title -->
  <div class="document-title">PAYMENT RECEIPT</div>

  <!-- Receipt Info -->
  <div class="receipt-info">
    <div class="info-group">
      <div class="info-label">Receipt No</div>
      <div class="info-value">${doc.payment.paymentNo}</div>
      
      <div class="info-label">Date</div>
      <div class="info-value">${formatDate(doc.payment.date)}</div>
    </div>
    
    <div class="info-group">
      <div class="info-label">Received From</div>
      <div class="info-value">${doc.customer.name}</div>
      
      <div class="info-label">Payment Method</div>
      <div class="info-value">${doc.payment.method}</div>
    </div>
  </div>

  <!-- Amount Box -->
  <div class="amount-box">
    <div class="amount-label">Amount Received</div>
    <div class="amount-value">${formatCurrency(doc.payment.amount)}</div>
    <div class="amount-words">${doc.amountInWords}</div>
  </div>

  <!-- Payment Details -->
  <div class="payment-details">
    <div class="detail-row">
      <span class="detail-label">Customer:</span>
      <span class="detail-value">${doc.customer.name}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Payment Method:</span>
      <span class="detail-value">${doc.payment.method}</span>
    </div>
    ${doc.payment.reference ? `
    <div class="detail-row">
      <span class="detail-label">Reference:</span>
      <span class="detail-value">${doc.payment.reference}</span>
    </div>
    ` : ''}
    <div class="detail-row">
      <span class="detail-label">Amount:</span>
      <span class="detail-value">${formatCurrency(doc.payment.amount)}</span>
    </div>
    ${doc.payment.notes ? `
    <div class="detail-row">
      <span class="detail-label">Notes:</span>
      <span class="detail-value">${doc.payment.notes}</span>
    </div>
    ` : ''}
  </div>

  <!-- Stamp Section -->
  <div class="stamp-section">
    <div class="stamp-box">
      <div class="stamp-line">Received By</div>
    </div>
    <div class="stamp-box">
      <div class="stamp-line">Company Stamp</div>
    </div>
  </div>

  <!-- Footer -->
  <div class="footer">
    Thank you for your payment!<br>
    This is a computer-generated receipt and does not require a signature.
  </div>
</body>
</html>
  `;
}

/**
 * Print document
 */
export function printDocument(html: string): void {
  const printWindow = window.open('', '_blank');
  
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    
    // Wait for content to load then print
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
  }
}

/**
 * Download as PDF (simulation)
 */
export function downloadAsPDF(html: string, filename: string): void {
  // In production, use a library like jsPDF or html2pdf.js
  // For now, we'll use print to PDF browser feature
  const printWindow = window.open('', '_blank');
  
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.document.title = filename;
    
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
  }
}

/**
 * Print preview
 */
export function showPrintPreview(html: string): void {
  const previewWindow = window.open('', '_blank');
  
  if (previewWindow) {
    previewWindow.document.write(html);
    previewWindow.document.close();
  }
}
