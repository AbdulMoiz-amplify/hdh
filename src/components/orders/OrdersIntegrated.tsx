import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Textarea } from '../ui/textarea';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { Plus, Search, Download, Filter, CheckCircle, XCircle, Clock, Truck, FileText, Eye, Edit, Trash2, TrendingUp, Package, User, MapPin, Calendar, DollarSign, AlertCircle, ShoppingCart, BookOpen, History, Sparkles, Calculator } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { useDataStore, getProductPrice, getBusinessTypeLabel } from '../../lib/data-store';
import { BulkDiscountCalculator } from '../pricing/BulkDiscountCalculator';
import { OrderTemplates } from './OrderTemplates';
import { QuickReorder } from './QuickReorder';
import { OrderSuggestions } from './OrderSuggestions';
import { OrderCreateIntegrated } from './OrderCreateIntegrated';

type Company = 'al_noor' | 'falak';

interface User { 
  id: string; 
  role: string;
  name?: string;
}

interface OrdersProps { 
  user: User; 
  company: Company; 
}

const STATUS_CONFIG = {
  pending: { label: 'Pending', icon: Clock, color: 'bg-amber-100 text-amber-800 border-amber-200' },
  confirmed: { label: 'Confirmed', icon: CheckCircle, color: 'bg-blue-100 text-blue-800 border-blue-200' },
  processing: { label: 'Processing', icon: Package, color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  shipped: { label: 'Shipped', icon: Truck, color: 'bg-purple-100 text-purple-800 border-purple-200' },
  delivered: { label: 'Delivered', icon: CheckCircle, color: 'bg-green-100 text-green-800 border-green-200' },
  cancelled: { label: 'Cancelled', icon: XCircle, color: 'bg-red-100 text-red-800 border-red-200' },
};

export function OrdersIntegrated({ user, company }: OrdersProps) {
  const {
    products,
    customers,
    orders,
    stock,
    addOrder,
    updateOrder,
    getProductById,
    getCustomerById,
    getAvailableStock,
  } = useDataStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<typeof orders[0] | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  // New Order Form State
  const [newOrderCustomerId, setNewOrderCustomerId] = useState('');
  const [newOrderWarehouse, setNewOrderWarehouse] = useState('');
  const [newOrderItems, setNewOrderItems] = useState<Array<{
    productId: string;
    quantity: number;
    price: number;
  }>>([]);
  const [newOrderNotes, setNewOrderNotes] = useState('');

  // Filter by company
  const companyOrders = orders.filter(o => o.company === company);
  const companyCustomers = customers.filter(c => c.company === company && c.active);
  const companyProducts = products.filter(p => p.company === company && p.active);

  // Get warehouses for this company
  const warehouses = [...new Set(stock.filter(s => s.company === company).map(s => s.warehouse))];

  // Filter orders
  const filteredOrders = companyOrders.filter(order => {
    const matchesSearch = order.orderNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         order.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate statistics
  const stats = {
    total: companyOrders.length,
    totalValue: companyOrders.reduce((sum, order) => sum + order.total, 0),
    pending: companyOrders.filter(o => o.status === 'pending').length,
    confirmed: companyOrders.filter(o => o.status === 'confirmed').length,
    processing: companyOrders.filter(o => o.status === 'processing').length,
    shipped: companyOrders.filter(o => o.status === 'shipped').length,
    delivered: companyOrders.filter(o => o.status === 'delivered').length,
    cancelled: companyOrders.filter(o => o.status === 'cancelled').length,
  };

  const handleViewOrder = (order: typeof orders[0]) => {
    setSelectedOrder(order);
    setIsViewDialogOpen(true);
  };

  const handleUpdateStatus = (orderId: string, newStatus: typeof orders[0]['status']) => {
    updateOrder(orderId, { status: newStatus });
    
    const statusLabels: Record<string, string> = {
      pending: 'Pending',
      confirmed: 'Confirmed',
      processing: 'Processing',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    };
    
    toast.success(`Order status updated to ${statusLabels[newStatus]}`);
    
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status: newStatus });
    }
  };

  const handleCreateOrder = () => {
    if (!newOrderCustomerId || !newOrderWarehouse || newOrderItems.length === 0) {
      toast.error('Please fill all required fields');
      return;
    }

    const customer = getCustomerById(newOrderCustomerId);
    if (!customer) {
      toast.error('Customer not found');
      return;
    }

    // Validate stock availability
    for (const item of newOrderItems) {
      const available = getAvailableStock(item.productId, newOrderWarehouse);
      if (item.quantity > available) {
        const product = getProductById(item.productId);
        toast.error(`Insufficient stock for ${product?.name}. Available: ${available}`);
        return;
      }
    }

    // Calculate totals
    const orderItems = newOrderItems.map(item => {
      const product = getProductById(item.productId);
      const tax = (item.price * item.quantity * (product?.tax || 0)) / 100;
      return {
        productId: item.productId,
        productName: product?.name || '',
        productCode: product?.code || '',
        quantity: item.quantity,
        price: item.price,
        discount: 0,
        tax: tax,
        total: (item.price * item.quantity) + tax,
      };
    });

    const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = orderItems.reduce((sum, item) => sum + item.tax, 0);
    const total = subtotal + tax;

    // Check credit limit
    if (customer.creditLimit > 0) {
      const availableCredit = customer.creditLimit - customer.balance;
      if (total > availableCredit) {
        toast.error(`Order exceeds credit limit. Available: PKR ${availableCredit.toLocaleString()}`);
        return;
      }
    }

    const newOrder = {
      id: `ORD-${Date.now()}`,
      orderNo: `SO-${Date.now().toString().slice(-4)}`,
      date: new Date().toLocaleDateString('en-GB'),
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      company,
      customerId: customer.id,
      customerName: customer.name,
      items: orderItems,
      subtotal,
      discount: 0,
      tax,
      total,
      status: 'pending' as const,
      payment: 'credit' as const,
      paymentStatus: 'pending' as const,
      createdBy: user.name || user.id,
      warehouse: newOrderWarehouse,
      branch: newOrderWarehouse,
      notes: newOrderNotes,
    };

    addOrder(newOrder);
    toast.success('Order created successfully!');
    
    // Reset form
    setNewOrderCustomerId('');
    setNewOrderWarehouse('');
    setNewOrderItems([]);
    setNewOrderNotes('');
    setIsCreateDialogOpen(false);
  };

  const addItemToNewOrder = (productId: string) => {
    const product = getProductById(productId);
    if (!product) return;

    const customer = getCustomerById(newOrderCustomerId);
    if (!customer) {
      toast.error('Please select a customer first');
      return;
    }

    // Get price based on customer's business type using utility function
    const price = getProductPrice(product, customer);

    setNewOrderItems([...newOrderItems, {
      productId: product.id,
      quantity: 1,
      price: price,
    }]);
  };

  const updateOrderItemQty = (index: number, quantity: number) => {
    const updatedItems = [...newOrderItems];
    updatedItems[index].quantity = quantity;
    setNewOrderItems(updatedItems);
  };

  const removeOrderItem = (index: number) => {
    setNewOrderItems(newOrderItems.filter((_, i) => i !== index));
  };

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl tracking-tight">Order Management</h1>
          <p className="text-muted-foreground mt-2">Real-time order processing with stock reservation</p>
        </motion.div>
        <div className="flex gap-3">
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="size-4 mr-2" />
            Create Order
          </Button>
          <Button variant="outline">
            <Download className="size-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
                  <p className="text-3xl font-bold">{stats.total}</p>
                </div>
                <div className="size-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
                  <ShoppingCart className="size-6 text-indigo-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Value</p>
                  <p className="text-2xl font-bold text-emerald-600">PKR {stats.totalValue.toLocaleString()}</p>
                </div>
                <div className="size-12 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="size-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Pending</p>
                  <p className="text-3xl font-bold text-amber-600">{stats.pending}</p>
                </div>
                <div className="size-12 bg-gradient-to-br from-amber-100 to-orange-100 rounded-xl flex items-center justify-center">
                  <Clock className="size-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Delivered</p>
                  <p className="text-3xl font-bold text-green-600">{stats.delivered}</p>
                </div>
                <div className="size-12 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="size-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Orders</CardTitle>
              <CardDescription>Manage and track customer orders</CardDescription>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search by order number or customer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order No</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    No orders found
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => {
                  const statusConfig = STATUS_CONFIG[order.status];
                  const StatusIcon = statusConfig.icon;
                  
                  return (
                    <TableRow key={order.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono font-medium">{order.orderNo}</TableCell>
                      <TableCell>{order.date}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="size-4 text-muted-foreground" />
                          {order.customerName}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{order.items.length} items</Badge>
                      </TableCell>
                      <TableCell className="text-right font-bold">
                        PKR {order.total.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {order.payment}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusConfig.color}>
                          <StatusIcon className="size-3 mr-1" />
                          {statusConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewOrder(order)}
                        >
                          <Eye className="size-4 mr-1" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* View Order Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              {selectedOrder?.orderNo} - {selectedOrder?.customerName}
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6 py-4">
              {/* Order Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Order Number</Label>
                    <p className="font-mono font-bold">{selectedOrder.orderNo}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Customer</Label>
                    <p className="font-medium">{selectedOrder.customerName}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Warehouse</Label>
                    <p>{selectedOrder.warehouse}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Date & Time</Label>
                    <p>{selectedOrder.date} {selectedOrder.time}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Created By</Label>
                    <p>{selectedOrder.createdBy}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Status</Label>
                    <Badge variant="outline" className={STATUS_CONFIG[selectedOrder.status].color}>
                      {STATUS_CONFIG[selectedOrder.status].label}
                    </Badge>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Order Items */}
              <div>
                <Label className="mb-3">Order Items</Label>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedOrder.items.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{item.productName}</p>
                            <p className="text-xs text-muted-foreground">{item.productCode}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono">{item.quantity}</TableCell>
                        <TableCell className="text-right">PKR {item.price.toLocaleString()}</TableCell>
                        <TableCell className="text-right font-bold">PKR {item.total.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Separator />

              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">PKR {selectedOrder.subtotal.toLocaleString()}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>- PKR {selectedOrder.discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-medium">PKR {selectedOrder.tax.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg">
                  <span className="font-bold">Total Amount</span>
                  <span className="font-bold text-indigo-600">PKR {selectedOrder.total.toLocaleString()}</span>
                </div>
              </div>

              {selectedOrder.notes && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-xs text-muted-foreground">Notes</Label>
                    <p className="text-sm mt-1">{selectedOrder.notes}</p>
                  </div>
                </>
              )}
            </div>
          )}

          <DialogFooter>
            <div className="flex items-center justify-between w-full">
              <div className="flex gap-2">
                {selectedOrder?.status === 'pending' && (
                  <Button onClick={() => handleUpdateStatus(selectedOrder.id, 'confirmed')}>
                    <CheckCircle className="size-4 mr-2" />
                    Confirm Order
                  </Button>
                )}
                {selectedOrder?.status === 'confirmed' && (
                  <Button onClick={() => handleUpdateStatus(selectedOrder.id, 'processing')}>
                    <Package className="size-4 mr-2" />
                    Start Processing
                  </Button>
                )}
                {selectedOrder?.status === 'processing' && (
                  <Button onClick={() => handleUpdateStatus(selectedOrder.id, 'shipped')}>
                    <Truck className="size-4 mr-2" />
                    Mark as Shipped
                  </Button>
                )}
                {selectedOrder?.status === 'shipped' && (
                  <Button onClick={() => handleUpdateStatus(selectedOrder.id, 'delivered')}>
                    <CheckCircle className="size-4 mr-2" />
                    Mark as Delivered
                  </Button>
                )}
              </div>
              <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                Close
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Order Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Create New Order</DialogTitle>
            <DialogDescription>Create a new customer order with stock reservation</DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[70vh] pr-4">
            <div className="space-y-6 py-4">
              {/* Customer & Warehouse Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Customer *</Label>
                  <Select value={newOrderCustomerId} onValueChange={setNewOrderCustomerId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {companyCustomers.map(customer => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name} - {getBusinessTypeLabel(customer.businessType)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Warehouse *</Label>
                  <Select value={newOrderWarehouse} onValueChange={setNewOrderWarehouse}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select warehouse" />
                    </SelectTrigger>
                    <SelectContent>
                      {warehouses.map(warehouse => (
                        <SelectItem key={warehouse} value={warehouse}>
                          {warehouse}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Add Products */}
              <div>
                <Label className="mb-2">Add Products</Label>
                <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                  {companyProducts.map(product => (
                    <Button
                      key={product.id}
                      variant="outline"
                      size="sm"
                      onClick={() => addItemToNewOrder(product.id)}
                      disabled={!newOrderCustomerId || !newOrderWarehouse}
                      className="justify-start text-left h-auto py-2"
                    >
                      <div className="truncate">
                        <p className="text-xs font-medium truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.code}</p>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Order Items */}
              {newOrderItems.length > 0 && (
                <div>
                  <Label className="mb-2">Order Items ({newOrderItems.length})</Label>
                  <div className="space-y-2">
                    {newOrderItems.map((item, index) => {
                      const product = getProductById(item.productId);
                      const available = newOrderWarehouse ? getAvailableStock(item.productId, newOrderWarehouse) : 0;
                      
                      return (
                        <Card key={index}>
                          <CardContent className="p-3">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <p className="font-medium text-sm">{product?.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  Available: {available} | Price: PKR {item.price}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  value={item.quantity}
                                  onChange={(e) => updateOrderItemQty(index, Number(e.target.value))}
                                  className="w-20"
                                  min={1}
                                  max={available}
                                />
                                <span className="w-24 text-right font-bold">
                                  PKR {(item.price * item.quantity).toLocaleString()}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => removeOrderItem(index)}
                                >
                                  <Trash2 className="size-4 text-red-600" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>

                  {/* Order Total */}
                  <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                    <div className="flex justify-between font-bold">
                      <span>Order Total</span>
                      <span className="text-indigo-600">
                        PKR {newOrderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Notes */}
              <div>
                <Label>Order Notes</Label>
                <Textarea
                  value={newOrderNotes}
                  onChange={(e) => setNewOrderNotes(e.target.value)}
                  placeholder="Add any special instructions..."
                  rows={3}
                />
              </div>
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateOrder} disabled={newOrderItems.length === 0}>
              <ShoppingCart className="size-4 mr-2" />
              Create Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ✅ PHASE 3: Smart Ordering Tools */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-8">
        <Tabs defaultValue="integrated" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="integrated">
              <Sparkles className="size-4 mr-2" />
              Integrated Order
            </TabsTrigger>
            <TabsTrigger value="pricing">
              <Calculator className="size-4 mr-2" />
              Bulk Pricing
            </TabsTrigger>
            <TabsTrigger value="templates">
              <BookOpen className="size-4 mr-2" />
              Templates
            </TabsTrigger>
            <TabsTrigger value="reorder">
              <History className="size-4 mr-2" />
              Quick Reorder
            </TabsTrigger>
            <TabsTrigger value="suggestions">
              <Sparkles className="size-4 mr-2" />
              AI Suggestions
            </TabsTrigger>
            <TabsTrigger value="orders">
              <ShoppingCart className="size-4 mr-2" />
              All Orders
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="integrated">
            <OrderCreateIntegrated 
              company={company}
              userId={user.id}
              onOrderCreated={(orderId) => {
                toast.success('Order created!', {
                  description: `Order ${orderId} created successfully`
                });
              }}
            />
          </TabsContent>
          
          <TabsContent value="pricing">
            <BulkDiscountCalculator />
          </TabsContent>

          <TabsContent value="templates">
            <OrderTemplates 
              company={company} 
              onUseTemplate={(template) => {
                // Open create dialog and pre-fill with template items
                setNewOrderItems(template.items.map(item => ({
                  productId: item.productId,
                  quantity: item.quantity,
                  price: item.price
                })));
                setIsCreateDialogOpen(true);
              }}
            />
          </TabsContent>

          <TabsContent value="reorder">
            <QuickReorder 
              company={company}
              onReorder={(order) => {
                // Open create dialog and pre-fill with order items
                setNewOrderCustomerId(order.customerId);
                setNewOrderWarehouse(order.warehouse || warehouses[0]);
                setNewOrderItems(order.items.map((item: any) => ({
                  productId: item.productId,
                  quantity: item.quantity,
                  price: item.price
                })));
                setIsCreateDialogOpen(true);
              }}
            />
          </TabsContent>

          <TabsContent value="suggestions">
            <OrderSuggestions 
              company={company}
              onAddProduct={(productId, quantity) => {
                const product = getProductById(productId);
                if (!product) return;
                
                if (!newOrderCustomerId) {
                  toast.error('Please select a customer first from Create Order dialog');
                  return;
                }
                
                const customer = getCustomerById(newOrderCustomerId);
                if (!customer) return;
                
                const price = getProductPrice(product, customer);
                
                setNewOrderItems([...newOrderItems, {
                  productId,
                  quantity,
                  price
                }]);
                toast.success(`${product.name} added (${quantity} units)`);
              }}
            />
          </TabsContent>

          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <CardTitle>All Orders View</CardTitle>
                <CardDescription>
                  Use the orders table above to view and manage all orders
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Switch to other tabs for smart ordering tools: Bulk Pricing Calculator, Order Templates, Quick Reorder, and AI-Powered Suggestions.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}