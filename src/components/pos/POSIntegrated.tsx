import { useDataStore, getProductPrice as getPriceForCustomer, getBusinessTypeLabel } from '../../lib/data-store';
import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner@2.0.3';
import { CreditLimitIndicator } from '../shared/CreditLimitIndicator';
import { InvoiceViewer } from '../shared/InvoiceViewer';
import { InvoiceData } from '../../lib/enhancements-utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Label } from '../ui/label';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { 
  Search, Barcode, Grid3x3, List, User, ShoppingCart, Plus, Minus, Trash2, 
  Pause, Play, CreditCard, Wallet, Receipt, Printer, X, Edit2, Package, 
  LayoutGrid, Clock, CheckCircle, AlertCircle, DollarSign, Star, Keyboard,
  Scan, Check, ChevronRight, TrendingUp, Users  
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DialogFooter } from '../ui/dialog';

type Company = 'al_noor' | 'falak';

interface User { id: string; role: string; name?: string; }
interface POSProps { user: User; company: Company; }

interface CartItem {
  productId: string;
  name: string;
  code: string;
  price: number;
  qty: number;
  discount: number;
  tax: number;
  total: number;
  note?: string;
}

interface HeldSale {
  id: string;
  cart: CartItem[];
  customerId: string;
  customerName: string;
  timestamp: string;
  total: number;
  name?: string;
}

const CATEGORIES = ['All', 'Beverages', 'Rice', 'Oils', 'Spices', 'Dairy', 'Snacks', 'Personal Care', 'Detergents'];

export function POSIntegrated({ user, company }: POSProps) {
  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  const accentColor = company === 'al_noor' ? 'indigo' : 'emerald';

  // Get data from centralized store
  const {
    products: allProducts,
    customers: allCustomers,
    stock,
    getAvailableStock,
    addPOSTransaction,
    getCustomerById,
    posTransactions,
  } = useDataStore();

  // Filter products and customers by company
  const products = allProducts.filter(p => p.company === company && p.active);
  const customers = allCustomers.filter(c => c.company === company && c.active);

  // Assume POS branch - in real app this would come from user.branch
  const currentBranch = company === 'al_noor' ? 'Mart-01' : 'Beverage WH';

  // State Management
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCustomer, setSelectedCustomer] = useState(customers[0]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [heldSales, setHeldSales] = useState<HeldSale[]>([]);
  
  // Dialog States
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const [isHoldDialogOpen, setIsHoldDialogOpen] = useState(false);
  const [isReceiptDialogOpen, setIsReceiptDialogOpen] = useState(false);
  const [isEditItemDialogOpen, setIsEditItemDialogOpen] = useState(false);
  
  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'credit'>('cash');
  const [amountPaid, setAmountPaid] = useState(0);
  const [lastReceipt, setLastReceipt] = useState<any>(null);
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);

  // Refs
  const barcodeInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Update customer when customers list changes
  useEffect(() => {
    if (customers.length > 0 && !selectedCustomer) {
      setSelectedCustomer(customers[0]);
    }
  }, [customers]);

  // Get product stock
  const getProductStock = (productId: string) => {
    return getAvailableStock(productId, currentBranch);
  };

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.barcode?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Cart calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const totalDiscount = cart.reduce((sum, item) => sum + item.discount, 0);
  const totalTax = cart.reduce((sum, item) => sum + item.tax, 0);
  const total = subtotal - totalDiscount + totalTax;
  const change = paymentMethod === 'cash' ? Math.max(0, amountPaid - total) : 0;

  // Add to cart
  const addToCart = (product: typeof products[0]) => {
    const availableStock = getProductStock(product.id);
    
    if (availableStock <= 0) {
      toast.error(`${product.name} is out of stock!`);
      return;
    }

    const existingItem = cart.find(item => item.productId === product.id);
    
    if (existingItem) {
      if (existingItem.qty >= availableStock) {
        toast.error(`Only ${availableStock} units available in stock!`);
        return;
      }
      updateQuantity(product.id, existingItem.qty + 1);
    } else {
      const price = getPriceForCustomer(product, selectedCustomer);
      const taxAmount = (price * product.tax) / 100;
      
      const newItem: CartItem = {
        productId: product.id,
        name: product.name,
        code: product.code,
        price: price,
        qty: 1,
        discount: 0,
        tax: taxAmount,
        total: price + taxAmount,
      };
      
      setCart([...cart, newItem]);
      toast.success(`${product.name} added to cart`);
    }
  };

  // Update quantity
  const updateQuantity = (productId: string, newQty: number) => {
    const availableStock = getProductStock(productId);
    
    if (newQty > availableStock) {
      toast.error(`Only ${availableStock} units available!`);
      return;
    }

    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart(cart.map(item => {
      if (item.productId === productId) {
        const total = (item.price * newQty) - item.discount + (item.tax * newQty);
        return { ...item, qty: newQty, total };
      }
      return item;
    }));
  };

  // Remove from cart
  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
    toast.info('Item removed from cart');
  };

  // Clear cart
  const handleClearCart = () => {
    setCart([]);
    setSelectedCustomer(customers[0]);
    toast.info('Cart cleared');
  };

  // Hold sale
  const handleHoldSale = () => {
    if (cart.length === 0) {
      toast.error('Cart is empty!');
      return;
    }

    const heldSale: HeldSale = {
      id: `HOLD-${Date.now()}`,
      cart: [...cart],
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      timestamp: new Date().toLocaleString('en-GB'),
      total: total,
    };

    setHeldSales([...heldSales, heldSale]);
    handleClearCart();
    toast.success('Sale held successfully!');
    setIsHoldDialogOpen(false);
  };

  // Resume held sale
  const resumeSale = (sale: HeldSale) => {
    setCart(sale.cart);
    const customer = customers.find(c => c.id === sale.customerId);
    if (customer) {
      setSelectedCustomer(customer);
    }
    setHeldSales(heldSales.filter(s => s.id !== sale.id));
    toast.success('Sale resumed!');
  };

  // Process payment
  const handleProcessPayment = () => {
    if (cart.length === 0) {
      toast.error('Cart is empty!');
      return;
    }

    // Validate payment amount
    if (paymentMethod === 'cash' && amountPaid < total) {
      toast.error('Insufficient payment amount!');
      return;
    }

    // Check credit limit
    if (paymentMethod === 'credit') {
      const remainingCredit = (selectedCustomer.creditLimit || 0) - (selectedCustomer.balance || 0);
      if (total > remainingCredit) {
        toast.error(`Credit limit exceeded! Available credit: PKR ${remainingCredit.toLocaleString()}`);
        return;
      }
    }

    // Check stock availability one more time
    for (const item of cart) {
      const available = getProductStock(item.productId);
      if (item.qty > available) {
        toast.error(`Insufficient stock for ${item.name}. Available: ${available}`);
        return;
      }
    }

    // Create transaction
    const transactionNo = `POS-${Date.now()}`;
    const now = new Date();
    
    const transaction = {
      id: `TXN-${Date.now()}`,
      transactionNo,
      date: now.toLocaleDateString('en-GB'),
      time: now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      company,
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      items: cart.map(item => ({
        productId: item.productId,
        productName: item.name,
        productCode: item.code,
        quantity: item.qty,
        price: item.price,
        discount: item.discount,
        tax: item.tax,
        total: item.total,
        note: item.note,
      })),
      subtotal,
      discount: totalDiscount,
      tax: totalTax,
      total,
      amountPaid: paymentMethod === 'credit' ? 0 : amountPaid,
      change,
      payment: paymentMethod,
      status: 'completed' as const,
      cashier: user.name || user.id,
      branch: currentBranch,
      printCount: 0,
    };

    // Add transaction to store (this will automatically reduce stock)
    addPOSTransaction(transaction);

    // Set receipt for display
    setLastReceipt(transaction);
    
    // Clear cart and reset
    setCart([]);
    setAmountPaid(0);
    setPaymentMethod('cash');
    setSelectedCustomer(customers[0]);
    
    // Close payment dialog and open receipt dialog
    setIsPaymentDialogOpen(false);
    setIsReceiptDialogOpen(true);
    
    toast.success('Payment processed successfully!');
  };

  // Barcode scan handler
  const handleBarcodeScan = (barcode: string) => {
    const product = products.find(p => p.barcode === barcode);
    if (product) {
      addToCart(product);
      setBarcodeInput('');
    } else {
      toast.error('Product not found!');
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault();
        barcodeInputRef.current?.focus();
      } else if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'F3') {
        e.preventDefault();
        if (cart.length > 0) setIsHoldDialogOpen(true);
      } else if (e.key === 'F4') {
        e.preventDefault();
        setIsCustomerDialogOpen(true);
      } else if (e.key === 'F9') {
        e.preventDefault();
        if (cart.length > 0) {
          setAmountPaid(total);
          setIsPaymentDialogOpen(true);
        }
      } else if (e.key === 'Escape' && cart.length > 0) {
        e.preventDefault();
        if (confirm('Clear all items from cart?')) {
          handleClearCart();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [cart, total]);

  // Get today's sales
  const todaySales = posTransactions.filter(t => 
    t.branch === currentBranch && 
    t.date === new Date().toLocaleDateString('en-GB')
  );

  const todayStats = {
    totalSales: todaySales.length,
    totalRevenue: todaySales.reduce((sum, s) => sum + s.total, 0),
    cashSales: todaySales.filter(s => s.payment === 'cash').length,
    cardSales: todaySales.filter(s => s.payment === 'card').length,
    creditSales: todaySales.filter(s => s.payment === 'credit').length,
    itemsSold: todaySales.reduce((sum, s) => sum + s.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0),
  };

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl tracking-tight">POS - Point of Sale</h1>
          <p className="text-muted-foreground mt-2">Fast retail checkout system • Real-time inventory sync</p>
        </motion.div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="px-4 py-2">
            <Package className="size-4 mr-2" />
            Branch: {currentBranch}
          </Badge>
          <Badge variant="outline" className={`px-4 py-2 ${company === 'al_noor' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
            <Star className="size-4 mr-2" />
            {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}
          </Badge>
        </div>
      </div>

      {/* Keyboard Shortcuts Bar */}
      <Card className="bg-gradient-to-r from-slate-50 to-slate-100 border-slate-200">
        <CardContent className="py-3">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <div className="flex gap-4">
              <span className="flex items-center gap-1"><Keyboard className="size-3" /> F1: Barcode</span>
              <span className="flex items-center gap-1"><Search className="size-3" /> F2: Search</span>
              <span className="flex items-center gap-1"><Pause className="size-3" /> F3: Hold</span>
              <span className="flex items-center gap-1"><User className="size-3" /> F4: Customer</span>
              <span className="flex items-center gap-1"><CreditCard className="size-3" /> F9: Payment</span>
              <span className="flex items-center gap-1"><X className="size-3" /> ESC: Clear</span>
            </div>
            <Badge variant="outline" className="bg-white">
              <Clock className="size-3 mr-1" />
              {new Date().toLocaleTimeString('en-GB')}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left: Products Section (8 cols) */}
        <div className="col-span-8 space-y-4">
          {/* Search & Filters */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              {/* Barcode Scanner */}
              <div className="flex gap-2">
                <div className="flex-1">
                  <Label className="text-xs text-muted-foreground mb-1">Barcode Scanner (F1)</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Scan className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input
                        ref={barcodeInputRef}
                        placeholder="Scan or enter barcode..."
                        value={barcodeInput}
                        onChange={(e) => setBarcodeInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && barcodeInput) {
                            handleBarcodeScan(barcodeInput);
                          }
                        }}
                        className="pl-10"
                      />
                    </div>
                    <Button onClick={() => handleBarcodeScan(barcodeInput)} disabled={!barcodeInput}>
                      <Search className="size-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Search & View Mode */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    ref={searchInputRef}
                    placeholder="Search products by name or code... (F2)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3x3 className="size-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => setViewMode('list')}
                >
                  <List className="size-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Products Grid/List */}
          <Card className="h-[600px]">
            <ScrollArea className="h-full">
              <CardContent className="pt-6">
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-4 gap-3">
                    {filteredProducts.map((product) => {
                      const availableStock = getProductStock(product.id);
                      const isOutOfStock = availableStock <= 0;
                      const isLowStock = availableStock > 0 && availableStock <= 10;

                      return (
                        <motion.div
                          key={product.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Card
                            className={`cursor-pointer transition-all ${
                              isOutOfStock ? 'opacity-50' : 'hover:shadow-lg'
                            }`}
                            onClick={() => !isOutOfStock && addToCart(product)}
                          >
                            <CardContent className="p-4">
                              <div className="aspect-square bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg mb-3 flex items-center justify-center">
                                <Package className="size-12 text-slate-400" />
                              </div>
                              <h3 className="font-medium text-sm mb-1 line-clamp-2">{product.name}</h3>
                              <Badge variant="outline" className="text-xs mb-2">{product.code}</Badge>
                              <div className="flex items-center justify-between">
                                <span className="text-lg font-bold text-indigo-600">
                                  PKR {getPriceForCustomer(product, selectedCustomer).toLocaleString()}
                                </span>
                                <Badge 
                                  variant="outline" 
                                  className={
                                    isOutOfStock 
                                      ? 'bg-red-50 text-red-700 border-red-200'
                                      : isLowStock
                                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  }
                                >
                                  {isOutOfStock ? 'Out' : availableStock}
                                </Badge>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredProducts.map((product) => {
                      const availableStock = getProductStock(product.id);
                      const isOutOfStock = availableStock <= 0;

                      return (
                        <Card
                          key={product.id}
                          className={`cursor-pointer transition-all ${
                            isOutOfStock ? 'opacity-50' : 'hover:shadow-md'
                          }`}
                          onClick={() => !isOutOfStock && addToCart(product)}
                        >
                          <CardContent className="py-3 px-4">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <h3 className="font-medium">{product.name}</h3>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                  <Badge variant="outline" className="text-xs">{product.code}</Badge>
                                  <span>{product.category}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-4">
                                <Badge 
                                  variant="outline"
                                  className={
                                    isOutOfStock 
                                      ? 'bg-red-50 text-red-700'
                                      : availableStock <= 10
                                      ? 'bg-amber-50 text-amber-700'
                                      : 'bg-emerald-50 text-emerald-700'
                                  }
                                >
                                  Stock: {availableStock}
                                </Badge>
                                <span className="text-xl font-bold text-indigo-600 w-32 text-right">
                                  PKR {getPriceForCustomer(product, selectedCustomer).toLocaleString()}
                                </span>
                                <Button size="sm" disabled={isOutOfStock}>
                                  <Plus className="size-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </ScrollArea>
          </Card>
        </div>

        {/* Right: Cart Section (4 cols) */}
        <div className="col-span-4 space-y-4">
          <Card className="shadow-xl border-2 border-purple-200">
            {/* Header */}
            <div className={`p-5 bg-gradient-to-r ${gradientColor} text-white`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-2xl">Current Sale</h2>
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30 px-3 py-1">
                  {cart.length} items
                </Badge>
              </div>
            </div>

            {/* Customer Selection */}
            <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b">
              <Button
                variant="outline"
                className="w-full justify-between bg-white hover:bg-white/80"
                onClick={() => setIsCustomerDialogOpen(true)}
              >
                <div className="flex items-center gap-2">
                  <User className="size-5" />
                  <div className="text-left">
                    <div className="font-medium">{selectedCustomer?.name || 'Select Customer'}</div>
                    {selectedCustomer && (
                      <div className="text-xs text-muted-foreground">
                        {getBusinessTypeLabel(selectedCustomer.businessType)}
                        {selectedCustomer?.type === 'registered' && (
                          <span className="ml-2">
                            • Credit: PKR {((selectedCustomer.creditLimit || 0) - (selectedCustomer.balance || 0)).toLocaleString()}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <ChevronRight className="size-4" />
              </Button>
            </div>

            {/* Cart Items */}
            <ScrollArea className="h-[400px] p-4">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <ShoppingCart className="size-16 mb-4 opacity-20" />
                  <p>Cart is empty</p>
                  <p className="text-sm">Scan or select products to add</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <AnimatePresence>
                    {cart.map((item) => (
                      <motion.div
                        key={item.productId}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                      >
                        <Card className="border-border/50 hover:shadow-md transition-all">
                          <CardContent className="p-3">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1 min-w-0 pr-2">
                                <h4 className="font-medium text-sm">{item.name}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="font-mono text-xs">{item.code}</Badge>
                                  <span className="text-xs text-muted-foreground">@ PKR {item.price}</span>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => removeFromCart(item.productId)}
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="size-7"
                                  onClick={() => updateQuantity(item.productId, item.qty - 1)}
                                >
                                  <Minus className="size-3" />
                                </Button>
                                <div className="w-12 text-center font-mono font-bold">{item.qty}</div>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="size-7"
                                  onClick={() => updateQuantity(item.productId, item.qty + 1)}
                                >
                                  <Plus className="size-3" />
                                </Button>
                              </div>
                              <span className="font-bold text-indigo-600">
                                PKR {item.total.toLocaleString()}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </ScrollArea>

            {/* Cart Summary */}
            <div className="p-4 bg-gradient-to-r from-slate-50 to-slate-100 border-t space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">PKR {subtotal.toLocaleString()}</span>
              </div>
              {totalDiscount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount</span>
                  <span>- PKR {totalDiscount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax</span>
                <span className="font-medium">PKR {totalTax.toLocaleString()}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center pt-1">
                <span className="text-muted-foreground">Total Amount</span>
                <span className="text-2xl font-bold text-indigo-600">PKR {total.toLocaleString()}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="p-4 space-y-2">
              <Button
                className="w-full h-14 text-lg"
                disabled={cart.length === 0}
                onClick={() => {
                  setAmountPaid(total);
                  setIsPaymentDialogOpen(true);
                }}
              >
                <CreditCard className="size-5 mr-2" />
                Process Payment (F9)
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  disabled={cart.length === 0}
                  onClick={() => setIsHoldDialogOpen(true)}
                >
                  <Pause className="size-4 mr-2" />
                  Hold (F3)
                </Button>
                <Button
                  variant="outline"
                  disabled={cart.length === 0}
                  onClick={handleClearCart}
                >
                  <X className="size-4 mr-2" />
                  Clear
                </Button>
              </div>
            </div>
          </Card>

          {/* Held Sales */}
          {heldSales.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Pause className="size-4" />
                  Held Sales ({heldSales.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {heldSales.map((sale) => (
                  <Card key={sale.id} className="cursor-pointer hover:shadow-md transition-all" onClick={() => resumeSale(sale)}>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-sm">{sale.customerName}</h4>
                          <p className="text-xs text-muted-foreground">{sale.timestamp}</p>
                          <p className="text-xs text-muted-foreground mt-1">{sale.cart.length} items</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-indigo-600">PKR {sale.total.toLocaleString()}</p>
                          <Button variant="ghost" size="sm" className="mt-1">
                            <Play className="size-3 mr-1" />
                            Resume
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Today's Stats */}
          <Card className={`bg-gradient-to-br ${gradientColor} text-white`}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="size-4" />
                Today's Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="opacity-90">Sales</span>
                <span className="font-bold">{todayStats.totalSales}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="opacity-90">Revenue</span>
                <span className="font-bold">PKR {todayStats.totalRevenue.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="opacity-90">Items Sold</span>
                <span className="font-bold">{todayStats.itemsSold}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Payment Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Process Payment</DialogTitle>
            <DialogDescription>
              Complete the transaction for {selectedCustomer?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-200">
              <div className="flex justify-between items-center">
                <span className="text-indigo-800 font-medium">Total Amount</span>
                <span className="text-3xl font-bold text-indigo-600">PKR {total.toLocaleString()}</span>
              </div>
            </div>

            <div>
              <Label>Payment Method</Label>
              <Select value={paymentMethod} onValueChange={(value: any) => setPaymentMethod(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="credit">Credit (Account)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {paymentMethod !== 'credit' && (
              <div>
                <Label>Amount Paid</Label>
                <Input
                  type="number"
                  value={amountPaid || ''}
                  onChange={(e) => setAmountPaid(Number(e.target.value))}
                  placeholder="Enter amount..."
                  className="text-xl font-mono"
                />
              </div>
            )}

            {paymentMethod !== 'credit' && change >= 0 && amountPaid > 0 && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                <div className="flex justify-between items-center">
                  <span className="text-emerald-800 font-medium">Change to Return</span>
                  <span className="text-xl font-bold text-emerald-600">PKR {change.toLocaleString()}</span>
                </div>
              </div>
            )}

            {/* ✅ PHASE 1: Credit Limit Indicator Integration */}
            {paymentMethod === 'credit' && selectedCustomer && (
              <CreditLimitIndicator 
                customer={selectedCustomer} 
                additionalAmount={total}
              />
            )}

            {paymentMethod !== 'credit' && amountPaid > 0 && amountPaid < total && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-center gap-2">
                  <AlertCircle className="size-5 text-red-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-800">Insufficient Amount</p>
                    <p className="text-xs text-red-700">Please enter at least PKR {total.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleProcessPayment}>
              <Check className="size-4 mr-2" />
              Complete Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Customer Selection Dialog */}
      <Dialog open={isCustomerDialogOpen} onOpenChange={setIsCustomerDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Select Customer</DialogTitle>
            <DialogDescription>Choose a customer for this sale</DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-[400px] mt-4">
            <div className="space-y-2">
              {customers.map((customer) => (
                <Card
                  key={customer.id}
                  className={`cursor-pointer transition-all ${
                    selectedCustomer?.id === customer.id 
                      ? 'border-2 border-indigo-500 bg-indigo-50' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => {
                    setSelectedCustomer(customer);
                    setIsCustomerDialogOpen(false);
                    toast.success(`Customer changed to ${customer.name}`);
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="size-12 bg-indigo-100 rounded-full flex items-center justify-center">
                          {customer.type === 'walk-in' ? <User className="size-6 text-indigo-600" /> : <Users className="size-6 text-indigo-600" />}
                        </div>
                        <div>
                          <h3 className="font-medium">{customer.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs capitalize">
                              {customer.priceGroup}
                            </Badge>
                            {customer.phone && customer.phone !== 'N/A' && (
                              <span className="text-xs text-muted-foreground">{customer.phone}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      {customer.type === 'registered' && (
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Available Credit</p>
                          <p className="font-bold text-emerald-600">
                            PKR {((customer.creditLimit || 0) - (customer.balance || 0)).toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Hold Sale Dialog */}
      <Dialog open={isHoldDialogOpen} onOpenChange={setIsHoldDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hold Current Sale</DialogTitle>
            <DialogDescription>
              You can resume this sale later
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="p-4 bg-slate-50 rounded-xl border">
              <p className="text-sm text-muted-foreground mb-2">Sale Summary</p>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span className="font-medium">{selectedCustomer?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Items:</span>
                  <span className="font-medium">{cart.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total:</span>
                  <span className="font-bold text-indigo-600">PKR {total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsHoldDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleHoldSale}>
              <Pause className="size-4 mr-2" />
              Hold Sale
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Receipt Dialog - ✅ PHASE 1: Replaced with InvoiceViewer */}
      {lastReceipt && (
        <InvoiceViewer 
          invoice={{
            invoiceNo: lastReceipt.transactionNo,
            date: lastReceipt.date,
            time: lastReceipt.time,
            company: company,
            customerName: lastReceipt.customerName,
            customerPhone: customers.find(c => c.id === lastReceipt.customerId)?.phone || 'N/A',
            items: lastReceipt.items.map((item: any) => ({
              name: item.productName,
              code: item.productCode,
              quantity: item.quantity,
              price: item.price,
              discount: item.discount,
              tax: item.tax,
              total: item.total,
            })),
            subtotal: lastReceipt.subtotal,
            totalDiscount: lastReceipt.discount,
            totalTax: lastReceipt.tax,
            total: lastReceipt.total,
            payment: lastReceipt.payment,
            amountPaid: lastReceipt.amountPaid,
            change: lastReceipt.change,
            cashier: lastReceipt.cashier,
          }}
          open={isReceiptDialogOpen}
          onOpenChange={setIsReceiptDialogOpen}
        />
      )}
    </div>
  );
}