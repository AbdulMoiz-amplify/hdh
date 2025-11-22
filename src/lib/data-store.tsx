import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { toast } from 'sonner@2.0.3';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export type Company = 'al_noor' | 'falak';
export type PriceTier = 'retail' | 'wholesale' | 'distribution';
export type CustomerBusinessType = 'retailer' | 'wholesaler' | 'distributor' | 'walk-in';
export type UserRole = 'admin' | 'executive' | 'order_booker' | 'delivery_boy' | 'shopkeeper' | 'finance';

export interface Product {
  id: string;
  name: string;
  code: string;
  category: string;
  company: Company;
  barcode?: string;
  retailPrice: number;
  wholesalePrice: number;
  distributionPrice: number;
  tax: number;
  image?: string;
  unit: string;
  description?: string;
  brand?: string;
  active: boolean;
}

export interface StockItem {
  productId: string;
  warehouse: string;
  branch: string;
  company: Company;
  quantity: number;
  reserved: number;
  minLevel: number;
  maxLevel: number;
  location?: string;
  lastUpdated: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  type: 'walk-in' | 'registered';
  businessType: CustomerBusinessType; // Retailer, Wholesaler, Distributor, Walk-in
  priceGroup: PriceTier; // Auto-set based on businessType
  company: Company;
  creditLimit: number;
  balance: number;
  route?: string;
  active: boolean;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productCode: string;
  quantity: number;
  price: number;
  discount: number;
  tax: number;
  total: number;
  note?: string;
}

export interface Order {
  id: string;
  orderNo: string;
  date: string;
  time: string;
  company: Company;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  payment: 'cash' | 'credit' | 'card' | 'cheque';
  paymentStatus: 'pending' | 'partial' | 'paid';
  createdBy: string;
  warehouse: string;
  branch: string;
  notes?: string;
}

export interface POSTransaction {
  id: string;
  transactionNo: string;
  date: string;
  time: string;
  company: Company;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  amountPaid: number;
  change: number;
  payment: 'cash' | 'card' | 'credit' | 'split';
  paymentSplits?: Array<{ method: string; amount: number }>;
  status: 'completed' | 'refunded' | 'void';
  cashier: string;
  branch: string;
  printCount: number;
  notes?: string;
}

export interface StockTransfer {
  id: string;
  transferNo: string;
  date: string;
  company: Company;
  fromWarehouse: string;
  toWarehouse: string;
  items: Array<{ productId: string; productName: string; quantity: number }>;
  status: 'pending' | 'in_transit' | 'completed' | 'cancelled';
  createdBy: string;
  approvedBy?: string;
  notes?: string;
}

export interface StockAdjustment {
  id: string;
  adjustmentNo: string;
  date: string;
  company: Company;
  warehouse: string;
  productId: string;
  productName: string;
  quantityChange: number;
  reason: 'damage' | 'expiry' | 'found' | 'theft' | 'correction' | 'other';
  notes?: string;
  createdBy: string;
  approvedBy?: string;
}

// ============================================================================
// INITIAL DATA
// ============================================================================

const INITIAL_PRODUCTS: Product[] = [
  // Al Noor Products
  { id: 'P001', name: 'Tapal Tea 900g', code: 'AN-001', category: 'Beverages', company: 'al_noor', barcode: '8961234567890', retailPrice: 850, wholesalePrice: 820, distributionPrice: 750, tax: 5, unit: 'Pack', brand: 'Tapal', active: true },
  { id: 'P002', name: 'National Salt 800g', code: 'AN-002', category: 'Spices', company: 'al_noor', barcode: '8961234567891', retailPrice: 45, wholesalePrice: 42, distributionPrice: 38, tax: 5, unit: 'Pack', brand: 'National', active: true },
  { id: 'P003', name: 'Dalda Cooking Oil 1L', code: 'AN-003', category: 'Oils', company: 'al_noor', barcode: '8961234567892', retailPrice: 680, wholesalePrice: 650, distributionPrice: 620, tax: 5, unit: 'Bottle', brand: 'Dalda', active: true },
  { id: 'P004', name: 'Rice Basmati 5kg', code: 'AN-004', category: 'Rice', company: 'al_noor', barcode: '8961234567894', retailPrice: 950, wholesalePrice: 900, distributionPrice: 850, tax: 5, unit: 'Bag', brand: 'Super', active: true },
  { id: 'P005', name: 'Dalda Cooking Oil 5L', code: 'AN-005', category: 'Oils', company: 'al_noor', barcode: '8961234567899', retailPrice: 3200, wholesalePrice: 3100, distributionPrice: 2950, tax: 5, unit: 'Can', brand: 'Dalda', active: true },
  { id: 'P006', name: 'Surf Excel 3kg', code: 'AN-006', category: 'Detergents', company: 'al_noor', barcode: '8961234567900', retailPrice: 850, wholesalePrice: 820, distributionPrice: 780, tax: 5, unit: 'Pack', brand: 'Surf Excel', active: true },
  { id: 'P007', name: 'Lux Soap 150g', code: 'AN-007', category: 'Personal Care', company: 'al_noor', barcode: '8961234567901', retailPrice: 85, wholesalePrice: 78, distributionPrice: 72, tax: 5, unit: 'Piece', brand: 'Lux', active: true },
  { id: 'P008', name: 'Shan Biryani Masala 50g', code: 'AN-008', category: 'Spices', company: 'al_noor', barcode: '8961234567902', retailPrice: 65, wholesalePrice: 60, distributionPrice: 55, tax: 5, unit: 'Pack', brand: 'Shan', active: true },
  
  // Falak Products (Beverages)
  { id: 'P101', name: 'Coca Cola 1.5L', code: 'FL-001', category: 'Beverages', company: 'falak', barcode: '8961234567893', retailPrice: 95, wholesalePrice: 88, distributionPrice: 80, tax: 5, unit: 'Bottle', brand: 'Coca Cola', active: true },
  { id: 'P102', name: 'Pepsi 1.5L', code: 'FL-002', category: 'Beverages', company: 'falak', barcode: '8961234567895', retailPrice: 90, wholesalePrice: 85, distributionPrice: 75, tax: 5, unit: 'Bottle', brand: 'Pepsi', active: true },
  { id: 'P103', name: 'Sprite 1.5L', code: 'FL-003', category: 'Beverages', company: 'falak', barcode: '8961234567896', retailPrice: 90, wholesalePrice: 85, distributionPrice: 75, tax: 5, unit: 'Bottle', brand: 'Sprite', active: true },
  { id: 'P104', name: '7Up 1.5L', code: 'FL-004', category: 'Beverages', company: 'falak', barcode: '8961234567897', retailPrice: 90, wholesalePrice: 85, distributionPrice: 75, tax: 5, unit: 'Bottle', brand: '7Up', active: true },
  { id: 'P105', name: 'Fanta 1.5L', code: 'FL-005', category: 'Beverages', company: 'falak', barcode: '8961234567898', retailPrice: 90, wholesalePrice: 85, distributionPrice: 75, tax: 5, unit: 'Bottle', brand: 'Fanta', active: true },
  { id: 'P106', name: 'Nestle Pure Life 1.5L', code: 'FL-006', category: 'Beverages', company: 'falak', barcode: '8961234567903', retailPrice: 60, wholesalePrice: 55, distributionPrice: 50, tax: 5, unit: 'Bottle', brand: 'Nestle', active: true },
];

const INITIAL_STOCK: StockItem[] = [
  // Al Noor - Main Warehouse
  { productId: 'P001', warehouse: 'Main WH', branch: 'Head Office', company: 'al_noor', quantity: 180, reserved: 30, minLevel: 150, maxLevel: 500, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P002', warehouse: 'Main WH', branch: 'Head Office', company: 'al_noor', quantity: 320, reserved: 40, minLevel: 100, maxLevel: 600, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P003', warehouse: 'Main WH', branch: 'Head Office', company: 'al_noor', quantity: 85, reserved: 20, minLevel: 100, maxLevel: 300, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P004', warehouse: 'Main WH', branch: 'Head Office', company: 'al_noor', quantity: 450, reserved: 50, minLevel: 100, maxLevel: 800, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P005', warehouse: 'Main WH', branch: 'Head Office', company: 'al_noor', quantity: 120, reserved: 15, minLevel: 50, maxLevel: 200, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P006', warehouse: 'Main WH', branch: 'Head Office', company: 'al_noor', quantity: 95, reserved: 10, minLevel: 80, maxLevel: 300, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P007', warehouse: 'Main WH', branch: 'Head Office', company: 'al_noor', quantity: 250, reserved: 30, minLevel: 200, maxLevel: 500, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P008', warehouse: 'Main WH', branch: 'Head Office', company: 'al_noor', quantity: 140, reserved: 20, minLevel: 100, maxLevel: 400, lastUpdated: '2024-11-18T09:30:00' },
  
  // Al Noor - Mart Branch
  { productId: 'P001', warehouse: 'Mart-01', branch: 'Mart-01', company: 'al_noor', quantity: 45, reserved: 0, minLevel: 20, maxLevel: 100, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P002', warehouse: 'Mart-01', branch: 'Mart-01', company: 'al_noor', quantity: 120, reserved: 0, minLevel: 50, maxLevel: 200, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P003', warehouse: 'Mart-01', branch: 'Mart-01', company: 'al_noor', quantity: 35, reserved: 0, minLevel: 20, maxLevel: 80, lastUpdated: '2024-11-18T09:30:00' },
  
  // Falak - Beverage Warehouse
  { productId: 'P101', warehouse: 'Beverage WH', branch: 'Head Office', company: 'falak', quantity: 1200, reserved: 150, minLevel: 300, maxLevel: 2000, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P102', warehouse: 'Beverage WH', branch: 'Head Office', company: 'falak', quantity: 800, reserved: 100, minLevel: 300, maxLevel: 1500, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P103', warehouse: 'Beverage WH', branch: 'Head Office', company: 'falak', quantity: 45, reserved: 15, minLevel: 300, maxLevel: 1500, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P104', warehouse: 'Beverage WH', branch: 'Head Office', company: 'falak', quantity: 650, reserved: 80, minLevel: 300, maxLevel: 1500, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P105', warehouse: 'Beverage WH', branch: 'Head Office', company: 'falak', quantity: 0, reserved: 0, minLevel: 300, maxLevel: 1500, lastUpdated: '2024-11-18T09:30:00' },
  { productId: 'P106', warehouse: 'Beverage WH', branch: 'Head Office', company: 'falak', quantity: 950, reserved: 120, minLevel: 400, maxLevel: 2000, lastUpdated: '2024-11-18T09:30:00' },
];

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'CUST-WI', name: 'Walk-In Customer', phone: 'N/A', type: 'walk-in', businessType: 'walk-in', priceGroup: 'retail', company: 'al_noor', creditLimit: 0, balance: 0, active: true },
  { id: 'CUST001', name: 'Ahmed Traders', phone: '0300-1234567', address: 'Saddar, Karachi', type: 'registered', businessType: 'wholesaler', priceGroup: 'wholesale', company: 'al_noor', creditLimit: 500000, balance: 125000, route: 'Route-A', active: true },
  { id: 'CUST002', name: 'Ali General Store', phone: '0321-9876543', address: 'Gulshan, Karachi', type: 'registered', businessType: 'retailer', priceGroup: 'retail', company: 'al_noor', creditLimit: 100000, balance: 25000, route: 'Route-B', active: true },
  { id: 'CUST003', name: 'Bismillah Wholesalers', phone: '0333-5551234', address: 'Nazimabad, Karachi', type: 'registered', businessType: 'distributor', priceGroup: 'distribution', company: 'al_noor', creditLimit: 1000000, balance: 350000, route: 'Route-A', active: true },
  { id: 'CUST004', name: 'Karachi Beverages', phone: '0345-7778899', address: 'Lines Area, Karachi', type: 'registered', businessType: 'distributor', priceGroup: 'distribution', company: 'falak', creditLimit: 800000, balance: 280000, route: 'Route-C', active: true },
  { id: 'CUST005', name: 'City Mart', phone: '0312-4445566', address: 'DHA, Karachi', type: 'registered', businessType: 'wholesaler', priceGroup: 'wholesale', company: 'falak', creditLimit: 300000, balance: 85000, route: 'Route-D', active: true },
];

// ============================================================================
// DATA CONTEXT
// ============================================================================

interface DataStoreContextType {
  // Products
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  getProductById: (id: string) => Product | undefined;
  getProductsByCompany: (company: Company) => Product[];
  
  // Stock
  stock: StockItem[];
  getStockByProduct: (productId: string, warehouse?: string) => StockItem[];
  getAvailableStock: (productId: string, warehouse: string) => number;
  updateStock: (productId: string, warehouse: string, quantity: number) => void;
  reserveStock: (productId: string, warehouse: string, quantity: number) => boolean;
  releaseStock: (productId: string, warehouse: string, quantity: number) => void;
  reduceStock: (productId: string, warehouse: string, quantity: number) => boolean;
  
  // Customers
  customers: Customer[];
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  getCustomerById: (id: string) => Customer | undefined;
  getCustomersByCompany: (company: Company) => Customer[];
  updateCustomerBalance: (id: string, amount: number) => void;
  
  // Orders
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrder: (id: string, order: Partial<Order>) => void;
  getOrdersByCompany: (company: Company) => Order[];
  
  // POS Transactions
  posTransactions: POSTransaction[];
  addPOSTransaction: (transaction: POSTransaction) => void;
  getPOSTransactionsByBranch: (branch: string) => POSTransaction[];
  
  // Stock Transfers
  stockTransfers: StockTransfer[];
  addStockTransfer: (transfer: StockTransfer) => void;
  updateStockTransfer: (id: string, transfer: Partial<StockTransfer>) => void;
  
  // Stock Adjustments
  stockAdjustments: StockAdjustment[];
  addStockAdjustment: (adjustment: StockAdjustment) => void;
}

const DataStoreContext = createContext<DataStoreContextType | undefined>(undefined);

export function DataStoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [stock, setStock] = useState<StockItem[]>(INITIAL_STOCK);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [posTransactions, setPOSTransactions] = useState<POSTransaction[]>([]);
  const [stockTransfers, setStockTransfers] = useState<StockTransfer[]>([]);
  const [stockAdjustments, setStockAdjustments] = useState<StockAdjustment[]>([]);

  // Product Functions
  const addProduct = (product: Product) => {
    setProducts(prev => [...prev, product]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const getProductById = (id: string) => {
    return products.find(p => p.id === id);
  };

  const getProductsByCompany = (company: Company) => {
    return products.filter(p => p.company === company);
  };

  // Stock Functions
  const getStockByProduct = (productId: string, warehouse?: string) => {
    return stock.filter(s => 
      s.productId === productId && (!warehouse || s.warehouse === warehouse)
    );
  };

  const getAvailableStock = (productId: string, warehouse: string) => {
    const stockItem = stock.find(s => s.productId === productId && s.warehouse === warehouse);
    return stockItem ? stockItem.quantity - stockItem.reserved : 0;
  };

  const updateStock = (productId: string, warehouse: string, quantity: number) => {
    setStock(prev => prev.map(s => 
      s.productId === productId && s.warehouse === warehouse
        ? { ...s, quantity, lastUpdated: new Date().toISOString() }
        : s
    ));
  };

  const reserveStock = (productId: string, warehouse: string, quantity: number): boolean => {
    const stockItem = stock.find(s => s.productId === productId && s.warehouse === warehouse);
    if (!stockItem || (stockItem.quantity - stockItem.reserved) < quantity) {
      return false;
    }
    
    setStock(prev => prev.map(s => 
      s.productId === productId && s.warehouse === warehouse
        ? { ...s, reserved: s.reserved + quantity, lastUpdated: new Date().toISOString() }
        : s
    ));
    return true;
  };

  const releaseStock = (productId: string, warehouse: string, quantity: number) => {
    setStock(prev => prev.map(s => 
      s.productId === productId && s.warehouse === warehouse
        ? { ...s, reserved: Math.max(0, s.reserved - quantity), lastUpdated: new Date().toISOString() }
        : s
    ));
  };

  const reduceStock = (productId: string, warehouse: string, quantity: number): boolean => {
    const stockItem = stock.find(s => s.productId === productId && s.warehouse === warehouse);
    if (!stockItem || stockItem.quantity < quantity) {
      return false;
    }
    
    setStock(prev => prev.map(s => 
      s.productId === productId && s.warehouse === warehouse
        ? { 
            ...s, 
            quantity: s.quantity - quantity,
            reserved: Math.max(0, s.reserved - quantity),
            lastUpdated: new Date().toISOString() 
          }
        : s
    ));
    return true;
  };

  // Customer Functions
  const addCustomer = (customer: Customer) => {
    setCustomers(prev => [...prev, customer]);
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const getCustomerById = (id: string) => {
    return customers.find(c => c.id === id);
  };

  const getCustomersByCompany = (company: Company) => {
    return customers.filter(c => c.company === company);
  };

  const updateCustomerBalance = (id: string, amount: number) => {
    setCustomers(prev => prev.map(c => 
      c.id === id ? { ...c, balance: c.balance + amount } : c
    ));
  };

  // Order Functions
  const addOrder = (order: Order) => {
    setOrders(prev => [...prev, order]);
    // Reserve stock for the order
    order.items.forEach(item => {
      reserveStock(item.productId, order.warehouse, item.quantity);
    });
  };

  const updateOrder = (id: string, updates: Partial<Order>) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
    
    // If order is delivered, reduce stock
    if (updates.status === 'delivered') {
      const order = orders.find(o => o.id === id);
      if (order) {
        order.items.forEach(item => {
          reduceStock(item.productId, order.warehouse, item.quantity);
        });
      }
    }
  };

  const getOrdersByCompany = (company: Company) => {
    return orders.filter(o => o.company === company);
  };

  // POS Functions
  const addPOSTransaction = (transaction: POSTransaction) => {
    setPOSTransactions(prev => [...prev, transaction]);
    // Immediately reduce stock for POS sales
    transaction.items.forEach(item => {
      const success = reduceStock(item.productId, transaction.branch, item.quantity);
      if (!success) {
        console.error(`Failed to reduce stock for ${item.productName}`);
      }
    });
    
    // Update customer balance if credit
    if (transaction.payment === 'credit') {
      updateCustomerBalance(transaction.customerId, transaction.total);
    }
  };

  const getPOSTransactionsByBranch = (branch: string) => {
    return posTransactions.filter(t => t.branch === branch);
  };

  // Stock Transfer Functions
  const addStockTransfer = (transfer: StockTransfer) => {
    setStockTransfers(prev => [...prev, transfer]);
  };

  const updateStockTransfer = (id: string, updates: Partial<StockTransfer>) => {
    setStockTransfers(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    
    // If transfer is completed, move stock
    if (updates.status === 'completed') {
      const transfer = stockTransfers.find(t => t.id === id);
      if (transfer) {
        transfer.items.forEach(item => {
          reduceStock(item.productId, transfer.fromWarehouse, item.quantity);
          // Add to destination
          const destStock = stock.find(s => 
            s.productId === item.productId && s.warehouse === transfer.toWarehouse
          );
          if (destStock) {
            updateStock(item.productId, transfer.toWarehouse, destStock.quantity + item.quantity);
          }
        });
      }
    }
  };

  // Stock Adjustment Functions
  const addStockAdjustment = (adjustment: StockAdjustment) => {
    setStockAdjustments(prev => [...prev, adjustment]);
    
    // Apply adjustment
    const stockItem = stock.find(s => 
      s.productId === adjustment.productId && s.warehouse === adjustment.warehouse
    );
    if (stockItem) {
      updateStock(
        adjustment.productId, 
        adjustment.warehouse, 
        Math.max(0, stockItem.quantity + adjustment.quantityChange)
      );
    }
  };

  const value: DataStoreContextType = {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById,
    getProductsByCompany,
    
    stock,
    getStockByProduct,
    getAvailableStock,
    updateStock,
    reserveStock,
    releaseStock,
    reduceStock,
    
    customers,
    addCustomer,
    updateCustomer,
    getCustomerById,
    getCustomersByCompany,
    updateCustomerBalance,
    
    orders,
    addOrder,
    updateOrder,
    getOrdersByCompany,
    
    posTransactions,
    addPOSTransaction,
    getPOSTransactionsByBranch,
    
    stockTransfers,
    addStockTransfer,
    updateStockTransfer,
    
    stockAdjustments,
    addStockAdjustment,
  };

  return (
    <DataStoreContext.Provider value={value}>
      {children}
    </DataStoreContext.Provider>
  );
}

export function useDataStore() {
  const context = useContext(DataStoreContext);
  if (context === undefined) {
    throw new Error('useDataStore must be used within a DataStoreProvider');
  }
  return context;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get the correct price for a product based on customer's business type
 */
export function getProductPrice(product: Product, customer: Customer): number {
  switch (customer.businessType) {
    case 'distributor':
      return product.distributionPrice;
    case 'wholesaler':
      return product.wholesalePrice;
    case 'retailer':
    case 'walk-in':
    default:
      return product.retailPrice;
  }
}

/**
 * Auto-determine price group based on business type
 */
export function getPriceGroupFromBusinessType(businessType: CustomerBusinessType): PriceTier {
  switch (businessType) {
    case 'distributor':
      return 'distribution';
    case 'wholesaler':
      return 'wholesale';
    case 'retailer':
    case 'walk-in':
    default:
      return 'retail';
  }
}

/**
 * Get business type label for display
 */
export function getBusinessTypeLabel(businessType: CustomerBusinessType): string {
  switch (businessType) {
    case 'distributor':
      return 'Distributor (Distribution Rate)';
    case 'wholesaler':
      return 'Wholesaler (Wholesale Rate)';
    case 'retailer':
      return 'Retailer (Retail Rate)';
    case 'walk-in':
      return 'Walk-in Customer (Retail Rate)';
  }
}

/**
 * Get the price tier display name
 */
export function getPriceTierLabel(tier: PriceTier): string {
  switch (tier) {
    case 'distribution':
      return 'Distribution Price';
    case 'wholesale':
      return 'Wholesale Price';
    case 'retail':
      return 'Retail Price';
  }
}