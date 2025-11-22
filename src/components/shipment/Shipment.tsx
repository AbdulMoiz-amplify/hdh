import { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import {
  Truck,
  Package,
  MapPin,
  CheckCircle,
  Clock,
  XCircle,
  Plus,
  Search,
  Download,
  Eye,
  Navigation,
  AlertCircle,
  FileText,
  Map
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
}

interface ShipmentProps {
  user: User;
  company: Company;
}

interface Shipment {
  id: string;
  date: string;
  route: string;
  driver: string;
  vehicle: string;
  orders: number;
  totalValue: number;
  status: 'planned' | 'in_transit' | 'completed' | 'partial';
  departureTime?: string;
  deliveredOrders?: number;
}

interface Delivery {
  id: string;
  shipmentId: string;
  orderId: string;
  customer: string;
  address: string;
  value: number;
  status: 'pending' | 'delivered' | 'failed' | 'returned';
  deliveryTime?: string;
  signature?: string;
  notes?: string;
}

const INITIAL_SHIPMENTS: Shipment[] = [
  { id: 'SHP-001', date: '17/11/2024', route: 'RT-001', driver: 'Ali Raza', vehicle: 'KHI-1234', orders: 12, totalValue: 345000, status: 'in_transit', departureTime: '09:00', deliveredOrders: 7 },
  { id: 'SHP-002', date: '17/11/2024', route: 'RT-002', driver: 'Ahmed Khan', vehicle: 'KHI-5678', orders: 15, totalValue: 428000, status: 'planned', departureTime: '10:00' },
  { id: 'SHP-003', date: '16/11/2024', route: 'RT-001', driver: 'Ali Raza', vehicle: 'KHI-1234', orders: 14, totalValue: 395000, status: 'completed', departureTime: '09:15', deliveredOrders: 14 },
  { id: 'SHP-004', date: '16/11/2024', route: 'RT-003', driver: 'Bilal Hassan', vehicle: 'KHI-9012', orders: 18, totalValue: 512000, status: 'partial', departureTime: '08:45', deliveredOrders: 15 },
];

const INITIAL_DELIVERIES: Delivery[] = [
  { id: 'DEL-001', shipmentId: 'SHP-001', orderId: 'SO-2547', customer: 'Zahid Traders', address: 'Shop 12, Gulshan Market', value: 45230, status: 'delivered', deliveryTime: '10:30', signature: 'Signed' },
  { id: 'DEL-002', shipmentId: 'SHP-001', orderId: 'SO-2546', customer: 'Ahmed Store', address: 'Plot 45, Bahadurabad', value: 28900, status: 'delivered', deliveryTime: '11:15', signature: 'Signed' },
  { id: 'DEL-003', shipmentId: 'SHP-001', orderId: 'SO-2545', customer: 'Bilal Mart', address: 'Main Road, Clifton', value: 67800, status: 'pending' },
  { id: 'DEL-004', shipmentId: 'SHP-001', orderId: 'SO-2544', customer: 'Khan Traders', address: 'Block 5, Gulshan', value: 32100, status: 'pending' },
];

const VEHICLES = [
  { id: 'V-001', number: 'KHI-1234', type: 'Suzuki Pickup', driver: 'Ali Raza', status: 'active' },
  { id: 'V-002', number: 'KHI-5678', type: 'Mazda Truck', driver: 'Ahmed Khan', status: 'active' },
  { id: 'V-003', number: 'KHI-9012', type: 'Suzuki Pickup', driver: 'Bilal Hassan', status: 'active' },
];

const STATUS_CONFIG = {
  planned: { label: 'Planned', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Clock },
  in_transit: { label: 'In Transit', color: 'bg-purple-100 text-purple-800 border-purple-200', icon: Truck },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: CheckCircle },
  partial: { label: 'Partial Delivery', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: AlertCircle },
};

const DELIVERY_STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  delivered: { label: 'Delivered', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  failed: { label: 'Failed', color: 'bg-red-100 text-red-800 border-red-200' },
  returned: { label: 'Returned', color: 'bg-orange-100 text-orange-800 border-orange-200' },
};

export function Shipment({ user, company }: ShipmentProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [shipments, setShipments] = useState<Shipment[]>(INITIAL_SHIPMENTS);
  const [deliveries, setDeliveries] = useState<Delivery[]>(INITIAL_DELIVERIES);
  const [isPlanDialogOpen, setIsPlanDialogOpen] = useState(false);
  const [isDispatchDialogOpen, setIsDispatchDialogOpen] = useState(false);
  const [isDeliveryDialogOpen, setIsDeliveryDialogOpen] = useState(false);
  const [isTrackDialogOpen, setIsTrackDialogOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);

  const filteredShipments = shipments.filter(s =>
    s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.route.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.driver.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: shipments.length,
    planned: shipments.filter(s => s.status === 'planned').length,
    inTransit: shipments.filter(s => s.status === 'in_transit').length,
    completed: shipments.filter(s => s.status === 'completed').length,
    totalOrders: shipments.reduce((sum, s) => sum + s.orders, 0),
  };

  const handlePlanShipment = () => {
    setIsPlanDialogOpen(true);
  };

  const handleDispatchShipment = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setIsDispatchDialogOpen(true);
  };

  const handleTrackShipment = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setIsTrackDialogOpen(true);
  };

  const handleMarkDelivered = (delivery: Delivery) => {
    setSelectedDelivery(delivery);
    setIsDeliveryDialogOpen(true);
  };

  const confirmPlan = () => {
    toast.success('Shipment planned successfully!');
    setIsPlanDialogOpen(false);
  };

  const confirmDispatch = () => {
    if (selectedShipment) {
      setShipments(shipments.map(s =>
        s.id === selectedShipment.id ? { ...s, status: 'in_transit' } : s
      ));
      toast.success(`Shipment ${selectedShipment.id} dispatched!`);
      setIsDispatchDialogOpen(false);
    }
  };

  const confirmDelivery = () => {
    if (selectedDelivery) {
      setDeliveries(deliveries.map(d =>
        d.id === selectedDelivery.id ? { ...d, status: 'delivered', deliveryTime: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), signature: 'Signed' } : d
      ));
      toast.success('Delivery marked as completed!');
      setIsDeliveryDialogOpen(false);
    }
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl tracking-tight">Shipment & Delivery</h1>
          <p className="text-muted-foreground mt-2">Plan dispatches and track deliveries</p>
        </motion.div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11" onClick={() => toast.success('Exporting shipment data...')}>
            <Download className="size-4 mr-2" />
            Export
          </Button>
          <Button 
            className="h-11 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/30"
            onClick={handlePlanShipment}
          >
            <Plus className="size-4 mr-2" />
            Plan Shipment
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Truck className="size-5" />
              <span className="text-sm opacity-90">Total Shipments</span>
            </div>
            <div className="text-3xl">{stats.total}</div>
            <div className="text-xs opacity-75 mt-1">{stats.totalOrders} orders</div>
          </CardContent>
        </Card>

        {Object.entries(STATUS_CONFIG).map(([key, config], index) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <config.icon className="size-4" />
                  <span className="text-xs font-medium">{config.label}</span>
                </div>
                <div className="text-3xl">{stats[key as keyof typeof stats] as number || 0}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="shipments" className="space-y-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="shipments">Shipments</TabsTrigger>
          <TabsTrigger value="deliveries">Deliveries</TabsTrigger>
          <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
          <TabsTrigger value="routes">Route Planning</TabsTrigger>
        </TabsList>

        {/* Shipments Tab */}
        <TabsContent value="shipments">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Shipment Schedule</CardTitle>
                  <CardDescription>All planned and active shipments</CardDescription>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search shipments..." 
                    className="pl-10 w-64 h-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Shipment ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Driver</TableHead>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Orders</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredShipments.map((shipment, index) => (
                      <motion.tr
                        key={shipment.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-secondary/50 transition-colors"
                      >
                        <TableCell>
                          <Badge variant="outline" className="font-mono">{shipment.id}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{shipment.date}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
                            {shipment.route}
                          </Badge>
                        </TableCell>
                        <TableCell>{shipment.driver}</TableCell>
                        <TableCell className="font-mono text-sm">{shipment.vehicle}</TableCell>
                        <TableCell>
                          {shipment.status === 'in_transit' || shipment.status === 'partial' ? (
                            <span>{shipment.deliveredOrders}/{shipment.orders}</span>
                          ) : (
                            <span>{shipment.orders}</span>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">PKR {shipment.totalValue.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={STATUS_CONFIG[shipment.status].color}>
                            {STATUS_CONFIG[shipment.status].label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {shipment.status === 'planned' && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200"
                                onClick={() => handleDispatchShipment(shipment)}
                              >
                                <Truck className="size-3 mr-1" />
                                Dispatch
                              </Button>
                            )}
                            {(shipment.status === 'in_transit' || shipment.status === 'partial') && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="text-purple-600 hover:bg-purple-50 hover:border-purple-200"
                                onClick={() => handleTrackShipment(shipment)}
                              >
                                <Navigation className="size-3 mr-1" />
                                Track
                              </Button>
                            )}
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="hover:bg-indigo-50 hover:text-indigo-700"
                              onClick={() => handleTrackShipment(shipment)}
                            >
                              <Eye className="size-3 mr-1" />
                              View
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Deliveries Tab */}
        <TabsContent value="deliveries">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <CardTitle>Delivery Status</CardTitle>
              <CardDescription>Individual order deliveries</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Delivery ID</TableHead>
                      <TableHead>Order</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deliveries.map((delivery) => (
                      <TableRow key={delivery.id} className="hover:bg-secondary/50">
                        <TableCell>
                          <Badge variant="outline" className="font-mono">{delivery.id}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{delivery.orderId}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">{delivery.customer}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{delivery.address}</TableCell>
                        <TableCell>PKR {delivery.value.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={DELIVERY_STATUS_CONFIG[delivery.status].color}>
                            {DELIVERY_STATUS_CONFIG[delivery.status].label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {delivery.status === 'pending' && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="text-emerald-600 hover:bg-emerald-50"
                                onClick={() => handleMarkDelivered(delivery)}
                              >
                                <CheckCircle className="size-3 mr-1" />
                                Mark Delivered
                              </Button>
                            )}
                            {delivery.status === 'delivered' && (
                              <span className="text-xs text-muted-foreground">
                                Delivered at {delivery.deliveryTime}
                              </span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Vehicles Tab */}
        <TabsContent value="vehicles">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Fleet Management</CardTitle>
                  <CardDescription>Delivery vehicles and drivers</CardDescription>
                </div>
                <Button className="bg-gradient-to-r from-indigo-600 to-purple-600">
                  <Plus className="size-4 mr-2" />
                  Add Vehicle
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {VEHICLES.map((vehicle, index) => (
                  <motion.div
                    key={vehicle.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="border-border/50 hover:shadow-md transition-shadow">
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                          <div className="size-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                            <Truck className="size-6 text-indigo-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium font-mono">{vehicle.number}</h3>
                              <Badge variant="outline" className="bg-emerald-100 text-emerald-800 border-emerald-200">
                                {vehicle.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{vehicle.type}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <MapPin className="size-3" />
                              <span>Driver: {vehicle.driver}</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Route Planning Tab */}
        <TabsContent value="routes">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <CardTitle>Route Optimization</CardTitle>
              <CardDescription>Plan optimal delivery routes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Map className="size-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground mb-4">Route planning and optimization features</p>
                <Button className="bg-gradient-to-r from-indigo-600 to-purple-600">
                  <Navigation className="size-4 mr-2" />
                  Optimize Routes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Plan Shipment Dialog */}
      <Dialog open={isPlanDialogOpen} onOpenChange={setIsPlanDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Plan New Shipment</DialogTitle>
            <DialogDescription>Create a delivery shipment from approved orders</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" />
              </div>
              <div className="space-y-2">
                <Label>Route</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select route" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RT-001">RT-001</SelectItem>
                    <SelectItem value="RT-002">RT-002</SelectItem>
                    <SelectItem value="RT-003">RT-003</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Vehicle</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    {VEHICLES.map(v => (
                      <SelectItem key={v.id} value={v.id}>{v.number} - {v.type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Driver</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select driver" />
                  </SelectTrigger>
                  <SelectContent>
                    {VEHICLES.map(v => (
                      <SelectItem key={v.id} value={v.driver}>{v.driver}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Departure Time</Label>
                <Input type="time" />
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setIsPlanDialogOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600" onClick={confirmPlan}>
                Create Shipment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dispatch Shipment Dialog */}
      <Dialog open={isDispatchDialogOpen} onOpenChange={setIsDispatchDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dispatch Shipment - {selectedShipment?.id}</DialogTitle>
            <DialogDescription>Confirm dispatch and mark shipment as in transit</DialogDescription>
          </DialogHeader>
          {selectedShipment && (
            <div className="space-y-4">
              <div className="p-4 bg-secondary rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Route</span>
                  <span className="font-medium">{selectedShipment.route}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Driver</span>
                  <span className="font-medium">{selectedShipment.driver}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Vehicle</span>
                  <span className="font-medium font-mono">{selectedShipment.vehicle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Orders</span>
                  <span className="font-medium">{selectedShipment.orders}</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Actual Departure Time</Label>
                <Input type="time" defaultValue={new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} />
              </div>
              <div className="flex gap-2 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setIsDispatchDialogOpen(false)}>
                  Cancel
                </Button>
                <Button className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700" onClick={confirmDispatch}>
                  <Truck className="size-4 mr-2" />
                  Dispatch Now
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Track Shipment Dialog */}
      <Dialog open={isTrackDialogOpen} onOpenChange={setIsTrackDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Track Shipment - {selectedShipment?.id}</DialogTitle>
            <DialogDescription>Real-time delivery tracking and status</DialogDescription>
          </DialogHeader>
          {selectedShipment && (
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Current Status</span>
                  <Badge variant="outline" className={STATUS_CONFIG[selectedShipment.status].color}>
                    {STATUS_CONFIG[selectedShipment.status].label}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  Departed at {selectedShipment.departureTime} • {selectedShipment.deliveredOrders || 0}/{selectedShipment.orders} delivered
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Delivery Progress</Label>
                <div className="w-full bg-secondary rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 h-3 rounded-full transition-all"
                    style={{ width: `${((selectedShipment.deliveredOrders || 0) / selectedShipment.orders) * 100}%` }}
                  />
                </div>
              </div>

              <div className="border border-border rounded-lg p-4">
                <h4 className="font-medium mb-3">Deliveries</h4>
                <div className="space-y-2 max-h-64 overflow-auto">
                  {deliveries.filter(d => d.shipmentId === selectedShipment.id).map(delivery => (
                    <div key={delivery.id} className="flex items-center justify-between p-2 bg-secondary rounded">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{delivery.customer}</p>
                        <p className="text-xs text-muted-foreground">{delivery.orderId}</p>
                      </div>
                      <Badge variant="outline" className={DELIVERY_STATUS_CONFIG[delivery.status].color}>
                        {DELIVERY_STATUS_CONFIG[delivery.status].label}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Mark Delivered Dialog */}
      <Dialog open={isDeliveryDialogOpen} onOpenChange={setIsDeliveryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark as Delivered</DialogTitle>
            <DialogDescription>Confirm delivery completion</DialogDescription>
          </DialogHeader>
          {selectedDelivery && (
            <div className="space-y-4">
              <div className="p-4 bg-secondary rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Customer</span>
                  <span className="font-medium">{selectedDelivery.customer}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Order</span>
                  <span className="font-medium">{selectedDelivery.orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Value</span>
                  <span className="font-medium">PKR {selectedDelivery.value.toLocaleString()}</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Delivery Notes (Optional)</Label>
                <Textarea placeholder="Add any delivery notes..." />
              </div>
              <div className="flex gap-2 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setIsDeliveryDialogOpen(false)}>
                  Cancel
                </Button>
                <Button className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700" onClick={confirmDelivery}>
                  <CheckCircle className="size-4 mr-2" />
                  Confirm Delivery
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
