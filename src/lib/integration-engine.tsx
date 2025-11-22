/**
 * INTEGRATION ENGINE
 * Connects all 8 phases into a cohesive system
 * Ensures data flows properly between modules
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toast } from 'sonner@2.0.3';

// ============================================================================
// TYPES
// ============================================================================

type Company = 'al_noor' | 'falak';
type PriceTier = 'distribution' | 'wholesale' | 'retail';
type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
type InvoiceStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';
type PaymentMethod = 'cash' | 'bank_transfer' | 'cheque' | 'credit';

// ============================================================================
// INTEGRATION STATE
// ============================================================================

interface IntegrationState {
  // System state
  isInitialized: boolean;
  lastSyncTime: string | null;
  
  // Business rules
  allowNegativeStock: boolean;
  enforceCreditLimits: boolean;
  autoGenerateInvoices: boolean;
  sendNotifications: boolean;
  
  // Actions
  initialize: () => void;
  
  // Order flow (Phase 1, 3, 4, 7, 8)
  createOrder: (order: OrderCreateRequest) => Promise<OrderCreateResponse>;
  confirmOrder: (orderId: string) => Promise<void>;
  cancelOrder: (orderId: string, reason: string) => Promise<void>;
  
  // Payment flow (Phase 6, 7, 8)
  processPayment: (payment: PaymentRequest) => Promise<PaymentResponse>;
  
  // Stock flow (Phase 1, 2)
  updateStock: (updates: StockUpdate[]) => Promise<void>;
  checkStock: (productId: string, quantity: number) => boolean;
  
  // Credit flow (Phase 1, 6)
  checkCredit: (customerId: string, amount: number) => CreditCheckResult;
  updateCreditBalance: (customerId: string, amount: number, type: 'debit' | 'credit') => void;
  
  // Pricing flow (Phase 3)
  calculatePrice: (productId: string, quantity: number, tier: PriceTier) => number;
  applyDiscount: (amount: number, discountPercent: number) => number;
  
  // Notification flow (Phase 7)
  sendOrderNotification: (orderId: string, type: 'created' | 'confirmed' | 'shipped' | 'delivered') => void;
  sendPaymentNotification: (paymentId: string) => void;
  sendStockAlert: (productId: string, level: number) => void;
  
  // Printing flow (Phase 8)
  printInvoice: (invoiceId: string) => void;
  printReceipt: (paymentId: string) => void;
  
  // Search & Export (Phase 5)
  searchGlobal: (query: string) => any[];
  exportData: (module: string, format: 'csv' | 'excel' | 'pdf') => void;
  
  // Analytics (Phase 2)
  refreshAnalytics: () => void;
  getMetrics: () => any;
}

// ============================================================================
// REQUEST/RESPONSE TYPES
// ============================================================================

interface OrderCreateRequest {
  company: Company;
  customerId: string;
  items: Array<{
    productId: string;
    quantity: number;
    priceTier: PriceTier;
  }>;
  notes?: string;
  createdBy: string;
}

interface OrderCreateResponse {
  success: boolean;
  orderId?: string;
  invoiceId?: string;
  message: string;
  warnings?: string[];
  stockUpdates?: Array<{ productId: string; newLevel: number }>;
}

interface PaymentRequest {
  company: Company;
  customerId: string;
  amount: number;
  method: PaymentMethod;
  reference?: string;
  invoiceIds?: string[];
  notes?: string;
  createdBy: string;
}

interface PaymentResponse {
  success: boolean;
  paymentId?: string;
  receiptId?: string;
  message: string;
  updatedInvoices?: string[];
}

interface StockUpdate {
  productId: string;
  quantity: number;
  type: 'add' | 'remove';
  reason: string;
  warehouseId?: string;
}

interface CreditCheckResult {
  allowed: boolean;
  currentBalance: number;
  creditLimit: number;
  availableCredit: number;
  message: string;
}

// ============================================================================
// INTEGRATION STORE
// ============================================================================

export const useIntegration = create<IntegrationState>()(
  persist(
    (set, get) => ({
      // Initial state
      isInitialized: false,
      lastSyncTime: null,
      allowNegativeStock: false,
      enforceCreditLimits: true,
      autoGenerateInvoices: true,
      sendNotifications: true,

      // ========================================================================
      // INITIALIZATION
      // ========================================================================
      
      initialize: () => {
        console.log('🚀 Integration Engine Initialized');
        set({
          isInitialized: true,
          lastSyncTime: new Date().toISOString()
        });
        
        toast.success('System initialized successfully!');
      },

      // ========================================================================
      // ORDER FLOW - Integrates Phases 1, 3, 4, 7, 8
      // ========================================================================
      
      createOrder: async (request: OrderCreateRequest): Promise<OrderCreateResponse> => {
        const state = get();
        const warnings: string[] = [];
        
        console.log('📦 Creating order...', request);
        
        // Step 1: Calculate total and check credit (Phase 1, 3)
        let total = 0;
        const stockUpdates: Array<{ productId: string; newLevel: number }> = [];
        
        for (const item of request.items) {
          // Calculate price with tier (Phase 3)
          const price = state.calculatePrice(item.productId, item.quantity, item.priceTier);
          total += price;
          
          // Check stock (Phase 1)
          const hasStock = state.checkStock(item.productId, item.quantity);
          if (!hasStock && !state.allowNegativeStock) {
            return {
              success: false,
              message: `Insufficient stock for product ${item.productId}`,
              warnings
            };
          } else if (!hasStock) {
            warnings.push(`Product ${item.productId} will go negative`);
          }
        }
        
        // Step 2: Check credit limit (Phase 1, 6)
        if (state.enforceCreditLimits) {
          const creditCheck = state.checkCredit(request.customerId, total);
          if (!creditCheck.allowed) {
            return {
              success: false,
              message: creditCheck.message,
              warnings
            };
          }
        }
        
        // Step 3: Create order
        const orderId = `ORD-${Date.now()}`;
        
        // Step 4: Update stock (Phase 1)
        const stockUpdatesList: StockUpdate[] = request.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          type: 'remove' as const,
          reason: `Order ${orderId}`
        }));
        
        await state.updateStock(stockUpdatesList);
        
        // Step 5: Update credit balance (Phase 6)
        state.updateCreditBalance(request.customerId, total, 'debit');
        
        // Step 6: Generate invoice (Phase 1, 8)
        let invoiceId: string | undefined;
        if (state.autoGenerateInvoices) {
          invoiceId = `INV-${Date.now()}`;
          console.log('📄 Invoice generated:', invoiceId);
        }
        
        // Step 7: Send notifications (Phase 7)
        if (state.sendNotifications) {
          setTimeout(() => {
            state.sendOrderNotification(orderId, 'created');
          }, 100);
        }
        
        // Step 8: Update analytics (Phase 2)
        setTimeout(() => {
          state.refreshAnalytics();
        }, 200);
        
        toast.success('Order created successfully!', {
          description: `Order ${orderId} created with ${request.items.length} items`
        });
        
        return {
          success: true,
          orderId,
          invoiceId,
          message: 'Order created successfully',
          warnings: warnings.length > 0 ? warnings : undefined,
          stockUpdates
        };
      },

      confirmOrder: async (orderId: string) => {
        const state = get();
        
        console.log('✅ Confirming order:', orderId);
        
        // Send notification (Phase 7)
        if (state.sendNotifications) {
          state.sendOrderNotification(orderId, 'confirmed');
        }
        
        // Update analytics (Phase 2)
        state.refreshAnalytics();
        
        toast.success('Order confirmed!');
      },

      cancelOrder: async (orderId: string, reason: string) => {
        console.log('❌ Cancelling order:', orderId, reason);
        
        // TODO: Restore stock
        // TODO: Restore credit
        // TODO: Cancel invoice
        // TODO: Send notification
        
        toast.error('Order cancelled', { description: reason });
      },

      // ========================================================================
      // PAYMENT FLOW - Integrates Phases 6, 7, 8
      // ========================================================================
      
      processPayment: async (request: PaymentRequest): Promise<PaymentResponse> => {
        const state = get();
        
        console.log('💰 Processing payment...', request);
        
        // Step 1: Create payment record
        const paymentId = `PAY-${Date.now()}`;
        
        // Step 2: Update credit balance (Phase 6)
        state.updateCreditBalance(request.customerId, request.amount, 'credit');
        
        // Step 3: Update invoice status (Phase 1)
        // TODO: Mark invoices as paid
        
        // Step 4: Generate receipt (Phase 8)
        const receiptId = `REC-${Date.now()}`;
        console.log('🧾 Receipt generated:', receiptId);
        
        // Step 5: Send notification (Phase 7)
        if (state.sendNotifications) {
          setTimeout(() => {
            state.sendPaymentNotification(paymentId);
          }, 100);
        }
        
        // Step 6: Update analytics (Phase 2)
        setTimeout(() => {
          state.refreshAnalytics();
        }, 200);
        
        toast.success('Payment processed!', {
          description: `PKR ${request.amount.toLocaleString()} received via ${request.method}`
        });
        
        return {
          success: true,
          paymentId,
          receiptId,
          message: 'Payment processed successfully',
          updatedInvoices: request.invoiceIds
        };
      },

      // ========================================================================
      // STOCK MANAGEMENT - Integrates Phases 1, 2
      // ========================================================================
      
      updateStock: async (updates: StockUpdate[]) => {
        console.log('📦 Updating stock:', updates);
        
        const state = get();
        
        // TODO: Update stock in data store
        
        // Check for low stock and send alerts (Phase 7)
        for (const update of updates) {
          // Simulate stock check
          const currentLevel = Math.floor(Math.random() * 100);
          if (currentLevel < 20 && state.sendNotifications) {
            state.sendStockAlert(update.productId, currentLevel);
          }
        }
        
        // Update analytics (Phase 2)
        state.refreshAnalytics();
      },

      checkStock: (productId: string, quantity: number): boolean => {
        // TODO: Implement actual stock check from data store
        // For now, simulate
        const currentStock = Math.floor(Math.random() * 100) + 50;
        return currentStock >= quantity;
      },

      // ========================================================================
      // CREDIT MANAGEMENT - Integrates Phases 1, 6
      // ========================================================================
      
      checkCredit: (customerId: string, amount: number): CreditCheckResult => {
        // TODO: Get actual customer data
        // For now, simulate
        const creditLimit = 500000; // PKR 500k
        const currentBalance = Math.floor(Math.random() * 200000); // PKR 0-200k
        const availableCredit = creditLimit - currentBalance;
        const allowed = availableCredit >= amount;
        
        return {
          allowed,
          currentBalance,
          creditLimit,
          availableCredit,
          message: allowed 
            ? 'Credit check passed'
            : `Insufficient credit. Available: PKR ${availableCredit.toLocaleString()}, Required: PKR ${amount.toLocaleString()}`
        };
      },

      updateCreditBalance: (customerId: string, amount: number, type: 'debit' | 'credit') => {
        console.log(`💳 ${type === 'debit' ? 'Debit' : 'Credit'} ${customerId}: PKR ${amount.toLocaleString()}`);
        
        // TODO: Update in data store
        
        toast.info(`Credit ${type === 'debit' ? 'used' : 'restored'}`, {
          description: `PKR ${amount.toLocaleString()}`
        });
      },

      // ========================================================================
      // PRICING ENGINE - Phase 3
      // ========================================================================
      
      calculatePrice: (productId: string, quantity: number, tier: PriceTier): number => {
        // TODO: Get actual product pricing
        // For now, simulate with tier multipliers
        const basePrice = 1000; // PKR 1000
        
        const tierMultipliers = {
          distribution: 0.85, // 15% discount
          wholesale: 0.90,    // 10% discount
          retail: 1.00        // No discount
        };
        
        const unitPrice = basePrice * tierMultipliers[tier];
        
        // Volume discount (Phase 3)
        let volumeDiscount = 1.0;
        if (quantity >= 100) volumeDiscount = 0.95; // 5% for 100+
        else if (quantity >= 50) volumeDiscount = 0.97; // 3% for 50+
        else if (quantity >= 20) volumeDiscount = 0.98; // 2% for 20+
        
        return Math.round(unitPrice * quantity * volumeDiscount);
      },

      applyDiscount: (amount: number, discountPercent: number): number => {
        return Math.round(amount * (1 - discountPercent / 100));
      },

      // ========================================================================
      // NOTIFICATIONS - Phase 7
      // ========================================================================
      
      sendOrderNotification: (orderId: string, type: 'created' | 'confirmed' | 'shipped' | 'delivered') => {
        const messages = {
          created: '📦 New order created',
          confirmed: '✅ Order confirmed',
          shipped: '🚚 Order shipped',
          delivered: '✨ Order delivered'
        };
        
        console.log(`📱 Sending notification: ${messages[type]} - ${orderId}`);
        
        toast.info(messages[type], {
          description: `Order ${orderId}`
        });
      },

      sendPaymentNotification: (paymentId: string) => {
        console.log(`📱 Sending payment notification: ${paymentId}`);
        
        toast.success('💰 Payment received', {
          description: `Payment ${paymentId}`
        });
      },

      sendStockAlert: (productId: string, level: number) => {
        console.log(`⚠️ Low stock alert: ${productId} - ${level} units`);
        
        toast.warning('Low stock alert!', {
          description: `Product ${productId}: ${level} units remaining`
        });
      },

      // ========================================================================
      // PRINTING - Phase 8
      // ========================================================================
      
      printInvoice: (invoiceId: string) => {
        console.log(`🖨️ Printing invoice: ${invoiceId}`);
        toast.info('Opening print preview...');
      },

      printReceipt: (paymentId: string) => {
        console.log(`🖨️ Printing receipt: ${paymentId}`);
        toast.info('Opening print preview...');
      },

      // ========================================================================
      // SEARCH & EXPORT - Phase 5
      // ========================================================================
      
      searchGlobal: (query: string) => {
        console.log(`🔍 Global search: ${query}`);
        // TODO: Search across all modules
        return [];
      },

      exportData: (module: string, format: 'csv' | 'excel' | 'pdf') => {
        console.log(`📤 Exporting ${module} as ${format}`);
        toast.success('Export started', {
          description: `Exporting ${module} data as ${format.toUpperCase()}`
        });
      },

      // ========================================================================
      // ANALYTICS - Phase 2
      // ========================================================================
      
      refreshAnalytics: () => {
        console.log('📊 Refreshing analytics...');
        // TODO: Recalculate all metrics
        
        set({
          lastSyncTime: new Date().toISOString()
        });
      },

      getMetrics: () => {
        // TODO: Return actual metrics from data store
        return {
          totalOrders: 150,
          totalRevenue: 2500000,
          pendingPayments: 350000,
          lowStockItems: 5
        };
      }
    }),
    {
      name: 'integration-store'
    }
  )
);

// ============================================================================
// HOOKS FOR EASY ACCESS
// ============================================================================

export function useOrderFlow() {
  const createOrder = useIntegration(state => state.createOrder);
  const confirmOrder = useIntegration(state => state.confirmOrder);
  const cancelOrder = useIntegration(state => state.cancelOrder);
  
  return { createOrder, confirmOrder, cancelOrder };
}

export function usePaymentFlow() {
  const processPayment = useIntegration(state => state.processPayment);
  
  return { processPayment };
}

export function useStockFlow() {
  const updateStock = useIntegration(state => state.updateStock);
  const checkStock = useIntegration(state => state.checkStock);
  
  return { updateStock, checkStock };
}

export function useCreditFlow() {
  const checkCredit = useIntegration(state => state.checkCredit);
  const updateCreditBalance = useIntegration(state => state.updateCreditBalance);
  
  return { checkCredit, updateCreditBalance };
}

export function usePricingFlow() {
  const calculatePrice = useIntegration(state => state.calculatePrice);
  const applyDiscount = useIntegration(state => state.applyDiscount);
  
  return { calculatePrice, applyDiscount };
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

export function formatPKR(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function formatDatePK(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-GB'); // DD/MM/YYYY
}

export function generateOrderNumber(company: Company): string {
  const prefix = company === 'al_noor' ? 'AN' : 'FK';
  const timestamp = Date.now().toString().slice(-8);
  return `${prefix}-ORD-${timestamp}`;
}

export function generateInvoiceNumber(company: Company): string {
  const prefix = company === 'al_noor' ? 'AN' : 'FK';
  const timestamp = Date.now().toString().slice(-8);
  return `${prefix}-INV-${timestamp}`;
}

export function generatePaymentNumber(company: Company): string {
  const prefix = company === 'al_noor' ? 'AN' : 'FK';
  const timestamp = Date.now().toString().slice(-8);
  return `${prefix}-PAY-${timestamp}`;
}
