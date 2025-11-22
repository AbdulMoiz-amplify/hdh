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
import { Plus, Search, Download, Filter, CheckCircle, XCircle, Clock, Truck, FileText, Eye, Edit, Trash2, TrendingUp, Package, User, MapPin, Calendar, DollarSign, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface User { id: string; role: string; }
interface OrdersProps { user: User; company: Company; }

interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
  priceType: 'distribution' | 'wholesale' | 'retail';
}

interface Order {
  id: string;
  date: string;
  customer: string;
  customerId: string;
  route: string;
  value: number;
  status: 'pending_approval' | 'approved' | 'dispatched' | 'delivered' | 'invoiced' | 'cancelled';
  booker: string;
  items: OrderItem[];
  notes?: string;
  creditLimit?: number;
  currentBalance?: number;
  deliveryAddress?: string;
  paymentTerms?: string;
}

const MOCK_ITEMS: OrderItem[] = [
  { productId: 'P-001', productName: 'Tapal Tea 900g', quantity: 10, unitPrice: 820, total: 8200, priceType: 'wholesale' },
  { productId: 'P-002', productName: 'National Salt 800g', quantity: 20, unitPrice: 43, total: 860, priceType: 'wholesale' },
  { productId: 'P-003', productName: 'Dalda Oil 1L', quantity: 15, unitPrice: 660, total: 9900, priceType: 'wholesale' },
  { productId: 'P-004', productName: 'Coca Cola 1.5L', quantity: 50, unitPrice: 90, total: 4500, priceType: 'wholesale' },
  { productId: 'P-005', productName: 'Rice Basmati 5kg', quantity: 25, unitPrice: 920, total: 23000, priceType: 'wholesale' },
];

const INITIAL_ORDERS: Order[] = [
  { id: 'SO-2547', date: '17/11/2024', customer: 'Zahid Traders', customerId: 'C-001', route: 'RT-001', value: 45230, status: 'pending_approval', booker: 'Bilal Khan', items: MOCK_ITEMS.slice(0, 3), creditLimit: 500000, currentBalance: 125000, deliveryAddress: 'Shop 12, Main Market, Gulshan', paymentTerms: '30 days' },
  { id: 'SO-2546', date: '17/11/2024', customer: 'Ahmed Store', customerId: 'C-002', route: 'RT-001', value: 28900, status: 'approved', booker: 'Bilal Khan', items: MOCK_ITEMS.slice(0, 2), creditLimit: 300000, currentBalance: 45000, deliveryAddress: 'Plot 45, Bahadurabad', paymentTerms: '15 days' },
  { id: 'SO-2545', date: '17/11/2024', customer: 'Bilal Mart', customerId: 'C-003', route: 'RT-002', value: 67800, status: 'dispatched', booker: 'Bilal Khan', items: MOCK_ITEMS, creditLimit: 400000, currentBalance: 280000, deliveryAddress: 'Block A, North Nazimabad', paymentTerms: '30 days' },
  { id: 'SO-2544', date: '16/11/2024', customer: 'Khan Traders', customerId: 'C-004', route: 'RT-001', value: 32100, status: 'delivered', booker: 'Bilal Khan', items: MOCK_ITEMS.slice(0, 4), creditLimit: 250000, currentBalance: 15000 },
  { id: 'SO-2543', date: '16/11/2024', customer: 'City Store', customerId: 'C-005', route: 'RT-002', value: 41200, status: 'invoiced', booker: 'Bilal Khan', items: MOCK_ITEMS.slice(1, 4) },
  { id: 'SO-2542', date: '16/11/2024', customer: 'Rashid Store', customerId: 'C-006', route: 'RT-001', value: 53400, status: 'delivered', booker: 'Bilal Khan', items: MOCK_ITEMS.slice(0, 3) },
  { id: 'SO-2541', date: '15/11/2024', customer: 'Hussain Traders', customerId: 'C-007', route: 'RT-002', value: 29800, status: 'invoiced', booker: 'Bilal Khan', items: MOCK_ITEMS.slice(2, 5) },
];

const STATUS_CONFIG = {
  pending_approval: { label: 'Pending Approval', icon: Clock, color: 'bg-amber-100 text-amber-800 border-amber-200' },
  approved: { label: 'Approved', icon: CheckCircle, color: 'bg-blue-100 text-blue-800 border-blue-200' },
  dispatched: { label: 'Dispatched', icon: Truck, color: 'bg-purple-100 text-purple-800 border-purple-200' },
  delivered: { label: 'Delivered', icon: CheckCircle, color: 'bg-green-100 text-green-800 border-green-200' },
  invoiced: { label: 'Invoiced', icon: FileText, color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  cancelled: { label: 'Cancelled', icon: XCircle, color: 'bg-red-100 text-red-800 border-red-200' },
};

export function Orders({ user, company }: OrdersProps) {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         order.customer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate statistics
  const stats = {
    total: orders.length,
    totalValue: orders.reduce((sum, order) => sum + order.value, 0),
    pending: orders.filter(o => o.status === 'pending_approval').length,
    approved: orders.filter(o => o.status === 'approved').length,
    dispatched: orders.filter(o => o.status === 'dispatched').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    invoiced: orders.filter(o => o.status === 'invoiced').length,
  };

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsViewDialogOpen(true);
  };

  const handleApproveClick = (order: Order) => {
    setSelectedOrder(order);
    setIsApproveDialogOpen(true);
  };

  const handleApprove = () => {
    if (selectedOrder) {
      // Check credit limit
      const newBalance = (selectedOrder.currentBalance || 0) + selectedOrder.value;
      const creditLimit = selectedOrder.creditLimit || 0;
      
      if (newBalance > creditLimit) {
        toast.error('Order exceeds customer credit limit!');
        return;
      }

      setOrders(orders.map(order => 
        order.id === selectedOrder.id ? { ...order, status: 'approved' } : order
      ));
      toast.success(`Order ${selectedOrder.id} approved successfully!`);
      setIsApproveDialogOpen(false);
      setIsViewDialogOpen(false);
    }
  };

  const handleRejectClick = (order: Order) => {
    setSelectedOrder(order);
    setRejectReason('');
    setIsRejectDialogOpen(true);
  };

  const handleReject = () => {
    if (selectedOrder && rejectReason.trim()) {
      setOrders(orders.map(order => 
        order.id === selectedOrder.id ? { ...order, status: 'cancelled' } : order
      ));
      toast.success(`Order ${selectedOrder.id} rejected`);
      setIsRejectDialogOpen(false);
      setIsViewDialogOpen(false);
    } else {
      toast.error('Please provide a reason for rejection');
    }
  };

  const handleMarkDispatched = (order: Order) => {
    setOrders(orders.map(o => 
      o.id === order.id ? { ...o, status: 'dispatched' } : o
    ));
    toast.success(`Order ${order.id} marked as dispatched`);
    setIsViewDialogOpen(false);
  };

  const handleMarkDelivered = (order: Order) => {
    setOrders(orders.map(o => 
      o.id === order.id ? { ...o, status: 'delivered' } : o
    ));
    toast.success(`Order ${order.id} marked as delivered`);
    setIsViewDialogOpen(false);
  };

  const handleCreateInvoice = (order: Order) => {
    setOrders(orders.map(o => 
      o.id === order.id ? { ...o, status: 'invoiced' } : o
    ));
    toast.success(`Invoice created for order ${order.id}`);
    setIsViewDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl mb-2">Order Management</h1>
        <p className="text-gray-600">Manage sales orders and approvals</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div whileHover={{ scale: 1.02 }}>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Orders</p>
                  <p className="text-2xl mt-1">{stats.total}</p>
                </div>
                <div className={`p-3 rounded-lg bg-gradient-to-r ${gradientColor}`}>
                  <FileText className="size-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }}>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Value</p>
                  <p className="text-2xl mt-1">PKR {(stats.totalValue / 1000).toFixed(0)}K</p>
                </div>
                <div className="p-3 rounded-lg bg-green-100">
                  <DollarSign className="size-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }}>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Approval</p>
                  <p className="text-2xl mt-1">{stats.pending}</p>
                </div>
                <div className="p-3 rounded-lg bg-amber-100">
                  <Clock className="size-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }}>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Delivered</p>
                  <p className="text-2xl mt-1">{stats.delivered}</p>
                </div>
                <div className="p-3 rounded-lg bg-green-100">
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
              <CardTitle>Orders</CardTitle>
              <CardDescription>View and manage all sales orders</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Download className="size-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                <Input
                  placeholder="Search orders..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending_approval">Pending Approval</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="dispatched">Dispatched</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="invoiced">Invoiced</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Order Booker</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => {
                    const StatusIcon = STATUS_CONFIG[order.status].icon;
                    return (
                      <TableRow
                        key={order.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => handleViewOrder(order)}
                      >
                        <TableCell>{order.id}</TableCell>
                        <TableCell>{order.date}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell>{order.route}</TableCell>
                        <TableCell>{order.booker}</TableCell>
                        <TableCell>{order.items.length} items</TableCell>
                        <TableCell>PKR {order.value.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge className={STATUS_CONFIG[order.status].color}>
                            <StatusIcon className="size-3 mr-1" />
                            {STATUS_CONFIG[order.status].label}
                          </Badge>
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <div className="flex gap-2">
                            {order.status === 'pending_approval' && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleApproveClick(order)}
                                  className="text-green-600"
                                >
                                  <CheckCircle className="size-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRejectClick(order)}
                                  className="text-red-600"
                                >
                                  <XCircle className="size-4" />
                                </Button>
                              </>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewOrder(order)}
                            >
                              <Eye className="size-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Order Detail Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details - {selectedOrder?.id}</DialogTitle>
            <DialogDescription>
              Complete order information and items
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4">
              {/* Status Badge */}
              <div className="flex items-center justify-between">
                <Badge className={STATUS_CONFIG[selectedOrder.status].color + ' text-sm px-3 py-1'}>
                  {STATUS_CONFIG[selectedOrder.status].label}
                </Badge>
                <span className="text-sm text-gray-600">{selectedOrder.date}</span>
              </div>

              <Separator />

              {/* Customer Info */}
              <div>
                <h3 className="mb-3 flex items-center gap-2">
                  <User className="size-4" />
                  Customer Information
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Customer:</span>
                    <p>{selectedOrder.customer}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Customer ID:</span>
                    <p>{selectedOrder.customerId}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Route:</span>
                    <p>{selectedOrder.route}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Order Booker:</span>
                    <p>{selectedOrder.booker}</p>
                  </div>
                  {selectedOrder.deliveryAddress && (
                    <div className="col-span-2">
                      <span className="text-gray-600">Delivery Address:</span>
                      <p>{selectedOrder.deliveryAddress}</p>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              {/* Credit Info */}
              {selectedOrder.creditLimit && (
                <>
                  <div>
                    <h3 className="mb-3 flex items-center gap-2">
                      <CreditCard className="size-4" />
                      Credit Information
                    </h3>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Credit Limit:</span>
                        <p>PKR {selectedOrder.creditLimit.toLocaleString()}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Current Balance:</span>
                        <p>PKR {selectedOrder.currentBalance?.toLocaleString()}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Available Credit:</span>
                        <p className={((selectedOrder.currentBalance || 0) + selectedOrder.value) > selectedOrder.creditLimit ? 'text-red-600' : 'text-green-600'}>
                          PKR {(selectedOrder.creditLimit - (selectedOrder.currentBalance || 0) - selectedOrder.value).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    {((selectedOrder.currentBalance || 0) + selectedOrder.value) > selectedOrder.creditLimit && (
                      <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded flex items-start gap-2 text-sm text-red-800">
                        <AlertCircle className="size-4 mt-0.5" />
                        <span>Warning: This order will exceed the customer's credit limit!</span>
                      </div>
                    )}
                  </div>
                  <Separator />
                </>
              )}

              {/* Order Items */}
              <div>
                <h3 className="mb-3 flex items-center gap-2">
                  <Package className="size-4" />
                  Order Items
                </h3>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Price Type</TableHead>
                        <TableHead className="text-right">Quantity</TableHead>
                        <TableHead className="text-right">Unit Price</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedOrder.items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <div>
                              <p>{item.productName}</p>
                              <p className="text-xs text-gray-500">{item.productId}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{item.priceType}</Badge>
                          </TableCell>
                          <TableCell className="text-right">{item.quantity}</TableCell>
                          <TableCell className="text-right">PKR {item.unitPrice.toLocaleString()}</TableCell>
                          <TableCell className="text-right">PKR {item.total.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell colSpan={4} className="text-right">Total:</TableCell>
                        <TableCell className="text-right">
                          PKR {selectedOrder.value.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </div>

              {selectedOrder.notes && (
                <>
                  <Separator />
                  <div>
                    <h3 className="mb-2">Notes</h3>
                    <p className="text-sm text-gray-600">{selectedOrder.notes}</p>
                  </div>
                </>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Close
            </Button>
            {selectedOrder?.status === 'pending_approval' && (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsViewDialogOpen(false);
                    handleRejectClick(selectedOrder);
                  }}
                  className="text-red-600 border-red-600 hover:bg-red-50"
                >
                  <XCircle className="size-4 mr-2" />
                  Reject
                </Button>
                <Button
                  onClick={() => {
                    setIsViewDialogOpen(false);
                    handleApproveClick(selectedOrder);
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <CheckCircle className="size-4 mr-2" />
                  Approve
                </Button>
              </>
            )}
            {selectedOrder?.status === 'approved' && (
              <Button
                onClick={() => handleMarkDispatched(selectedOrder)}
                className={`bg-gradient-to-r ${gradientColor} text-white`}
              >
                <Truck className="size-4 mr-2" />
                Mark as Dispatched
              </Button>
            )}
            {selectedOrder?.status === 'dispatched' && (
              <Button
                onClick={() => handleMarkDelivered(selectedOrder)}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <CheckCircle className="size-4 mr-2" />
                Mark as Delivered
              </Button>
            )}
            {selectedOrder?.status === 'delivered' && (
              <Button
                onClick={() => handleCreateInvoice(selectedOrder)}
                className={`bg-gradient-to-r ${gradientColor} text-white`}
              >
                <FileText className="size-4 mr-2" />
                Create Invoice
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Dialog */}
      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Order</DialogTitle>
            <DialogDescription>
              Confirm order approval for {selectedOrder?.id}
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Customer:</span>
                  <span>{selectedOrder.customer}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Order Value:</span>
                  <span>PKR {selectedOrder.value.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Items:</span>
                  <span>{selectedOrder.items.length} items</span>
                </div>
              </div>

              {selectedOrder.creditLimit && (
                <div className="p-4 border rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Credit Limit:</span>
                    <span>PKR {selectedOrder.creditLimit.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Current Balance:</span>
                    <span>PKR {selectedOrder.currentBalance?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">After This Order:</span>
                    <span className={((selectedOrder.currentBalance || 0) + selectedOrder.value) > selectedOrder.creditLimit ? 'text-red-600' : ''}>
                      PKR {((selectedOrder.currentBalance || 0) + selectedOrder.value).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}

              {selectedOrder.creditLimit && ((selectedOrder.currentBalance || 0) + selectedOrder.value) > selectedOrder.creditLimit && (
                <div className="p-3 bg-red-50 border border-red-200 rounded flex items-start gap-2 text-sm text-red-800">
                  <AlertCircle className="size-4 mt-0.5" />
                  <span>This order will exceed the customer's credit limit. Admin approval may be required.</span>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsApproveDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleApprove}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <CheckCircle className="size-4 mr-2" />
              Confirm Approval
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Order</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting order {selectedOrder?.id}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Rejection Reason *</Label>
              <Textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Enter reason for rejection..."
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleReject}
              variant="destructive"
            >
              <XCircle className="size-4 mr-2" />
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
