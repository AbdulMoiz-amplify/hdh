import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { 
  CreditCard, ShoppingCart, Plus, Minus, Trash2, Search, Receipt, DollarSign,
  User, Users, Pause, Play, Printer, Calculator, Percent, Clock, BarChart3,
  Upload, Download, Grid3x3, List, Tag, Save, X, Check, AlertCircle, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner@2.0.3';
import { Separator } from '../ui/separator';
import { Textarea } from '../ui/textarea';
import { ImportDialog } from '../ImportDialog';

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

const AVAILABLE_PRODUCTS: Product[] = [
  { id: 'P1', name: 'Tapal Tea 900g', code: 'AN-001', retailPrice: 850, wholePrice: 820, distPrice: 750, stock: 45, category: 'Beverages' },
  { id: 'P2', name: 'National Salt 800g', code: 'AN-002', retailPrice: 45, wholePrice: 42, distPrice: 38, stock: 120, category: 'Spices' },
  { id: 'P3', name: 'Dalda Oil 1L', code: 'AN-003', retailPrice: 680, wholePrice: 650, distPrice: 620, stock: 35, category: 'Oils' },
  { id: 'P4', name: 'Coca Cola 1.5L', code: 'FL-001', retailPrice: 95, wholePrice: 88, distPrice: 80, stock: 200, category: 'Beverages' },
  { id: 'P5', name: 'Rice Basmati 5kg', code: 'AN-004', retailPrice: 950, wholePrice: 900, distPrice: 850, stock: 28, category: 'Rice' },
  { id: 'P6', name: 'Pepsi 1.5L', code: 'FL-002', retailPrice: 90, wholePrice: 85, distPrice: 75, stock: 150, category: 'Beverages' },
  { id: 'P7', name: 'Sprite 1.5L', code: 'FL-003', retailPrice: 90, wholePrice: 85, distPrice: 75, stock: 180, category: 'Beverages' },
  { id: 'P8', name: 'Nestle Milk Pack 1L', code: 'AN-005', retailPrice: 280, wholePrice: 270, distPrice: 255, stock: 60, category: 'Dairy' },
  { id: 'P9', name: 'Lays Chips (Family)', code: 'AN-006', retailPrice: 120, wholePrice: 110, distPrice: 100, stock: 95, category: 'Snacks' },
  { id: 'P10', name: 'Shan Biryani Masala', code: 'AN-007', retailPrice: 65, wholePrice: 60, distPrice: 55, stock: 140, category: 'Spices' },
  { id: 'P11', name: 'Lifebuoy Soap', code: 'AN-008', retailPrice: 95, wholePrice: 90, distPrice: 85, stock: 75, category: 'Personal Care' },
  { id: 'P12', name: 'Surf Excel 1kg', code: 'AN-009', retailPrice: 480, wholePrice: 460, distPrice: 440, stock: 50, category: 'Detergents' },
];

const CUSTOMERS_DATA: Customer[] = [
  { id: 'C-001', name: 'Walk-In Customer', phone: '', type: 'walk-in', priceGroup: 'retail' },
  { id: 'C-002', name: 'Ahmed Traders', phone: '0300-1234567', type: 'registered', creditLimit: 500000, balance: 45000, priceGroup: 'wholesale' },
  { id: 'C-003', name: 'Karachi Store', phone: '0321-9876543', type: 'registered', creditLimit: 300000, balance: 120000, priceGroup: 'retail' },
  { id: 'C-004', name: 'Metro Wholesale', phone: '0333-5554444', type: 'registered', creditLimit: 800000, balance: 250000, priceGroup: 'distribution' },
];

const SALES_DATA: Sale[] = [
  { id: 'POS-001', date: '18/11/2024', time: '14:30', customer: 'Walk-In', items: 5, subtotal: 2850, discount: 50, tax: 140, total: 2940, payment: 'Cash', status: 'completed' },
  { id: 'POS-002', date: '18/11/2024', time: '14:15', customer: 'Ahmed Traders', items: 12, subtotal: 8500, discount: 200, tax: 415, total: 8715, payment: 'Credit', status: 'completed' },
  { id: 'POS-003', date: '18/11/2024', time: '13:45', customer: 'Walk-In', items: 3, subtotal: 1250, discount: 0, tax: 63, total: 1313, payment: 'Card', status: 'completed' },
];

export function POS({ user, company }: POSProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer>(CUSTOMERS_DATA[0]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const [isHoldDialogOpen, setIsHoldDialogOpen] = useState(false);
  const [isDiscountDialogOpen, setIsDiscountDialogOpen] = useState(false);
  const [isDailySummaryOpen, setIsDailySummaryOpen] = useState(false);
  const [isProductImportOpen, setIsProductImportOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'credit'>('cash');
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [globalDiscount, setGlobalDiscount] = useState<number>(0);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [heldSales, setHeldSales] = useState<HeldSale[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [notes, setNotes] = useState('');

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  const filteredProducts = AVAILABLE_PRODUCTS.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', ...Array.from(new Set(AVAILABLE_PRODUCTS.map(p => p.category)))];

  const getPrice = (product: Product): number => {
    if (!selectedCustomer.priceGroup) return product.retailPrice;
    switch (selectedCustomer.priceGroup) {
      case 'distribution': return product.distPrice;
      case 'wholesale': return product.wholePrice;
      case 'retail': return product.retailPrice;
      default: return product.retailPrice;
    }
  };

  const calculateItemTotals = (item: CartItem) => {
    const subtotal = item.price * item.qty;
    const discountAmount = item.discount;
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = taxableAmount * 0.05; // 5% tax
    return subtotal - discountAmount + taxAmount;
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const discountAmount = discountType === 'percentage' 
    ? (subtotal * globalDiscount / 100)
    : globalDiscount;
  const taxableAmount = subtotal - discountAmount;
  const tax = taxableAmount * 0.05; // 5% GST
  const total = taxableAmount + tax;
  const change = amountPaid - total;

  const addToCart = (product: Product) => {
    const price = getPrice(product);
    const existing = cart.find(item => item.id === product.id);
    
    if (existing) {
      updateQuantity(product.id, existing.qty + 1);
    } else {
      const newItem: CartItem = {
        id: product.id,
        name: product.name,
        code: product.code,
        price: price,
        qty: 1,
        discount: 0,
        tax: 0,
        total: price
      };
      setCart([...cart, newItem]);
    }
    toast.success(`${product.name} added to cart`);
  };

  const updateQuantity = (id: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart(cart.map(item =>
      item.id === id ? { ...item, qty, total: calculateItemTotals({ ...item, qty }) } : item
    ));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
    toast.success('Item removed from cart');
  };

  const clearCart = () => {
    setCart([]);
    setGlobalDiscount(0);
    setNotes('');
    setSelectedCustomer(CUSTOMERS_DATA[0]);
    toast.success('Cart cleared');
  };

  const holdSale = () => {
    if (cart.length === 0) {
      toast.error('Cart is empty!');
      return;
    }
    const heldSale: HeldSale = {
      id: `HOLD-${Date.now()}`,
      cart: [...cart],
      customer: selectedCustomer,
      timestamp: new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' }),
      total: total
    };
    setHeldSales([...heldSales, heldSale]);
    clearCart();
    toast.success('Sale held successfully');
  };

  const resumeSale = (heldSale: HeldSale) => {
    setCart(heldSale.cart);
    setSelectedCustomer(heldSale.customer || CUSTOMERS_DATA[0]);
    setHeldSales(heldSales.filter(s => s.id !== heldSale.id));
    setIsHoldDialogOpen(false);
    toast.success('Sale resumed');
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error('Cart is empty!');
      return;
    }
    
    // Check credit limit if using credit
    if (selectedCustomer.type === 'registered' && paymentMethod === 'credit') {
      const newBalance = (selectedCustomer.balance || 0) + total;
      if (newBalance > (selectedCustomer.creditLimit || 0)) {
        toast.error('Credit limit exceeded! Please choose another payment method.');
        return;
      }
    }
    
    setAmountPaid(total);
    setIsCheckoutOpen(true);
  };

  const confirmSale = () => {
    if (paymentMethod !== 'credit' && amountPaid < total) {
      toast.error('Insufficient payment amount!');
      return;
    }
    
    const saleId = `POS-${String(SALES_DATA.length + 1).padStart(3, '0')}`;
    toast.success(`Sale ${saleId} completed successfully!`, {
      description: `Total: PKR ${total.toLocaleString()} | Change: PKR ${change >= 0 ? change.toLocaleString() : 0}`
    });
    
    // Print receipt (simulated)
    setTimeout(() => {
      toast.success('Receipt printed', { icon: <Printer className="size-4" /> });
    }, 500);
    
    clearCart();
    setIsCheckoutOpen(false);
    setAmountPaid(0);
    setPaymentMethod('cash');
  };

  const applyDiscount = () => {
    setIsDiscountDialogOpen(false);
    toast.success('Discount applied');
  };

  const handleImportProducts = async (data: any[]) => {
    try {
      toast.success(`Would import ${data.length} products`);
      return { success: true, message: `Ready to import ${data.length} products` };
    } catch (error) {
      return { success: false, message: 'Failed to import products', errors: [String(error)] };
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex gap-6 p-6">
      {/* Products Section - 60% */}
      <div className="flex-1 space-y-4 overflow-hidden flex flex-col">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start justify-between"
        >
          <div>
            <h1 className="text-4xl tracking-tight mb-2">POS - Point of Sale</h1>
            <p className="text-muted-foreground">
              Retail mart counter sales for {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setIsDailySummaryOpen(true)}
            >
              <BarChart3 className="size-4 mr-2" />
              Daily Summary
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setIsProductImportOpen(true)}
            >
              <Upload className="size-4 mr-2" />
              Import Products
            </Button>
          </div>
        </motion.div>

        {/* Search and Filters */}
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
            <Input
              placeholder="Search products by name, code, or barcode..."
              className="pl-11 h-11 text-base"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48 h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.filter(c => c !== 'all').map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex border rounded-lg overflow-hidden">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-none"
              onClick={() => setViewMode('grid')}
            >
              <Grid3x3 className="size-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-none"
              onClick={() => setViewMode('list')}
            >
              <List className="size-4" />
            </Button>
          </div>
        </div>

        {/* Products Grid/List */}
        <div className="flex-1 overflow-auto">
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <Card
                    className="cursor-pointer hover:shadow-lg transition-all border-border/50 group h-full"
                    onClick={() => addToCart(product)}
                  >
                    <CardContent className="pt-4 pb-3">
                      <div className="size-14 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                        <ShoppingCart className="size-7 text-indigo-600" />
                      </div>
                      <h3 className="font-medium mb-1 text-sm line-clamp-2">{product.name}</h3>
                      <Badge variant="outline" className="font-mono text-xs mb-2">{product.code}</Badge>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-lg font-bold text-indigo-600">PKR {getPrice(product)}</span>
                        <Badge variant="outline" className={product.stock > 20 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}>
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
              {filteredProducts.map((product) => (
                <Card
                  key={product.id}
                  className="cursor-pointer hover:shadow-md transition-all border-border/50"
                  onClick={() => addToCart(product)}
                >
                  <CardContent className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="size-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg flex items-center justify-center">
                        <ShoppingCart className="size-6 text-indigo-600" />
                      </div>
                      <div>
                        <h3 className="font-medium">{product.name}</h3>
                        <div className="flex items-center gap-3 mt-1">
                          <Badge variant="outline" className="font-mono text-xs">{product.code}</Badge>
                          <span className="text-xs text-muted-foreground">{product.category}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <Badge variant="outline" className={product.stock > 20 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}>
                        Stock: {product.stock}
                      </Badge>
                      <span className="text-xl font-bold text-indigo-600 min-w-[100px] text-right">PKR {getPrice(product)}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart Section - 40% */}
      <div className="w-[480px] flex flex-col bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className={`p-5 bg-gradient-to-r ${gradientColor} text-white`}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-2xl">Current Sale</h2>
            <Badge variant="secondary" className="bg-white/20 text-white border-white/30 px-3 py-1">
              {cart.length} items
            </Badge>
          </div>
          
          {/* Customer Selection */}
          <div
            className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3 cursor-pointer hover:bg-white/20 transition-all"
            onClick={() => setIsCustomerDialogOpen(true)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="size-5" />
                <div>
                  <p className="text-sm opacity-80">Customer</p>
                  <p className="font-medium">{selectedCustomer.name}</p>
                </div>
              </div>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                {selectedCustomer.priceGroup?.toUpperCase()}
              </Badge>
            </div>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-auto p-4 space-y-2">
          <AnimatePresence>
            {cart.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <ShoppingCart className="size-20 mx-auto mb-4 opacity-20" />
                <p className="text-lg">Cart is empty</p>
                <p className="text-sm mt-1">Click on products to add</p>
              </div>
            ) : (
              cart.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: index * 0.03 }}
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
                          className="size-7 hover:bg-red-50 hover:text-red-700 flex-shrink-0"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="icon"
                            className="size-7"
                            onClick={() => updateQuantity(item.id, item.qty - 1)}
                          >
                            <Minus className="size-3" />
                          </Button>
                          <span className="w-10 text-center font-medium text-sm">{item.qty}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="size-7"
                            onClick={() => updateQuantity(item.id, item.qty + 1)}
                          >
                            <Plus className="size-3" />
                          </Button>
                        </div>
                        <span className="font-bold text-indigo-600">PKR {(item.price * item.qty).toLocaleString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Totals and Actions */}
        <div className="p-5 border-t border-border bg-secondary/20 space-y-4">
          {/* Totals */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">PKR {subtotal.toLocaleString()}</span>
            </div>
            {globalDiscount > 0 && (
              <div className="flex justify-between text-sm text-emerald-600">
                <span>Discount ({discountType === 'percentage' ? `${globalDiscount}%` : 'Fixed'})</span>
                <span>- PKR {discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax (5% GST)</span>
              <span className="font-medium">PKR {tax.toLocaleString()}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-xl font-bold pt-1">
              <span>Total</span>
              <span className="text-indigo-600">PKR {total.toLocaleString()}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDiscountDialogOpen(true)}
              disabled={cart.length === 0}
              className="h-10"
            >
              <Percent className="size-4 mr-1" />
              Discount
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={holdSale}
              disabled={cart.length === 0}
              className="h-10"
            >
              <Pause className="size-4 mr-1" />
              Hold
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsHoldDialogOpen(true)}
              disabled={heldSales.length === 0}
              className="h-10"
            >
              <Play className="size-4 mr-1" />
              Resume
            </Button>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 h-12"
              onClick={clearCart}
              disabled={cart.length === 0}
            >
              <Trash2 className="size-4 mr-2" />
              Clear
            </Button>
            <Button
              className={`flex-1 h-12 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 shadow-lg shadow-emerald-500/30`}
              onClick={handleCheckout}
              disabled={cart.length === 0}
            >
              <CreditCard className="size-5 mr-2" />
              Checkout
            </Button>
          </div>
        </div>
      </div>

      {/* Customer Selection Dialog */}
      <Dialog open={isCustomerDialogOpen} onOpenChange={setIsCustomerDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Select Customer</DialogTitle>
            <DialogDescription>Choose customer to apply appropriate pricing</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-[400px] overflow-auto">
            {CUSTOMERS_DATA.map((customer) => (
              <Card
                key={customer.id}
                className={`cursor-pointer transition-all ${
                  selectedCustomer.id === customer.id
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-border hover:shadow-md'
                }`}
                onClick={() => {
                  setSelectedCustomer(customer);
                  // Recalculate cart prices based on new customer
                  setCart(cart.map(item => {
                    const product = AVAILABLE_PRODUCTS.find(p => p.id === item.id);
                    if (product) {
                      const newPrice = customer.priceGroup === 'distribution' ? product.distPrice :
                                     customer.priceGroup === 'wholesale' ? product.wholePrice :
                                     product.retailPrice;
                      return { ...item, price: newPrice };
                    }
                    return item;
                  }));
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
                        <h4 className="font-medium">{customer.name}</h4>
                        {customer.phone && <p className="text-sm text-muted-foreground">{customer.phone}</p>}
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="mb-2">
                        {customer.priceGroup?.toUpperCase()}
                      </Badge>
                      {customer.type === 'registered' && (
                        <div className="text-xs text-muted-foreground">
                          <p>Balance: PKR {customer.balance?.toLocaleString()}</p>
                          <p>Limit: PKR {customer.creditLimit?.toLocaleString()}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Checkout Dialog */}
      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Complete Sale</DialogTitle>
            <DialogDescription>Process payment and print receipt</DialogDescription>
          </DialogHeader>
          <div className="space-y-5">
            {/* Summary */}
            <div className="p-4 bg-secondary/50 rounded-xl space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Customer</span>
                <span className="font-medium">{selectedCustomer.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Items</span>
                <span className="font-medium">{cart.length}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center pt-1">
                <span className="text-muted-foreground">Total Amount</span>
                <span className="text-2xl font-bold text-indigo-600">PKR {total.toLocaleString()}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-2">
              <Label>Payment Method *</Label>
              <Select value={paymentMethod} onValueChange={(v: 'cash' | 'card' | 'credit') => setPaymentMethod(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="card">Debit/Credit Card</SelectItem>
                  {selectedCustomer.type === 'registered' && (
                    <SelectItem value="credit">On Credit</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Amount Paid (only for cash/card) */}
            {paymentMethod !== 'credit' && (
              <div className="space-y-2">
                <Label>Amount Paid</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">PKR</span>
                  <Input
                    type="number"
                    className="pl-14"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
            )}

            {/* Change Display */}
            {paymentMethod !== 'credit' && change >= 0 && amountPaid > 0 && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                <div className="flex justify-between items-center">
                  <span className="text-emerald-800 font-medium">Change to Return</span>
                  <span className="text-xl font-bold text-emerald-600">PKR {change.toLocaleString()}</span>
                </div>
              </div>
            )}

            {/* Insufficient Amount Warning */}
            {paymentMethod !== 'credit' && amountPaid > 0 && amountPaid < total && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-center gap-2">
                  <AlertCircle className="size-5 text-red-600" />
                  <div className="flex-1">
                    <span className="text-red-800 font-medium">Insufficient Amount</span>
                    <p className="text-sm text-red-600 mt-1">
                      Short by PKR {(total - amountPaid).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Credit Limit Warning */}
            {paymentMethod === 'credit' && selectedCustomer.type === 'registered' && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-blue-800">Current Balance</span>
                    <span className="font-medium">PKR {selectedCustomer.balance?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-800">New Balance</span>
                    <span className="font-medium">PKR {((selectedCustomer.balance || 0) + total).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-800">Credit Limit</span>
                    <span className="font-medium">PKR {selectedCustomer.creditLimit?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Notes */}
            <div className="space-y-2">
              <Label>Notes (Optional)</Label>
              <Textarea 
                placeholder="Add any notes for this sale..." 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCheckoutOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-gradient-to-r from-emerald-600 to-emerald-700"
              onClick={confirmSale}
              disabled={paymentMethod !== 'credit' && amountPaid < total}
            >
              <Check className="size-4 mr-2" />
              Complete Sale & Print
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Discount Dialog */}
      <Dialog open={isDiscountDialogOpen} onOpenChange={setIsDiscountDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply Discount</DialogTitle>
            <DialogDescription>Add discount to the entire sale</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Discount Type</Label>
              <Select value={discountType} onValueChange={(v: 'percentage' | 'fixed') => setDiscountType(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage (%)</SelectItem>
                  <SelectItem value="fixed">Fixed Amount (PKR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Discount Value</Label>
              <Input
                type="number"
                value={globalDiscount}
                onChange={(e) => setGlobalDiscount(parseFloat(e.target.value) || 0)}
                placeholder={discountType === 'percentage' ? 'Enter percentage' : 'Enter amount'}
              />
            </div>
            <div className="p-3 bg-secondary rounded-lg">
              <div className="flex justify-between text-sm mb-1">
                <span>Subtotal</span>
                <span>PKR {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-emerald-600 font-medium">
                <span>Discount</span>
                <span>- PKR {discountAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setGlobalDiscount(0);
              setIsDiscountDialogOpen(false);
            }}>
              Remove Discount
            </Button>
            <Button onClick={applyDiscount}>
              Apply Discount
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Held Sales Dialog */}
      <Dialog open={isHoldDialogOpen} onOpenChange={setIsHoldDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Held Sales</DialogTitle>
            <DialogDescription>Resume a previously held sale</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-[400px] overflow-auto">
            {heldSales.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Pause className="size-12 mx-auto mb-3 opacity-30" />
                <p>No held sales</p>
              </div>
            ) : (
              heldSales.map((sale) => (
                <Card key={sale.id} className="cursor-pointer hover:shadow-md transition-all" onClick={() => resumeSale(sale)}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{sale.customer?.name || 'Walk-In'}</h4>
                        <p className="text-sm text-muted-foreground">{sale.timestamp}</p>
                        <p className="text-xs text-muted-foreground mt-1">{sale.cart.length} items</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-indigo-600">PKR {sale.total.toLocaleString()}</p>
                        <Button size="sm" variant="outline" className="mt-2">
                          <Play className="size-3 mr-1" />
                          Resume
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Daily Summary Dialog */}
      <Dialog open={isDailySummaryOpen} onOpenChange={setIsDailySummaryOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Daily Sales Summary</DialogTitle>
            <DialogDescription>Today's sales overview - {new Date().toLocaleDateString('en-PK', { dateStyle: 'full', timeZone: 'Asia/Karachi' })}</DialogDescription>
          </DialogHeader>
          
          {/* Summary Cards */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground mb-1">Total Sales</p>
                <p className="text-2xl font-bold">{SALES_DATA.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground mb-1">Revenue</p>
                <p className="text-2xl font-bold text-emerald-600">
                  PKR {SALES_DATA.reduce((sum, s) => sum + s.total, 0).toLocaleString()}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground mb-1">Items Sold</p>
                <p className="text-2xl font-bold">{SALES_DATA.reduce((sum, s) => sum + s.items, 0)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground mb-1">Avg Sale</p>
                <p className="text-2xl font-bold">
                  PKR {Math.round(SALES_DATA.reduce((sum, s) => sum + s.total, 0) / SALES_DATA.length).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Sales Table */}
          <div className="border rounded-lg overflow-hidden max-h-[400px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Sale ID</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {SALES_DATA.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell><Badge variant="outline" className="font-mono">{sale.id}</Badge></TableCell>
                    <TableCell className="text-sm">{sale.time}</TableCell>
                    <TableCell>{sale.customer}</TableCell>
                    <TableCell>{sale.items}</TableCell>
                    <TableCell className="font-medium">PKR {sale.total.toLocaleString()}</TableCell>
                    <TableCell><Badge variant="outline">{sale.payment}</Badge></TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        sale.status === 'completed' 
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-red-100 text-red-800 border-red-200'
                      }>
                        {sale.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <DialogFooter>
            <Button variant="outline">
              <Printer className="size-4 mr-2" />
              Print Summary
            </Button>
            <Button variant="outline">
              <Download className="size-4 mr-2" />
              Export
            </Button>
            <Button onClick={() => setIsDailySummaryOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Dialog */}
      <ImportDialog
        open={isProductImportOpen}
        onOpenChange={setIsProductImportOpen}
        title="Import Products to POS"
        description="Upload a CSV file to import products for quick sale"
        templateColumns={['Product Name', 'Product Code', 'Retail Price', 'Wholesale Price', 'Distribution Price', 'Stock', 'Category', 'Barcode']}
        templateData={[
          { 'Product Name': 'Tapal Tea 900g', 'Product Code': 'AN-001', 'Retail Price': '850', 'Wholesale Price': '820', 'Distribution Price': '750', 'Stock': '45', 'Category': 'Beverages', 'Barcode': '8964000110027' }
        ]}
        onImport={handleImportProducts}
        validateRow={(row, index) => {
          const errors: string[] = [];
          if (!row['Product Name']) errors.push('Product Name is required');
          if (!row['Product Code']) errors.push('Product Code is required');
          if (!row['Retail Price'] || isNaN(Number(row['Retail Price']))) errors.push('Valid Retail Price is required');
          if (!row['Stock'] || isNaN(Number(row['Stock']))) errors.push('Valid Stock is required');
          return { valid: errors.length === 0, errors };
        }}
      />
    </div>
  );
}