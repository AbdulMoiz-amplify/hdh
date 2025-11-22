import { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { ScrollArea } from '../ui/scroll-area';
import { 
  CreditCard, ShoppingCart, Plus, Minus, Trash2, Search, Receipt, DollarSign,
  User, Users, Pause, Play, Printer, Calculator, Percent, Clock, BarChart3,
  Upload, Download, Grid3x3, List, Tag, Save, X, Check, AlertCircle, RefreshCw,
  Scan, Keyboard, Phone, Mail, MessageSquare, Banknote, Wallet, History,
  Zap, TrendingUp, Package, Star, ChevronRight, Edit2, Copy, Calendar, PiggyBank
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner@2.0.3';
import { Separator } from '../ui/separator';
import { Textarea } from '../ui/textarea';

type Company = 'al_noor' | 'falak';

interface User { id: string; role: string; name?: string; }
interface POSProps { user: User; company: Company; }

interface CartItem {
  id: string;
  name: string;
  code: string;
  price: number;
  qty: number;
  discount: number;
  tax: number;
  total: number;
  note?: string;
}

interface Product {
  id: string;
  name: string;
  code: string;
  retailPrice: number;
  wholePrice: number;
  distPrice: number;
  stock: number;
  category: string;
  barcode?: string;
  image?: string;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  type: 'walk-in' | 'registered';
  creditLimit?: number;
  balance?: number;
  priceGroup?: 'retail' | 'wholesale' | 'distribution';
}

interface HeldSale {
  id: string;
  cart: CartItem[];
  customer: Customer | null;
  timestamp: string;
  total: number;
  name?: string;
}

interface Sale {
  id: string;
  date: string;
  time: string;
  customer: string;
  items: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  payment: string;
  status: 'completed' | 'refunded';
}

interface PaymentSplit {
  method: 'cash' | 'card' | 'upi' | 'credit';
  amount: number;
}

const CATEGORIES = ['All', 'Beverages', 'Rice', 'Oils', 'Spices', 'Dairy', 'Snacks', 'Personal Care', 'Detergents'];

const AVAILABLE_PRODUCTS: Product[] = [
  { id: 'P1', name: 'Tapal Tea 900g', code: 'AN-001', retailPrice: 850, wholePrice: 820, distPrice: 750, stock: 45, category: 'Beverages', barcode: '8961234567890' },
  { id: 'P2', name: 'National Salt 800g', code: 'AN-002', retailPrice: 45, wholePrice: 42, distPrice: 38, stock: 120, category: 'Spices', barcode: '8961234567891' },
  { id: 'P3', name: 'Dalda Oil 1L', code: 'AN-003', retailPrice: 680, wholePrice: 650, distPrice: 620, stock: 35, category: 'Oils', barcode: '8961234567892' },
  { id: 'P4', name: 'Coca Cola 1.5L', code: 'FL-001', retailPrice: 95, wholePrice: 88, distPrice: 80, stock: 200, category: 'Beverages', barcode: '8961234567893' },
  { id: 'P5', name: 'Rice Basmati 5kg', code: 'AN-004', retailPrice: 950, wholePrice: 900, distPrice: 850, stock: 28, category: 'Rice', barcode: '8961234567894' },
  { id: 'P6', name: 'Pepsi 1.5L', code: 'FL-002', retailPrice: 90, wholePrice: 85, distPrice: 75, stock: 150, category: 'Beverages', barcode: '8961234567895' },
  { id: 'P7', name: 'Sprite 1.5L', code: 'FL-003', retailPrice: 90, wholePrice: 85, distPrice: 75, stock: 180, category: 'Beverages', barcode: '8961234567896' },
  { id: 'P8', name: 'Nestle Milk Pack 1L', code: 'AN-005', retailPrice: 280, wholePrice: 270, distPrice: 255, stock: 60, category: 'Dairy', barcode: '8961234567897' },
  { id: 'P9', name: 'Lays Chips (Family)', code: 'AN-006', retailPrice: 120, wholePrice: 110, distPrice: 100, stock: 95, category: 'Snacks', barcode: '8961234567898' },
  { id: 'P10', name: 'Shan Biryani Masala', code: 'AN-007', retailPrice: 65, wholePrice: 60, distPrice: 55, stock: 140, category: 'Spices', barcode: '8961234567899' },
  { id: 'P11', name: 'Lifebuoy Soap', code: 'AN-008', retailPrice: 95, wholePrice: 90, distPrice: 85, stock: 75, category: 'Personal Care', barcode: '8961234567800' },
  { id: 'P12', name: 'Surf Excel 1kg', code: 'AN-009', retailPrice: 480, wholePrice: 460, distPrice: 440, stock: 50, category: 'Detergents', barcode: '8961234567801' },
];

const CUSTOMERS_DATA: Customer[] = [
  { id: 'C-001', name: 'Walk-In Customer', phone: '', type: 'walk-in', priceGroup: 'retail' },
  { id: 'C-002', name: 'Ahmed Traders', phone: '0300-1234567', type: 'registered', creditLimit: 500000, balance: 45000, priceGroup: 'wholesale' },
  { id: 'C-003', name: 'Karachi Store', phone: '0321-9876543', type: 'registered', creditLimit: 300000, balance: 120000, priceGroup: 'retail' },
  { id: 'C-004', name: 'City Mart', phone: '0333-4567890', type: 'registered', creditLimit: 200000, balance: 85000, priceGroup: 'wholesale' },
];

export function POSEnhanced({ user, company }: POSProps) {
  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  const accentColor = company === 'al_noor' ? 'indigo' : 'emerald';

  // State Management
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer>(CUSTOMERS_DATA[0]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [heldSales, setHeldSales] = useState<HeldSale[]>([]);
  const [todaySales, setTodaySales] = useState<Sale[]>([]);
  
  // Dialog States
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const [isHoldDialogOpen, setIsHoldDialogOpen] = useState(false);
  const [isReceiptDialogOpen, setIsReceiptDialogOpen] = useState(false);
  const [isSessionDialogOpen, setIsSessionDialogOpen] = useState(false);
  const [isEditItemDialogOpen, setIsEditItemDialogOpen] = useState(false);
  
  // Payment States
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'upi' | 'credit' | 'split'>('cash');
  const [paymentSplits, setPaymentSplits] = useState<PaymentSplit[]>([]);
  const [receivedAmount, setReceivedAmount] = useState('');
  const [cardReferenceNo, setCardReferenceNo] = useState('');
  const [lastReceipt, setLastReceipt] = useState<Sale | null>(null);
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);

  // Session States
  const [sessionStartTime, setSessionStartTime] = useState<string>('09:00 AM');
  const [openingCash, setOpeningCash] = useState(10000);
  const [currentCash, setCurrentCash] = useState(10000);

  // Refs
  const barcodeInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const totalDiscount = cart.reduce((sum, item) => sum + item.discount, 0);
  const totalTax = cart.reduce((sum, item) => sum + item.tax, 0);
  const grandTotal = subtotal - totalDiscount + totalTax;
  const changeAmount = receivedAmount ? parseFloat(receivedAmount) - grandTotal : 0;

  // Session Stats
  const sessionStats = {
    totalSales: todaySales.length,
    totalRevenue: todaySales.reduce((sum, sale) => sum + sale.total, 0),
    cashSales: todaySales.filter(s => s.payment === 'Cash').length,
    cardSales: todaySales.filter(s => s.payment === 'Card').length,
    itemsSold: todaySales.reduce((sum, sale) => sum + sale.items, 0),
  };

  // Filter Products
  const filteredProducts = AVAILABLE_PRODUCTS.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.barcode?.includes(searchQuery);
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // F1 - Focus Barcode Scanner
      if (e.key === 'F1') {
        e.preventDefault();
        barcodeInputRef.current?.focus();
      }
      // F2 - Focus Search
      if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      // F3 - Hold Sale
      if (e.key === 'F3') {
        e.preventDefault();
        handleHoldSale();
      }
      // F4 - Customer
      if (e.key === 'F4') {
        e.preventDefault();
        setIsCustomerDialogOpen(true);
      }
      // F9 - Payment
      if (e.key === 'F9' && cart.length > 0) {
        e.preventDefault();
        setIsPaymentDialogOpen(true);
      }
      // Escape - Clear Cart (with confirmation)
      if (e.key === 'Escape' && cart.length > 0) {
        e.preventDefault();
        if (confirm('Clear all items from cart?')) {
          handleClearCart();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [cart]);

  // Barcode Scanner Handler
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;

    const product = AVAILABLE_PRODUCTS.find(p => p.barcode === barcodeInput);
    if (product) {
      addToCart(product);
      toast.success(`${product.name} added to cart`);
      playSound('beep');
    } else {
      toast.error('Product not found');
      playSound('error');
    }
    setBarcodeInput('');
  };

  // Add to Cart
  const addToCart = (product: Product) => {
    const price = getProductPrice(product);
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
      updateQuantity(existingItem.id, existingItem.qty + 1);
    } else {
      const newItem: CartItem = {
        id: product.id,
        name: product.name,
        code: product.code,
        price: price,
        qty: 1,
        discount: 0,
        tax: price * 0.05, // 5% tax
        total: price + (price * 0.05),
      };
      setCart([...cart, newItem]);
    }
  };

  // Get Product Price based on customer type
  const getProductPrice = (product: Product): number => {
    switch (selectedCustomer.priceGroup) {
      case 'wholesale':
        return product.wholePrice;
      case 'distribution':
        return product.distPrice;
      default:
        return product.retailPrice;
    }
  };

  // Update Quantity
  const updateQuantity = (itemId: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCart(cart.map(item => {
      if (item.id === itemId) {
        const newTotal = (item.price * newQty) - item.discount + item.tax;
        return { ...item, qty: newQty, total: newTotal };
      }
      return item;
    }));
  };

  // Remove from Cart
  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(item => item.id !== itemId));
    toast.info('Item removed from cart');
  };

  // Apply Discount to Item
  const applyItemDiscount = (itemId: string, discount: number) => {
    setCart(cart.map(item => {
      if (item.id === itemId) {
        const newTotal = (item.price * item.qty) - discount + item.tax;
        return { ...item, discount, total: newTotal };
      }
      return item;
    }));
  };

  // Edit Item
  const handleEditItem = (item: CartItem) => {
    setEditingItem(item);
    setIsEditItemDialogOpen(true);
  };

  const saveEditedItem = (discount: number, note: string) => {
    if (editingItem) {
      setCart(cart.map(item => {
        if (item.id === editingItem.id) {
          const newTotal = (item.price * item.qty) - discount + item.tax;
          return { ...item, discount, note, total: newTotal };
        }
        return item;
      }));
      toast.success('Item updated');
    }
    setIsEditItemDialogOpen(false);
    setEditingItem(null);
  };

  // Hold Sale
  const handleHoldSale = () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    const holdName = prompt('Enter name for this held sale:') || `Hold ${heldSales.length + 1}`;
    
    const newHold: HeldSale = {
      id: `HOLD-${Date.now()}`,
      cart: [...cart],
      customer: selectedCustomer,
      timestamp: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      total: grandTotal,
      name: holdName,
    };

    setHeldSales([...heldSales, newHold]);
    setCart([]);
    toast.success('Sale held successfully');
    playSound('success');
  };

  // Recall Held Sale
  const recallHeldSale = (hold: HeldSale) => {
    if (cart.length > 0) {
      if (!confirm('Current cart will be replaced. Continue?')) return;
    }

    setCart(hold.cart);
    setSelectedCustomer(hold.customer || CUSTOMERS_DATA[0]);
    setHeldSales(heldSales.filter(h => h.id !== hold.id));
    setIsHoldDialogOpen(false);
    toast.success('Sale recalled');
  };

  // Clear Cart
  const handleClearCart = () => {
    setCart([]);
    setSelectedCustomer(CUSTOMERS_DATA[0]);
    toast.info('Cart cleared');
  };

  // Complete Sale
  const completeSale = () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    if (paymentMethod === 'cash' && parseFloat(receivedAmount) < grandTotal) {
      toast.error('Insufficient payment amount');
      return;
    }

    if (paymentMethod === 'credit' && selectedCustomer.type === 'walk-in') {
      toast.error('Credit payment not available for walk-in customers');
      return;
    }

    if (paymentMethod === 'credit' && selectedCustomer.balance && selectedCustomer.creditLimit) {
      if (selectedCustomer.balance + grandTotal > selectedCustomer.creditLimit) {
        if (user.role !== 'admin') {
          toast.error('Credit limit exceeded. Admin override required.');
          return;
        } else {
          toast.warning('Credit limit exceeded - Admin override applied');
        }
      }
    }

    const saleId = `POS-${Date.now()}`;
    const now = new Date();
    const newSale: Sale = {
      id: saleId,
      date: now.toLocaleDateString('en-GB'),
      time: now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      customer: selectedCustomer.name,
      items: cart.reduce((sum, item) => sum + item.qty, 0),
      subtotal: subtotal,
      discount: totalDiscount,
      tax: totalTax,
      total: grandTotal,
      payment: paymentMethod === 'cash' ? 'Cash' : paymentMethod === 'card' ? 'Card' : paymentMethod === 'upi' ? 'UPI' : 'Credit',
      status: 'completed',
    };

    setTodaySales([newSale, ...todaySales]);
    setLastReceipt(newSale);

    if (paymentMethod === 'cash') {
      setCurrentCash(currentCash + grandTotal);
    }

    // Clear cart and reset
    setCart([]);
    setSelectedCustomer(CUSTOMERS_DATA[0]);
    setReceivedAmount('');
    setPaymentMethod('cash');
    setIsPaymentDialogOpen(false);
    setIsReceiptDialogOpen(true);

    toast.success(`Sale completed! Receipt: ${saleId}`);
    playSound('success');
  };

  // Sound Effects
  const playSound = (type: 'beep' | 'error' | 'success') => {
    // In a real app, you'd play actual sounds here
    console.log(`Sound: ${type}`);
  };

  // Print Receipt
  const printReceipt = () => {
    toast.success('Printing receipt...');
    // In real implementation, this would trigger actual printing
  };

  // Send Receipt
  const sendReceipt = (method: 'email' | 'whatsapp') => {
    toast.success(`Receipt sent via ${method === 'email' ? 'Email' : 'WhatsApp'}`);
  };

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl tracking-tight mb-2">POS - Point of Sale</h1>
          <p className="text-muted-foreground">
            Retail mart counter sales for {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}
          </p>
        </motion.div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setIsSessionDialogOpen(true)}>
            <BarChart3 className="size-4 mr-2" />
            Session: PKR {sessionStats.totalRevenue.toLocaleString()}
          </Button>
          <Button variant="outline" onClick={() => setIsHoldDialogOpen(true)}>
            <Pause className="size-4 mr-2" />
            Held ({heldSales.length})
          </Button>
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
              {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-12 gap-6">
        {/* Left Panel - Products */}
        <div className="col-span-7 space-y-4">
          {/* Barcode Scanner */}
          <Card className={`shadow-lg border-2 border-${accentColor}-200 bg-gradient-to-r ${gradientColor} bg-opacity-5`}>
            <CardContent className="py-4">
              <form onSubmit={handleBarcodeSubmit}>
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <Scan className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                    <Input
                      ref={barcodeInputRef}
                      placeholder="Scan barcode or enter product code (F1)"
                      className="pl-10 h-12 text-lg font-mono"
                      value={barcodeInput}
                      onChange={(e) => setBarcodeInput(e.target.value)}
                    />
                  </div>
                  <Button type="submit" size="lg" className={`bg-gradient-to-r ${gradientColor}`}>
                    <Zap className="size-5" />
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Search & Filters */}
          <Card className="shadow-lg">
            <CardContent className="py-4 space-y-3">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    ref={searchInputRef}
                    placeholder="Search products by name or code (F2)"
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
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
              </div>

              {/* Category Filter */}
              <div className="flex gap-2 flex-wrap">
                {CATEGORIES.map(category => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                    className={selectedCategory === category ? `bg-gradient-to-r ${gradientColor}` : ''}
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Products Grid/List */}
          <ScrollArea className="h-[600px]">
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-3 gap-3">
                {filteredProducts.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.02 }}
                  >
                    <Card 
                      className="cursor-pointer hover:shadow-xl transition-all border-2 hover:border-indigo-300"
                      onClick={() => addToCart(product)}
                    >
                      <CardContent className="p-4">
                        <div className="aspect-square bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg mb-3 flex items-center justify-center">
                          <Package className="size-12 text-slate-400" />
                        </div>
                        <h3 className="font-medium text-sm mb-1 line-clamp-2">{product.name}</h3>
                        <Badge variant="outline" className="text-xs mb-2">{product.code}</Badge>
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-bold text-indigo-600">
                            PKR {getProductPrice(product)}
                          </span>
                          <Badge variant="outline" className={product.stock < 30 ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}>
                            {product.stock}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredProducts.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.02 }}
                  >
                    <Card 
                      className="cursor-pointer hover:shadow-lg transition-all"
                      onClick={() => addToCart(product)}
                    >
                      <CardContent className="py-3 px-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-medium">{product.name}</h3>
                            <div className="flex gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">{product.code}</Badge>
                              <Badge variant="outline" className="text-xs">{product.category}</Badge>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xl font-bold text-indigo-600">PKR {getProductPrice(product)}</div>
                            <Badge variant="outline" className={product.stock < 30 ? 'bg-red-50 text-red-700 text-xs' : 'bg-green-50 text-green-700 text-xs'}>
                              Stock: {product.stock}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Right Panel - Cart */}
        <div className="col-span-5 space-y-4">
          {/* Customer Selection */}
          <Card className="shadow-lg border-2 border-purple-200">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Customer</CardTitle>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setIsCustomerDialogOpen(true)}
                >
                  <User className="size-3 mr-1" />
                  Change
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{selectedCustomer.name}</span>
                  <Badge variant="outline" className={
                    selectedCustomer.priceGroup === 'retail' ? 'bg-blue-50 text-blue-700' :
                    selectedCustomer.priceGroup === 'wholesale' ? 'bg-green-50 text-green-700' :
                    'bg-purple-50 text-purple-700'
                  }>
                    {selectedCustomer.priceGroup?.toUpperCase()}
                  </Badge>
                </div>
                {selectedCustomer.type === 'registered' && (
                  <div className="text-xs text-muted-foreground space-y-1">
                    <div className="flex justify-between">
                      <span>Balance:</span>
                      <span className="font-medium">PKR {selectedCustomer.balance?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Credit Limit:</span>
                      <span className="font-medium">PKR {selectedCustomer.creditLimit?.toLocaleString()}</span>
                    </div>
                    {selectedCustomer.phone && (
                      <div className="flex items-center gap-1 text-xs">
                        <Phone className="size-3" />
                        {selectedCustomer.phone}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Cart Items */}
          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Cart ({cart.length} items)</CardTitle>
                {cart.length > 0 && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={handleClearCart}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="size-3 mr-1" />
                    Clear
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <AnimatePresence>
                  {cart.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <ShoppingCart className="size-12 mx-auto mb-3 opacity-50" />
                      <p>Cart is empty</p>
                      <p className="text-xs mt-1">Scan or click products to add</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {cart.map((item, index) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <Card className="border">
                            <CardContent className="p-3">
                              <div className="space-y-2">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <h4 className="font-medium text-sm">{item.name}</h4>
                                    <Badge variant="outline" className="text-xs mt-1">{item.code}</Badge>
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-6 text-red-600 hover:bg-red-50"
                                    onClick={() => removeFromCart(item.id)}
                                  >
                                    <X className="size-3" />
                                  </Button>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      className="size-7"
                                      onClick={() => updateQuantity(item.id, item.qty - 1)}
                                    >
                                      <Minus className="size-3" />
                                    </Button>
                                    <span className="w-8 text-center font-medium">{item.qty}</span>
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      className="size-7"
                                      onClick={() => updateQuantity(item.id, item.qty + 1)}
                                    >
                                      <Plus className="size-3" />
                                    </Button>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-sm text-muted-foreground">@ PKR {item.price}</div>
                                    <div className="font-bold text-indigo-600">PKR {item.total.toLocaleString()}</div>
                                  </div>
                                </div>

                                {item.discount > 0 && (
                                  <div className="flex items-center justify-between text-xs text-green-600">
                                    <span>Discount:</span>
                                    <span>- PKR {item.discount}</span>
                                  </div>
                                )}

                                {item.note && (
                                  <div className="text-xs text-muted-foreground italic">
                                    Note: {item.note}
                                  </div>
                                )}

                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="w-full h-7 text-xs"
                                  onClick={() => handleEditItem(item)}
                                >
                                  <Edit2 className="size-3 mr-1" />
                                  Edit Item
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </AnimatePresence>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Cart Summary */}
          {cart.length > 0 && (
            <Card className="shadow-lg border-2 border-indigo-200">
              <CardContent className="pt-6 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-medium">PKR {subtotal.toLocaleString()}</span>
                </div>
                {totalDiscount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount:</span>
                    <span className="font-medium">- PKR {totalDiscount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax (5%):</span>
                  <span className="font-medium">PKR {totalTax.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg">
                  <span className="font-bold">Total:</span>
                  <span className="font-bold text-indigo-600">PKR {grandTotal.toLocaleString()}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={handleHoldSale}
                    className="h-11"
                  >
                    <Pause className="size-4 mr-2" />
                    Hold
                  </Button>
                  <Button
                    className={`h-11 bg-gradient-to-r ${gradientColor} shadow-lg`}
                    onClick={() => setIsPaymentDialogOpen(true)}
                  >
                    <CreditCard className="size-4 mr-2" />
                    Payment
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Payment Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">Process Payment</DialogTitle>
            <DialogDescription>
              Total Amount: PKR {grandTotal.toLocaleString()}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Payment Method Selection */}
            <div className="grid grid-cols-4 gap-2">
              <Button
                variant={paymentMethod === 'cash' ? 'default' : 'outline'}
                className={paymentMethod === 'cash' ? `bg-gradient-to-r ${gradientColor}` : ''}
                onClick={() => setPaymentMethod('cash')}
              >
                <Banknote className="size-4 mr-2" />
                Cash
              </Button>
              <Button
                variant={paymentMethod === 'card' ? 'default' : 'outline'}
                className={paymentMethod === 'card' ? `bg-gradient-to-r ${gradientColor}` : ''}
                onClick={() => setPaymentMethod('card')}
              >
                <CreditCard className="size-4 mr-2" />
                Card
              </Button>
              <Button
                variant={paymentMethod === 'upi' ? 'default' : 'outline'}
                className={paymentMethod === 'upi' ? `bg-gradient-to-r ${gradientColor}` : ''}
                onClick={() => setPaymentMethod('upi')}
              >
                <Wallet className="size-4 mr-2" />
                UPI/Mobile
              </Button>
              <Button
                variant={paymentMethod === 'credit' ? 'default' : 'outline'}
                className={paymentMethod === 'credit' ? `bg-gradient-to-r ${gradientColor}` : ''}
                onClick={() => setPaymentMethod('credit')}
                disabled={selectedCustomer.type === 'walk-in'}
              >
                <DollarSign className="size-4 mr-2" />
                Credit
              </Button>
            </div>

            {/* Payment Method Specific Fields */}
            {paymentMethod === 'cash' && (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Amount Received</Label>
                  <Input
                    type="number"
                    placeholder="Enter amount"
                    value={receivedAmount}
                    onChange={(e) => setReceivedAmount(e.target.value)}
                    className="text-lg h-12"
                  />
                </div>
                {receivedAmount && parseFloat(receivedAmount) >= grandTotal && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-green-700 font-medium">Change to Return:</span>
                      <span className="text-2xl font-bold text-green-700">
                        PKR {changeAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}
                
                {/* Quick Amount Buttons */}
                <div className="grid grid-cols-5 gap-2">
                  {[1000, 2000, 5000, 10000].map(amount => (
                    <Button
                      key={amount}
                      variant="outline"
                      size="sm"
                      onClick={() => setReceivedAmount(amount.toString())}
                    >
                      {amount}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setReceivedAmount(grandTotal.toString())}
                  >
                    Exact
                  </Button>
                </div>
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="space-y-2">
                <Label>Card Reference Number</Label>
                <Input
                  placeholder="Enter reference number"
                  value={cardReferenceNo}
                  onChange={(e) => setCardReferenceNo(e.target.value)}
                />
              </div>
            )}

            {paymentMethod === 'credit' && selectedCustomer.type === 'registered' && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Current Balance:</span>
                  <span className="font-medium">PKR {selectedCustomer.balance?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>This Sale:</span>
                  <span className="font-medium">PKR {grandTotal.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold">
                  <span>New Balance:</span>
                  <span className={`${(selectedCustomer.balance || 0) + grandTotal > (selectedCustomer.creditLimit || 0) ? 'text-red-600' : 'text-blue-600'}`}>
                    PKR {((selectedCustomer.balance || 0) + grandTotal).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Credit Limit:</span>
                  <span>PKR {selectedCustomer.creditLimit?.toLocaleString()}</span>
                </div>
                {(selectedCustomer.balance || 0) + grandTotal > (selectedCustomer.creditLimit || 0) && (
                  <div className="flex items-center gap-2 text-red-600 text-xs mt-2">
                    <AlertCircle className="size-4" />
                    <span>Credit limit exceeded - Admin override required</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              className={`bg-gradient-to-r ${gradientColor} min-w-32`}
              onClick={completeSale}
              disabled={
                (paymentMethod === 'cash' && (!receivedAmount || parseFloat(receivedAmount) < grandTotal)) ||
                (paymentMethod === 'card' && !cardReferenceNo) ||
                (paymentMethod === 'credit' && selectedCustomer.type === 'walk-in')
              }
            >
              <Check className="size-4 mr-2" />
              Complete Sale
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Customer Selection Dialog */}
      <Dialog open={isCustomerDialogOpen} onOpenChange={setIsCustomerDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Select Customer</DialogTitle>
            <DialogDescription>Choose a customer for this transaction</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {CUSTOMERS_DATA.map(customer => (
              <Card
                key={customer.id}
                className={`cursor-pointer hover:shadow-md transition-all ${
                  selectedCustomer.id === customer.id ? 'border-2 border-indigo-500 bg-indigo-50' : ''
                }`}
                onClick={() => {
                  setSelectedCustomer(customer);
                  setIsCustomerDialogOpen(false);
                  toast.success(`Customer changed to ${customer.name}`);
                }}
              >
                <CardContent className="py-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">{customer.name}</h3>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="outline" className={
                          customer.priceGroup === 'retail' ? 'bg-blue-50 text-blue-700 text-xs' :
                          customer.priceGroup === 'wholesale' ? 'bg-green-50 text-green-700 text-xs' :
                          'bg-purple-50 text-purple-700 text-xs'
                        }>
                          {customer.priceGroup?.toUpperCase()}
                        </Badge>
                        {customer.type === 'registered' && (
                          <Badge variant="outline" className="text-xs">Registered</Badge>
                        )}
                      </div>
                      {customer.phone && (
                        <p className="text-xs text-muted-foreground mt-1">{customer.phone}</p>
                      )}
                    </div>
                    {customer.type === 'registered' && (
                      <div className="text-right text-xs">
                        <div className="text-muted-foreground">Balance</div>
                        <div className="font-bold text-sm">PKR {customer.balance?.toLocaleString()}</div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCustomerDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Held Sales Dialog */}
      <Dialog open={isHoldDialogOpen} onOpenChange={setIsHoldDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Held Sales ({heldSales.length})</DialogTitle>
            <DialogDescription>Recall or delete held sales</DialogDescription>
          </DialogHeader>

          <ScrollArea className="h-96">
            {heldSales.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Pause className="size-12 mx-auto mb-3 opacity-50" />
                <p>No held sales</p>
              </div>
            ) : (
              <div className="space-y-2">
                {heldSales.map(hold => (
                  <Card key={hold.id} className="hover:shadow-md transition-all">
                    <CardContent className="py-3">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{hold.name || hold.id}</h3>
                            <Badge variant="outline" className="text-xs">{hold.timestamp}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {hold.customer?.name} • {hold.cart.length} items
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="font-bold text-lg">PKR {hold.total.toLocaleString()}</div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => recallHeldSale(hold)}
                              className={`bg-gradient-to-r ${gradientColor}`}
                            >
                              <Play className="size-3 mr-1" />
                              Recall
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setHeldSales(heldSales.filter(h => h.id !== hold.id));
                                toast.info('Held sale deleted');
                              }}
                              className="text-red-600"
                            >
                              <Trash2 className="size-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsHoldDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Receipt Dialog */}
      <Dialog open={isReceiptDialogOpen} onOpenChange={setIsReceiptDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Sale Completed!</DialogTitle>
            <DialogDescription className="text-center">
              Your transaction has been processed successfully
            </DialogDescription>
          </DialogHeader>

          {lastReceipt && (
            <div className="space-y-4">
              <div className="text-center py-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                <Check className="size-16 mx-auto mb-3 text-green-600" />
                <div className="text-3xl font-bold text-green-700">
                  PKR {lastReceipt.total.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  Receipt: {lastReceipt.id}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" onClick={printReceipt} className="flex-col h-auto py-3">
                  <Printer className="size-5 mb-1" />
                  <span className="text-xs">Print</span>
                </Button>
                <Button variant="outline" onClick={() => sendReceipt('email')} className="flex-col h-auto py-3">
                  <Mail className="size-5 mb-1" />
                  <span className="text-xs">Email</span>
                </Button>
                <Button variant="outline" onClick={() => sendReceipt('whatsapp')} className="flex-col h-auto py-3">
                  <MessageSquare className="size-5 mb-1" />
                  <span className="text-xs">WhatsApp</span>
                </Button>
              </div>

              <Button
                className={`w-full bg-gradient-to-r ${gradientColor}`}
                onClick={() => setIsReceiptDialogOpen(false)}
              >
                New Sale
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Item Dialog */}
      <Dialog open={isEditItemDialogOpen} onOpenChange={setIsEditItemDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Item</DialogTitle>
            <DialogDescription>{editingItem?.name}</DialogDescription>
          </DialogHeader>

          {editingItem && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Discount Amount (PKR)</Label>
                <Input
                  type="number"
                  placeholder="0"
                  defaultValue={editingItem.discount}
                  id="discount-input"
                />
              </div>
              <div className="space-y-2">
                <Label>Note / Special Instructions</Label>
                <Textarea
                  placeholder="Add note..."
                  defaultValue={editingItem.note || ''}
                  id="note-input"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditItemDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                const discountInput = document.getElementById('discount-input') as HTMLInputElement;
                const noteInput = document.getElementById('note-input') as HTMLTextAreaElement;
                saveEditedItem(
                  parseFloat(discountInput.value) || 0,
                  noteInput.value
                );
              }}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Session Summary Dialog */}
      <Dialog open={isSessionDialogOpen} onOpenChange={setIsSessionDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Today's Session Summary</DialogTitle>
            <DialogDescription>
              Started at {sessionStartTime} • {new Date().toLocaleDateString('en-GB')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Receipt className="size-8 mx-auto mb-2 text-indigo-600" />
                    <div className="text-2xl font-bold">{sessionStats.totalSales}</div>
                    <div className="text-xs text-muted-foreground">Total Sales</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <DollarSign className="size-8 mx-auto mb-2 text-green-600" />
                    <div className="text-2xl font-bold">{sessionStats.totalRevenue.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">Revenue (PKR)</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Package className="size-8 mx-auto mb-2 text-purple-600" />
                    <div className="text-2xl font-bold">{sessionStats.itemsSold}</div>
                    <div className="text-xs text-muted-foreground">Items Sold</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Payment Methods</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Cash Sales:</span>
                  <span className="font-medium">{sessionStats.cashSales}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Card Sales:</span>
                  <span className="font-medium">{sessionStats.cardSales}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span>Opening Cash:</span>
                  <span className="font-medium">PKR {openingCash.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Current Cash:</span>
                  <span className="font-medium text-green-600">PKR {currentCash.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Recent Sales</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-48">
                  {todaySales.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      No sales yet
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {todaySales.slice(0, 10).map(sale => (
                        <div key={sale.id} className="flex items-center justify-between text-sm py-2 border-b">
                          <div>
                            <div className="font-medium">{sale.id}</div>
                            <div className="text-xs text-muted-foreground">{sale.time} • {sale.customer}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">PKR {sale.total.toLocaleString()}</div>
                            <Badge variant="outline" className="text-xs">{sale.payment}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSessionDialogOpen(false)}>
              Close
            </Button>
            <Button className={`bg-gradient-to-r ${gradientColor}`}>
              <Download className="size-4 mr-2" />
              Export Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
