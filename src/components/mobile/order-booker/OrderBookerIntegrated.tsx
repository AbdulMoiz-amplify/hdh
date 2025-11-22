import { useState } from 'react';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { ScrollArea } from '../../ui/scroll-area';
import { 
  Home, Users, ShoppingCart, Package, Search, Phone, MapPin, 
  ChevronRight, Plus, Minus, Check, X, Menu, LogOut, 
  User, TrendingUp, DollarSign 
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';
import { useDataStore, getProductPrice, getBusinessTypeLabel } from '../../../lib/data-store';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  name: string;
  username: string;
  role: string;
  routes?: string[];
}

interface OrderBookerProps {
  user: User;
  company: Company;
  onCompanyChange: (company: Company) => void;
  onLogout: () => void;
}

type View = 'home' | 'customers' | 'new-order' | 'orders';

interface CartItem {
  productId: string;
  productName: string;
  productCode: string;
  quantity: number;
  price: number;
  total: number;
}

export function OrderBookerIntegrated({ user, company, onCompanyChange, onLogout }: OrderBookerProps) {
  const {
    products,
    customers,
    orders,
    stock,
    addOrder,
    getCustomerById,
    getProductById,
    getAvailableStock,
  } = useDataStore();

  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter by company
  const companyProducts = products.filter(p => p.company === company && p.active);
  const companyCustomers = customers.filter(c => c.company === company && c.active && c.type === 'registered');
  const companyOrders = orders.filter(o => o.company === company && o.createdBy === user.name);

  // Today's orders
  const today = new Date().toLocaleDateString('en-GB');
  const todayOrders = companyOrders.filter(o => o.date === today);
  const todayValue = todayOrders.reduce((sum, o) => sum + o.total, 0);

  // Warehouse for order booker (assuming they work from main warehouse)
  const orderWarehouse = company === 'al_noor' ? 'Main WH' : 'Beverage WH';

  const selectedCustomer = selectedCustomerId ? getCustomerById(selectedCustomerId) : null;

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  // Calculate cart total
  const cartTotal = cart.reduce((sum, item) => sum + item.total, 0);

  // Filter products
  const filteredProducts = companyProducts.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter customers
  const filteredCustomers = companyCustomers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  // Add to cart
  const addToCart = (productId: string) => {
    if (!selectedCustomer) {
      toast.error('Please select a customer first');
      return;
    }

    const product = getProductById(productId);
    if (!product) return;

    const available = getAvailableStock(productId, orderWarehouse);
    
    const existingItem = cart.find(item => item.productId === productId);
    if (existingItem) {
      if (existingItem.quantity >= available) {
        toast.error(`Only ${available} units available!`);
        return;
      }
      updateCartQuantity(productId, existingItem.quantity + 1);
    } else {
      if (available <= 0) {
        toast.error('Product out of stock!');
        return;
      }

      // Get price based on customer's price group
      const price = getProductPrice(product, selectedCustomer);

      const newItem: CartItem = {
        productId: product.id,
        productName: product.name,
        productCode: product.code,
        quantity: 1,
        price: price,
        total: price,
      };

      setCart([...cart, newItem]);
      toast.success(`${product.name} added`);
    }
  };

  const updateCartQuantity = (productId: string, newQty: number) => {
    const available = getAvailableStock(productId, orderWarehouse);
    
    if (newQty > available) {
      toast.error(`Only ${available} units available!`);
      return;
    }

    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart(cart.map(item => 
      item.productId === productId
        ? { ...item, quantity: newQty, total: item.price * newQty }
        : item
    ));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const createOrder = () => {
    if (!selectedCustomer || cart.length === 0) {
      toast.error('Please select customer and add products');
      return;
    }

    // Validate stock
    for (const item of cart) {
      const available = getAvailableStock(item.productId, orderWarehouse);
      if (item.quantity > available) {
        toast.error(`Insufficient stock for ${item.productName}`);
        return;
      }
    }

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
    const taxRate = 5; // Assuming 5% tax
    const tax = (subtotal * taxRate) / 100;
    const total = subtotal + tax;

    // Check credit limit
    const availableCredit = selectedCustomer.creditLimit - selectedCustomer.balance;
    if (total > availableCredit) {
      toast.error(`Order exceeds credit limit. Available: PKR ${availableCredit.toLocaleString()}`);
      return;
    }

    // Create order
    const orderItems = cart.map(item => {
      const product = getProductById(item.productId);
      const itemTax = (item.total * (product?.tax || 0)) / 100;
      return {
        productId: item.productId,
        productName: item.productName,
        productCode: item.productCode,
        quantity: item.quantity,
        price: item.price,
        discount: 0,
        tax: itemTax,
        total: item.total + itemTax,
      };
    });

    const newOrder = {
      id: `ORD-${Date.now()}`,
      orderNo: `SO-${Date.now().toString().slice(-4)}`,
      date: new Date().toLocaleDateString('en-GB'),
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      company,
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      items: orderItems,
      subtotal,
      discount: 0,
      tax,
      total: subtotal + tax,
      status: 'pending' as const,
      payment: 'credit' as const,
      paymentStatus: 'pending' as const,
      createdBy: user.name,
      warehouse: orderWarehouse,
      branch: orderWarehouse,
      notes: `Order booked by ${user.name} via mobile`,
    };

    addOrder(newOrder);
    toast.success('Order created successfully!');
    
    // Reset
    setCart([]);
    setSelectedCustomerId(null);
    setCurrentView('orders');
  };

  // Render Home View
  const renderHome = () => (
    <div className="space-y-4 p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={`bg-gradient-to-r ${gradientColor} text-white rounded-2xl p-6 shadow-xl`}>
          <h2 className="text-2xl font-bold mb-2">Welcome, {user.name}!</h2>
          <p className="opacity-90 text-sm">Order Booker - {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="size-8 text-emerald-600" />
              <Badge variant="outline" className="bg-emerald-50 text-emerald-700">Today</Badge>
            </div>
            <p className="text-sm text-muted-foreground">Orders Today</p>
            <p className="text-3xl font-bold">{todayOrders.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="size-8 text-indigo-600" />
              <Badge variant="outline" className="bg-indigo-50 text-indigo-700">Value</Badge>
            </div>
            <p className="text-sm text-muted-foreground">Today's Value</p>
            <p className="text-2xl font-bold">PKR {(todayValue / 1000).toFixed(0)}K</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        <Button 
          className="w-full h-16 text-lg"
          onClick={() => setCurrentView('new-order')}
        >
          <Plus className="size-5 mr-2" />
          Create New Order
        </Button>

        <Button 
          variant="outline" 
          className="w-full h-14"
          onClick={() => setCurrentView('customers')}
        >
          <Users className="size-5 mr-2" />
          View Customers ({companyCustomers.length})
        </Button>

        <Button 
          variant="outline" 
          className="w-full h-14"
          onClick={() => setCurrentView('orders')}
        >
          <ShoppingCart className="size-5 mr-2" />
          My Orders ({companyOrders.length})
        </Button>
      </div>
    </div>
  );

  // Render Customers View
  const renderCustomers = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search customers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {filteredCustomers.map((customer) => (
            <Card key={customer.id} className="hover:shadow-md transition-all">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-bold">{customer.name}</h3>
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                      <Phone className="size-3" />
                      {customer.phone}
                    </div>
                    {customer.address && (
                      <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                        <MapPin className="size-3" />
                        {customer.address}
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="capitalize">{customer.priceGroup}</Badge>
                      {customer.route && <Badge variant="outline">{customer.route}</Badge>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Credit Available</p>
                    <p className="font-bold text-emerald-600">
                      PKR {((customer.creditLimit - customer.balance) / 1000).toFixed(0)}K
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );

  // Render New Order View
  const renderNewOrder = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 space-y-4">
        {/* Customer Selection */}
        {!selectedCustomer ? (
          <>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search customers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <ScrollArea className="h-[calc(100vh-250px)]">
              <div className="space-y-2">
                {filteredCustomers.map((customer) => (
                  <Card 
                    key={customer.id} 
                    className="cursor-pointer hover:shadow-md transition-all"
                    onClick={() => {
                      setSelectedCustomerId(customer.id);
                      setSearchQuery('');
                    }}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-bold">{customer.name}</p>
                          <Badge variant="outline" className="text-xs mt-1 capitalize">
                            {customer.priceGroup}
                          </Badge>
                        </div>
                        <ChevronRight className="size-5 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </>
        ) : (
          <>
            {/* Selected Customer Info */}
            <Card className="bg-indigo-50 border-indigo-200">
              <CardContent className="p-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-bold text-indigo-900">{selectedCustomer.name}</p>
                    <p className="text-xs text-indigo-700 mt-1">{selectedCustomer.phone}</p>
                    <Badge variant="outline" className="mt-2 capitalize bg-white">
                      {selectedCustomer.priceGroup}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-indigo-700">Available Credit</p>
                    <p className="font-bold text-indigo-900">
                      PKR {((selectedCustomer.creditLimit - selectedCustomer.balance) / 1000).toFixed(0)}K
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedCustomerId(null);
                      setCart([]);
                    }}
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Products */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <ScrollArea className="h-[calc(100vh-450px)]">
              <div className="space-y-2">
                {filteredProducts.map((product) => {
                  const available = getAvailableStock(product.id, orderWarehouse);
                  const inCart = cart.find(item => item.productId === product.id);
                  
                  // Get price based on customer's price group
                  const price = getProductPrice(product, selectedCustomer);

                  return (
                    <Card key={product.id}>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{product.name}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">{product.code}</Badge>
                              <Badge 
                                variant="outline" 
                                className={`text-xs ${
                                  available === 0 
                                    ? 'bg-red-50 text-red-700'
                                    : available <= 10
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                Stock: {available}
                              </Badge>
                            </div>
                            <p className="text-indigo-600 font-bold mt-1">PKR {price.toLocaleString()}</p>
                          </div>
                          
                          {inCart ? (
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                className="size-8"
                                onClick={() => updateCartQuantity(product.id, inCart.quantity - 1)}
                              >
                                <Minus className="size-3" />
                              </Button>
                              <span className="w-8 text-center font-bold">{inCart.quantity}</span>
                              <Button
                                variant="outline"
                                size="icon"
                                className="size-8"
                                onClick={() => updateCartQuantity(product.id, inCart.quantity + 1)}
                              >
                                <Plus className="size-3" />
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => addToCart(product.id)}
                              disabled={available === 0}
                            >
                              <Plus className="size-4" />
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </ScrollArea>

            {/* Cart Summary */}
            {cart.length > 0 && (
              <Card className="bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-emerald-800">Cart ({cart.length} items)</p>
                      <p className="text-2xl font-bold text-emerald-900">PKR {cartTotal.toLocaleString()}</p>
                    </div>
                    <Button onClick={createOrder}>
                      <Check className="size-4 mr-2" />
                      Place Order
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );

  // Render Orders View
  const renderOrders = () => (
    <div className="p-4">
      <ScrollArea className="h-[calc(100vh-200px)]">
        <div className="space-y-3">
          {companyOrders.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No orders yet</p>
          ) : (
            companyOrders.map((order) => {
              const statusColors: Record<string, string> = {
                pending: 'bg-amber-50 text-amber-700 border-amber-200',
                confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
                processing: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                shipped: 'bg-purple-50 text-purple-700 border-purple-200',
                delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                cancelled: 'bg-red-50 text-red-700 border-red-200',
              };

              return (
                <Card key={order.id} className="hover:shadow-md transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-mono font-bold">{order.orderNo}</p>
                        <p className="text-xs text-muted-foreground">{order.date} {order.time}</p>
                      </div>
                      <Badge variant="outline" className={statusColors[order.status]}>
                        {order.status}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <User className="size-4 text-muted-foreground" />
                        <p className="text-sm font-medium">{order.customerName}</p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Package className="size-4 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">{order.items.length} items</p>
                      </div>
                      
                      <div className="flex items-center justify-between pt-2 border-t">
                        <span className="text-sm font-medium">Total Amount</span>
                        <span className="text-lg font-bold text-indigo-600">
                          PKR {order.total.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <div className={`bg-gradient-to-r ${gradientColor} text-white p-4 shadow-lg`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={() => currentView !== 'home' && setCurrentView('home')}
            >
              <Menu className="size-5" />
            </Button>
            <div>
              <h1 className="font-bold">
                {currentView === 'home' && 'Home'}
                {currentView === 'customers' && 'Customers'}
                {currentView === 'new-order' && 'New Order'}
                {currentView === 'orders' && 'My Orders'}
              </h1>
              <p className="text-xs opacity-90">{company === 'al_noor' ? 'Al Noor' : 'Falak'}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20"
            onClick={onLogout}
          >
            <LogOut className="size-5" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {currentView === 'home' && renderHome()}
        {currentView === 'customers' && renderCustomers()}
        {currentView === 'new-order' && renderNewOrder()}
        {currentView === 'orders' && renderOrders()}
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t p-2 shadow-lg">
        <div className="grid grid-cols-4 gap-2">
          <Button
            variant={currentView === 'home' ? 'default' : 'ghost'}
            className="flex flex-col items-center h-auto py-2"
            onClick={() => setCurrentView('home')}
          >
            <Home className="size-5 mb-1" />
            <span className="text-xs">Home</span>
          </Button>
          <Button
            variant={currentView === 'customers' ? 'default' : 'ghost'}
            className="flex flex-col items-center h-auto py-2"
            onClick={() => setCurrentView('customers')}
          >
            <Users className="size-5 mb-1" />
            <span className="text-xs">Customers</span>
          </Button>
          <Button
            variant={currentView === 'new-order' ? 'default' : 'ghost'}
            className="flex flex-col items-center h-auto py-2"
            onClick={() => setCurrentView('new-order')}
          >
            <ShoppingCart className="size-5 mb-1" />
            <span className="text-xs">New Order</span>
          </Button>
          <Button
            variant={currentView === 'orders' ? 'default' : 'ghost'}
            className="flex flex-col items-center h-auto py-2"
            onClick={() => setCurrentView('orders')}
          >
            <Package className="size-5 mb-1" />
            <span className="text-xs">Orders</span>
          </Button>
        </div>
      </div>
    </div>
  );
}