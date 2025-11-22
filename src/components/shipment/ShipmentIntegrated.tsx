import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Truck, Search, MapPin, Package, Clock, CheckCircle, User, Phone, Navigation, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';
import { useDataStore } from '../../lib/data-store';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
  name?: string;
}

interface ShipmentProps {
  user: User;
  company: Company;
}

export function ShipmentIntegrated({ user, company }: ShipmentProps) {
  const { orders, updateOrder } = useDataStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<typeof orders[0] | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Filter orders by company
  const companyOrders = orders.filter(o => o.company === company);

  // Get orders ready for shipment (confirmed or processing)
  const shipmentsReady = companyOrders.filter(o => 
    o.status === 'confirmed' || o.status === 'processing'
  );
  
  // In transit (shipped)
  const shipmentsInTransit = companyOrders.filter(o => o.status === 'shipped');
  
  // Delivered
  const shipmentsDelivered = companyOrders.filter(o => o.status === 'delivered');

  // Filter shipments
  const filteredOrders = companyOrders.filter(order => {
    const matchesSearch = order.orderNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         order.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleShipOrder = (orderId: string) => {
    updateOrder(orderId, {
      status: 'shipped',
      shippedAt: new Date().toISOString(),
    });
    toast.success('Order marked as shipped!');
  };

  const handleViewDetails = (order: typeof orders[0]) => {
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  };

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl tracking-tight">Shipment & Delivery</h1>
          <p className="text-muted-foreground mt-2">Track and manage order deliveries</p>
        </motion.div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="hover:shadow-lg transition-all border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Ready to Ship</p>
                  <p className="text-3xl font-bold text-blue-600">{shipmentsReady.length}</p>
                </div>
                <div className="size-12 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl flex items-center justify-center">
                  <Package className="size-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="hover:shadow-lg transition-all border-l-4 border-l-purple-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">In Transit</p>
                  <p className="text-3xl font-bold text-purple-600">{shipmentsInTransit.length}</p>
                </div>
                <div className="size-12 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl flex items-center justify-center">
                  <Truck className="size-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="hover:shadow-lg transition-all border-l-4 border-l-emerald-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Delivered</p>
                  <p className="text-3xl font-bold text-emerald-600">{shipmentsDelivered.length}</p>
                </div>
                <div className="size-12 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="size-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="hover:shadow-lg transition-all border-l-4 border-l-indigo-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
                  <p className="text-3xl font-bold">{companyOrders.length}</p>
                </div>
                <div className="size-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
                  <Package className="size-6 text-indigo-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Shipments Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Shipments</CardTitle>
              <CardDescription>Track and manage order deliveries</CardDescription>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search by order or customer..."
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
                  <SelectItem value="confirmed">Ready to Ship</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="shipped">In Transit</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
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
                <TableHead>Warehouse</TableHead>
                <TableHead>Items</TableHead>
                <TableHead className="text-right">Value</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    No shipments found
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => {
                  const statusColors: Record<string, string> = {
                    pending: 'bg-amber-50 text-amber-700 border-amber-200',
                    confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
                    processing: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                    shipped: 'bg-purple-50 text-purple-700 border-purple-200',
                    delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    cancelled: 'bg-red-50 text-red-700 border-red-200',
                  };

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
                        <div className="flex items-center gap-2">
                          <MapPin className="size-4 text-muted-foreground" />
                          {order.warehouse}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{order.items.length} items</Badge>
                      </TableCell>
                      <TableCell className="text-right font-bold">
                        PKR {order.total.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusColors[order.status]}>
                          {order.status === 'confirmed' && <Package className="size-3 mr-1" />}
                          {order.status === 'processing' && <Clock className="size-3 mr-1" />}
                          {order.status === 'shipped' && <Truck className="size-3 mr-1" />}
                          {order.status === 'delivered' && <CheckCircle className="size-3 mr-1" />}
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDetails(order)}
                          >
                            View
                          </Button>
                          {(order.status === 'confirmed' || order.status === 'processing') && (
                            <Button
                              size="sm"
                              onClick={() => handleShipOrder(order.id)}
                            >
                              <Truck className="size-4 mr-1" />
                              Ship
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Shipment Details</DialogTitle>
            <DialogDescription>
              {selectedOrder?.orderNo} - {selectedOrder?.customerName}
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6 py-4">
              {/* Order Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Order Number</Label>
                  <p className="font-mono font-bold">{selectedOrder.orderNo}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <Badge variant="outline" className="capitalize">{selectedOrder.status}</Badge>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Customer</Label>
                  <p className="font-medium">{selectedOrder.customerName}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Warehouse</Label>
                  <p>{selectedOrder.warehouse}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Order Date</Label>
                  <p>{selectedOrder.date} {selectedOrder.time}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Total Value</Label>
                  <p className="font-bold text-indigo-600">PKR {selectedOrder.total.toLocaleString()}</p>
                </div>
              </div>

              {/* Items */}
              <div>
                <Label className="mb-2">Items to Ship</Label>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">{item.productCode}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">Qty: {item.quantity}</p>
                        <p className="text-xs text-muted-foreground">PKR {item.total.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedOrder.notes && (
                <div>
                  <Label className="text-xs text-muted-foreground">Notes</Label>
                  <p className="text-sm mt-1">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            {selectedOrder && (selectedOrder.status === 'confirmed' || selectedOrder.status === 'processing') && (
              <Button onClick={() => {
                handleShipOrder(selectedOrder.id);
                setIsDetailsOpen(false);
              }}>
                <Truck className="size-4 mr-2" />
                Mark as Shipped
              </Button>
            )}
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
