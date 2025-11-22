import { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Separator } from '../../ui/separator';
import { Textarea } from '../../ui/textarea';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  User,
  Receipt,
  DollarSign,
  Pause,
  Play,
  Percent,
  BarChart3,
  Check,
  X,
  AlertCircle,
  Filter,
  Grid3x3,
  Home,
  Package
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner@2.0.3';

interface CartItem {
  id: string;
  name: string;
  code: string;
  price: number;
  qty: number;
}

interface Product {
  id: string;
  name: string;
  code: string;
  price: number;
  stock: number;
  category: string;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  type: 'walk-in' | 'registered';
}

interface HeldSale {
  id: string;
  cart: CartItem[];
  customer: Customer | null;
  timestamp: string;
  total: number;
}

const PRODUCTS_DATA: Product[] = [
  { id: 'P-001', code: 'AN-001', name: 'Tapal Tea 900g', price: 850, stock: 45, category: 'Beverages' },
  { id: 'P-002', code: 'AN-002', name: 'National Salt 800g', price: 45, stock: 120, category: 'Spices' },
  { id: 'P-003', code: 'AN-003', name: 'Shan Biryani Masala', price: 120, stock: 85, category: 'Spices' },
  { id: 'P-004', code: 'AN-004', name: 'Dalda Oil 1L', price: 680, stock: 35, category: 'Oils' },
  { id: 'P-005', code: 'FL-001', name: 'Coca Cola 1.5L', price: 95, stock: 200, category: 'Beverages' },
  { id: 'P-006', code: 'AN-005', name: 'Kolson Noodles', price: 35, stock: 150, category: 'Snacks' },
  { id: 'P-007', code: 'FL-002', name: 'Pepsi 1.5L', price: 90, stock: 180, category: 'Beverages' },
  { id: 'P-008', code: 'AN-006', name: 'Rice Basmati 5kg', price: 950, stock: 28, category: 'Rice' },
  { id: 'P-009', code: 'FL-003', name: 'Sprite 1.5L', price: 90, stock: 175, category: 'Beverages' },
  { id: 'P-010', code: 'AN-007', name: 'Nestle Milk 1L', price: 280, stock: 60, category: 'Dairy' },
  { id: 'P-011', code: 'AN-008', name: 'Lays Chips', price: 120, stock: 95, category: 'Snacks' },
  { id: 'P-012', code: 'AN-009', name: 'Surf Excel 1kg', price: 480, stock: 50, category: 'Detergents' },
];

const CUSTOMERS_DATA: Customer[] = [
  { id: 'C-001', name: 'Walk-In Customer', phone: '', type: 'walk-in' },
  { id: 'C-002', name: 'Ahmed Khan', phone: '0300-1234567', type: 'registered' },
  { id: 'C-003', name: 'Fatima Store', phone: '0321-9876543', type: 'registered' },
  { id: 'C-004', name: 'Ali Traders', phone: '0333-5554444', type: 'registered' },
];

export function ShopkeeperPOS() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer>(CUSTOMERS_DATA[0]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const [isHoldDialogOpen, setIsHoldDialogOpen] = useState(false);
  const [isDiscountDialogOpen, setIsDiscountDialogOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'credit'>('cash');
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [globalDiscount, setGlobalDiscount] = useState<number>(0);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [heldSales, setHeldSales] = useState<HeldSale[]>([]);
  const [notes, setNotes] = useState('');

  const categories = ['all', ...Array.from(new Set(PRODUCTS_DATA.map(p => p.category)))];

  const filteredProducts = PRODUCTS_DATA.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const discountAmount = discountType === 'percentage' 
    ? (subtotal * globalDiscount / 100)
    : globalDiscount;
  const taxableAmount = subtotal - discountAmount;
  const tax = taxableAmount * 0.05; // 5% GST
  const total = taxableAmount + tax;
  const change = amountPaid - total;

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.id === product.id);
    
    if (existing) {
      updateQuantity(product.id, existing.qty + 1);
    } else {
      const newItem: CartItem = {
        id: product.id,
        name: product.name,
        code: product.code,
        price: product.price,
        qty: 1
      };
      setCart([...cart, newItem]);
    }
    toast.success(`${product.name} added`);
  };

  const updateQuantity = (id: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart(cart.map(item => item.id === id ? { ...item, qty } : item));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
    toast.success('Item removed');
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
      timestamp: new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }),
      total: total
    };
    setHeldSales([...heldSales, heldSale]);
    clearCart();
    toast.success('Sale held');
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
    setAmountPaid(total);
    setIsCheckoutOpen(true);
  };

  const confirmSale = () => {
    if (paymentMethod !== 'credit' && amountPaid < total) {
      toast.error('Insufficient payment amount!');
      return;
    }
    
    const saleId = `POS-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`;
    toast.success(`Sale ${saleId} completed!`, {
      description: `Total: PKR ${total.toLocaleString()}`
    });
    
    clearCart();
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setAmountPaid(0);
    setPaymentMethod('cash');
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 pb-3 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-xl font-semibold">Point of Sale</h1>
            <p className="text-sm opacity-90">{new Date().toLocaleDateString('en-PK', { day: 'numeric', month: 'short' })}</p>
          </div>
          <Button 
            size="sm" 
            variant="secondary"
            className="bg-white/20 hover:bg-white/30 text-white border-white/30"
            onClick={() => setIsSummaryOpen(true)}
          >
            <BarChart3 className="size-4" />
          </Button>
        </div>

        {/* Customer & Cart Quick Info */}
        <div className="grid grid-cols-2 gap-2">
          <div 
            className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-2 flex items-center gap-2 active:bg-white/20 transition-all"
            onClick={() => setIsCustomerDialogOpen(true)}
          >
            <User className="size-4" />
            <div className="flex-1 min-w-0">
              <p className="text-xs opacity-80">Customer</p>
              <p className="text-sm font-medium truncate">{selectedCustomer.name}</p>
            </div>
          </div>
          <div 
            className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-2 flex items-center gap-2 active:bg-white/20 transition-all"
            onClick={() => setIsCartOpen(true)}
          >
            <ShoppingCart className="size-4" />
            <div className="flex-1">
              <p className="text-xs opacity-80">Cart</p>
              <p className="text-sm font-medium">{cart.length} items • PKR {total.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="p-3 space-y-2 bg-white border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
          <Input
            placeholder="Search products..."
            className="pl-10 h-11 text-base"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
          {categories.map(cat => (
            <Button
              key={cat}
              size="sm"
              variant={selectedCategory === cat ? "default" : "outline"}
              className={`flex-shrink-0 h-8 ${selectedCategory === cat ? 'bg-indigo-600' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === 'all' ? 'All' : cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-2 gap-3 pb-4">
          {filteredProducts.map((product) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <Card
                className="h-full border-2 active:scale-95 active:border-indigo-500 transition-all cursor-pointer"
                onClick={() => addToCart(product)}
              >
                <CardContent className="p-3">
                  <div className="aspect-square bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg flex items-center justify-center mb-2">
                    <ShoppingCart className="size-10 text-indigo-600" />
                  </div>
                  <h3 className="font-medium text-sm line-clamp-2 mb-1 min-h-[2.5rem]">{product.name}</h3>
                  <Badge variant="outline" className="text-xs mb-2">{product.code}</Badge>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold text-indigo-600">PKR {product.price}</span>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${product.stock > 20 ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}
                    >
                      {product.stock}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="bg-white border-t p-3 space-y-2">
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => setIsDiscountDialogOpen(true)}
            disabled={cart.length === 0}
          >
            <Percent className="size-4 mr-1" />
            Discount
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={holdSale}
            disabled={cart.length === 0}
          >
            <Pause className="size-4 mr-1" />
            Hold
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => setIsHoldDialogOpen(true)}
            disabled={heldSales.length === 0}
          >
            <Play className="size-4 mr-1" />
            Resume
          </Button>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 h-12"
            onClick={() => setIsCartOpen(true)}
            disabled={cart.length === 0}
          >
            <ShoppingCart className="size-5 mr-2" />
            View Cart ({cart.length})
          </Button>
          <Button
            className="flex-1 h-12 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 shadow-lg"
            onClick={handleCheckout}
            disabled={cart.length === 0}
          >
            <CreditCard className="size-5 mr-2" />
            Checkout
          </Button>
        </div>
      </div>

      {/* Cart Dialog */}
      <Dialog open={isCartOpen} onOpenChange={setIsCartOpen}>
        <DialogContent className="max-w-[95vw] h-[90vh] flex flex-col p-0">
          <DialogHeader className="p-4 pb-3 border-b">
            <DialogTitle>Shopping Cart</DialogTitle>
            <DialogDescription>Review and modify items</DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <Card>
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0 pr-2">
                          <h4 className="font-medium text-sm">{item.name}</h4>
                          <Badge variant="outline" className="text-xs mt-1">{item.code}</Badge>
                          <p className="text-sm text-muted-foreground mt-1">@ PKR {item.price}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 hover:bg-red-50 hover:text-red-700 flex-shrink-0"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="size-9"
                            onClick={() => updateQuantity(item.id, item.qty - 1)}
                          >
                            <Minus className="size-4" />
                          </Button>
                          <span className="w-12 text-center font-medium text-lg">{item.qty}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="size-9"
                            onClick={() => updateQuantity(item.id, item.qty + 1)}
                          >
                            <Plus className="size-4" />
                          </Button>
                        </div>
                        <span className="text-lg font-bold text-indigo-600">PKR {(item.price * item.qty).toLocaleString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="border-t p-4 bg-secondary/20 space-y-3">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">PKR {subtotal.toLocaleString()}</span>
              </div>
              {globalDiscount > 0 && (
                <div className="flex justify-between text-sm text-emerald-600">
                  <span>Discount</span>
                  <span>- PKR {discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax (5%)</span>
                <span className="font-medium">PKR {tax.toLocaleString()}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-xl font-bold">
                <span>Total</span>
                <span className="text-indigo-600">PKR {total.toLocaleString()}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={clearCart}>
                <Trash2 className="size-4 mr-2" />
                Clear
              </Button>
              <Button 
                className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700"
                onClick={handleCheckout}
              >
                <CreditCard className="size-4 mr-2" />
                Checkout
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Customer Selection Dialog */}
      <Dialog open={isCustomerDialogOpen} onOpenChange={setIsCustomerDialogOpen}>
        <DialogContent className="max-w-[95vw]">
          <DialogHeader>
            <DialogTitle>Select Customer</DialogTitle>
            <DialogDescription>Choose customer for this sale</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto">
            {CUSTOMERS_DATA.map((customer) => (
              <Card
                key={customer.id}
                className={`cursor-pointer transition-all ${
                  selectedCustomer.id === customer.id
                    ? 'border-indigo-500 bg-indigo-50 border-2'
                    : 'border-border'
                }`}
                onClick={() => {
                  setSelectedCustomer(customer);
                  setIsCustomerDialogOpen(false);
                  toast.success(`Customer: ${customer.name}`);
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="size-10 bg-indigo-100 rounded-full flex items-center justify-center">
                        <User className="size-5 text-indigo-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">{customer.name}</h4>
                        {customer.phone && <p className="text-sm text-muted-foreground">{customer.phone}</p>}
                      </div>
                    </div>
                    <Badge variant={customer.type === 'walk-in' ? 'outline' : 'default'}>
                      {customer.type === 'walk-in' ? 'Walk-In' : 'Registered'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Checkout Dialog */}
      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="max-w-[95vw]">
          <DialogHeader>
            <DialogTitle>Complete Sale</DialogTitle>
            <DialogDescription>Process payment</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-secondary/50 rounded-xl">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total Amount</span>
                <span className="text-2xl font-bold text-indigo-600">PKR {total.toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Payment Method</Label>
              <Select value={paymentMethod} onValueChange={(v: 'cash' | 'card' | 'credit') => setPaymentMethod(v)}>
                <SelectTrigger className="h-12 text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  {selectedCustomer.type === 'registered' && (
                    <SelectItem value="credit">On Credit</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {paymentMethod !== 'credit' && (
              <div className="space-y-2">
                <Label>Amount Paid</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">PKR</span>
                  <Input
                    type="number"
                    className="pl-14 h-12 text-base"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
            )}

            {paymentMethod !== 'credit' && change >= 0 && amountPaid > 0 && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                <div className="flex justify-between items-center">
                  <span className="text-emerald-800 font-medium">Change</span>
                  <span className="text-xl font-bold text-emerald-600">PKR {change.toLocaleString()}</span>
                </div>
              </div>
            )}

            {paymentMethod !== 'credit' && amountPaid > 0 && amountPaid < total && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-center gap-2">
                  <AlertCircle className="size-5 text-red-600" />
                  <div>
                    <span className="text-red-800 font-medium">Insufficient Amount</span>
                    <p className="text-sm text-red-600">Short by PKR {(total - amountPaid).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="flex-row gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setIsCheckoutOpen(false)}>
              Cancel
            </Button>
            <Button
              className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700"
              onClick={confirmSale}
              disabled={paymentMethod !== 'credit' && amountPaid < total}
            >
              <Check className="size-4 mr-2" />
              Complete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Discount Dialog */}
      <Dialog open={isDiscountDialogOpen} onOpenChange={setIsDiscountDialogOpen}>
        <DialogContent className="max-w-[95vw]">
          <DialogHeader>
            <DialogTitle>Apply Discount</DialogTitle>
            <DialogDescription>Add discount to sale</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Discount Type</Label>
              <Select value={discountType} onValueChange={(v: 'percentage' | 'fixed') => setDiscountType(v)}>
                <SelectTrigger className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage (%)</SelectItem>
                  <SelectItem value="fixed">Fixed Amount (PKR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Value</Label>
              <Input
                type="number"
                className="h-12 text-base"
                value={globalDiscount}
                onChange={(e) => setGlobalDiscount(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="p-3 bg-secondary rounded-lg space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>PKR {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Discount</span>
                <span>- PKR {discountAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
          <DialogFooter className="flex-row gap-2">
            <Button variant="outline" className="flex-1" onClick={() => {
              setGlobalDiscount(0);
              setIsDiscountDialogOpen(false);
            }}>
              Remove
            </Button>
            <Button className="flex-1" onClick={() => {
              setIsDiscountDialogOpen(false);
              toast.success('Discount applied');
            }}>
              Apply
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Held Sales Dialog */}
      <Dialog open={isHoldDialogOpen} onOpenChange={setIsHoldDialogOpen}>
        <DialogContent className="max-w-[95vw]">
          <DialogHeader>
            <DialogTitle>Held Sales</DialogTitle>
            <DialogDescription>Resume a held sale</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto">
            {heldSales.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Pause className="size-12 mx-auto mb-3 opacity-30" />
                <p>No held sales</p>
              </div>
            ) : (
              heldSales.map((sale) => (
                <Card key={sale.id} className="cursor-pointer hover:shadow-md" onClick={() => resumeSale(sale)}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{sale.customer?.name || 'Walk-In'}</h4>
                        <p className="text-sm text-muted-foreground">{sale.timestamp} • {sale.cart.length} items</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-indigo-600">PKR {sale.total.toLocaleString()}</p>
                        <Button size="sm" variant="outline" className="mt-1">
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
      <Dialog open={isSummaryOpen} onOpenChange={setIsSummaryOpen}>
        <DialogContent className="max-w-[95vw]">
          <DialogHeader>
            <DialogTitle>Today's Summary</DialogTitle>
            <DialogDescription>{new Date().toLocaleDateString('en-PK', { dateStyle: 'full' })}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground mb-1">Sales</p>
                <p className="text-2xl font-bold">12</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground mb-1">Revenue</p>
                <p className="text-2xl font-bold text-emerald-600">PKR 28K</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground mb-1">Items</p>
                <p className="text-2xl font-bold">45</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground mb-1">Avg Sale</p>
                <p className="text-2xl font-bold">PKR 2.3K</p>
              </CardContent>
            </Card>
          </div>
        </DialogContent>
      </Dialog>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}