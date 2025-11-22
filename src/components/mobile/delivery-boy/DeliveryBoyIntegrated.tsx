import { useState } from 'react';
import { Card, CardContent } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Input } from '../../ui/input';
import { ScrollArea } from '../../ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../../ui/dialog';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { 
  Home, Package, CheckCircle, MapPin, Phone, Navigation, Clock,
  LogOut, Menu, User, DollarSign, AlertCircle, Camera, FileText,
  TrendingUp, Truck, Map
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';
import { useDataStore } from '../../../lib/data-store';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  name: string;
  username: string;
  role: string;
  routes?: string[];
}

interface DeliveryBoyProps {
  user: User;
  company: Company;
  onCompanyChange: (company: Company) => void;
  onLogout: () => void;
}

type View = 'home' | 'deliveries' | 'completed';

export function DeliveryBoyIntegrated({ user, company, onCompanyChange, onLogout }: DeliveryBoyProps) {
  const {
    orders,
    updateOrder,
    updateCustomerBalance,
  } = useDataStore();

  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedOrder, setSelectedOrder] = useState<typeof orders[0] | null>(null);
  const [isDeliveryDialogOpen, setIsDeliveryDialogOpen] = useState(false);
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentReceived, setPaymentReceived] = useState<number>(0);

  // Get orders assigned to delivery (shipped status)
  const assignedDeliveries = orders.filter(o => 
    o.company === company && 
    o.status === 'shipped'
  );

  // Today's deliveries
  const today = new Date().toLocaleDateString('en-GB');
  const todayDeliveries = orders.filter(o => 
    o.company === company && 
    o.status === 'delivered' &&
    o.date === today
  );

  // Get completed deliveries by this user
  const completedDeliveries = orders.filter(o =>
    o.company === company &&
    o.status === 'delivered'
  );

  const todayValue = todayDeliveries.reduce((sum, o) => sum + o.total, 0);
  const todayCollected = todayDeliveries.reduce((sum, o) => 
    o.payment === 'cash' || o.payment === 'card' ? sum + o.total : sum, 0
  );

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  const handleStartDelivery = (order: typeof orders[0]) => {
    setSelectedOrder(order);
    setPaymentReceived(0);
    setDeliveryNotes('');
    setIsDeliveryDialogOpen(true);
  };

  const handleCompleteDelivery = () => {
    if (!selectedOrder) return;

    // Update order status to delivered
    updateOrder(selectedOrder.id, {
      status: 'delivered',
      paymentStatus: paymentReceived >= selectedOrder.total ? 'paid' : 'pending',
      deliveredAt: new Date().toISOString(),
      deliveryNotes: deliveryNotes,
    });

    // If payment received, update customer balance
    if (selectedOrder.payment === 'credit' && paymentReceived > 0) {
      // Payment received against credit reduces balance
      updateCustomerBalance(selectedOrder.customerId, -paymentReceived);
    }

    toast.success(`Delivery completed! ${selectedOrder.orderNo}`);
    setIsDeliveryDialogOpen(false);
    setSelectedOrder(null);
    setCurrentView('completed');
  };

  const handleCancelDelivery = () => {
    if (!selectedOrder) return;

    if (confirm('Are you sure you want to cancel this delivery?')) {
      updateOrder(selectedOrder.id, {
        status: 'cancelled',
        deliveryNotes: `Cancelled by ${user.name}: ${deliveryNotes}`,
      });
      toast.error('Delivery cancelled');
      setIsDeliveryDialogOpen(false);
      setSelectedOrder(null);
    }
  };

  // Render Home View
  const renderHome = () => (
    <ScrollArea className="h-full">
      <div className="space-y-4 p-4 pb-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className={`bg-gradient-to-r ${gradientColor} text-white rounded-2xl p-6 shadow-xl`}>
            <h2 className="text-2xl font-bold mb-2">Welcome, {user.name}!</h2>
            <p className="opacity-90 text-sm">Delivery Boy - {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <Truck className="size-8 text-blue-600" />
                <Badge variant="outline" className="bg-blue-50 text-blue-700">Pending</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Pending Deliveries</p>
              <p className="text-3xl font-bold">{assignedDeliveries.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle className="size-8 text-emerald-600" />
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700">Today</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Completed Today</p>
              <p className="text-3xl font-bold">{todayDeliveries.length}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="size-8 text-indigo-600" />
              </div>
              <p className="text-sm text-muted-foreground">Today's Value</p>
              <p className="text-2xl font-bold text-indigo-600">PKR {(todayValue / 1000).toFixed(0)}K</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="size-8 text-emerald-600" />
              </div>
              <p className="text-sm text-muted-foreground">Cash Collected</p>
              <p className="text-2xl font-bold text-emerald-600">PKR {(todayCollected / 1000).toFixed(0)}K</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-3">
          <Button 
            className="w-full h-16 text-lg"
            onClick={() => setCurrentView('deliveries')}
            disabled={assignedDeliveries.length === 0}
          >
            <Package className="size-5 mr-2" />
            View Deliveries ({assignedDeliveries.length})
          </Button>

          <Button 
            variant="outline" 
            className="w-full h-14"
            onClick={() => setCurrentView('completed')}
          >
            <CheckCircle className="size-5 mr-2" />
            Completed Deliveries ({completedDeliveries.length})
          </Button>
        </div>
      </div>
    </ScrollArea>
  );

  // Render Deliveries View
  const renderDeliveries = () => (
    <ScrollArea className="h-full">
      <div className="space-y-3 p-4 pb-6">
        {assignedDeliveries.length === 0 ? (
          <Card className="p-8">
            <div className="text-center text-muted-foreground">
              <Package className="size-12 mx-auto mb-4 opacity-50" />
              <p>No pending deliveries</p>
            </div>
          </Card>
        ) : (
          assignedDeliveries.map((order) => (
            <Card key={order.id} className="hover:shadow-md transition-all">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-mono font-bold">{order.orderNo}</p>
                    <p className="text-xs text-muted-foreground">{order.date}</p>
                  </div>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700">
                    {order.status}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <User className="size-4 text-muted-foreground mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{order.customerName}</p>
                      {order.notes && (
                        <p className="text-xs text-muted-foreground mt-1">{order.notes}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Package className="size-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">{order.items.length} items</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <DollarSign className="size-4 text-muted-foreground" />
                    <p className="text-sm">
                      <span className="font-bold text-indigo-600">PKR {order.total.toLocaleString()}</span>
                      <Badge variant="outline" className="ml-2 capitalize">{order.payment}</Badge>
                    </p>
                  </div>
                  
                  <div className="pt-3 border-t flex gap-2">
                    <Button 
                      className="flex-1"
                      onClick={() => handleStartDelivery(order)}
                    >
                      <CheckCircle className="size-4 mr-2" />
                      Complete Delivery
                    </Button>
                    <Button variant="outline" size="icon">
                      <Navigation className="size-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </ScrollArea>
  );

  // Render Completed View
  const renderCompleted = () => (
    <ScrollArea className="h-full">
      <div className="space-y-3 p-4 pb-6">
        {completedDeliveries.length === 0 ? (
          <Card className="p-8">
            <div className="text-center text-muted-foreground">
              <CheckCircle className="size-12 mx-auto mb-4 opacity-50" />
              <p>No completed deliveries</p>
            </div>
          </Card>
        ) : (
          completedDeliveries.map((order) => (
            <Card key={order.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-mono font-bold">{order.orderNo}</p>
                    <p className="text-xs text-muted-foreground">{order.date}</p>
                  </div>
                  <Badge variant="outline" className="bg-emerald-50 text-emerald-700">
                    <CheckCircle className="size-3 mr-1" />
                    Delivered
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="size-4 text-muted-foreground" />
                    <p className="text-sm font-medium">{order.customerName}</p>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-bold">PKR {order.total.toLocaleString()}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Payment</span>
                    <Badge variant="outline" className="capitalize">{order.payment}</Badge>
                  </div>

                  {order.deliveryNotes && (
                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground">{order.deliveryNotes}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </ScrollArea>
  );

  return (
    <div className="h-screen w-full flex flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <div className={`bg-gradient-to-r ${gradientColor} text-white p-4 shadow-lg shrink-0`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-10 bg-white/20 rounded-full flex items-center justify-center">
              <Truck className="size-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg">
                {currentView === 'home' && 'Dashboard'}
                {currentView === 'deliveries' && 'My Deliveries'}
                {currentView === 'completed' && 'Completed Today'}
              </h1>
              <p className="text-xs opacity-90">{company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}</p>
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
        {currentView === 'deliveries' && renderDeliveries()}
        {currentView === 'completed' && renderCompleted()}
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t p-2 shadow-lg">
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant={currentView === 'home' ? 'default' : 'ghost'}
            className="flex flex-col items-center h-auto py-2"
            onClick={() => setCurrentView('home')}
          >
            <Home className="size-5 mb-1" />
            <span className="text-xs">Home</span>
          </Button>
          <Button
            variant={currentView === 'deliveries' ? 'default' : 'ghost'}
            className="flex flex-col items-center h-auto py-2"
            onClick={() => setCurrentView('deliveries')}
          >
            <Package className="size-5 mb-1" />
            <span className="text-xs">Deliveries</span>
            {assignedDeliveries.length > 0 && (
              <Badge className="absolute top-1 right-1 size-5 rounded-full p-0 flex items-center justify-center">
                {assignedDeliveries.length}
              </Badge>
            )}
          </Button>
          <Button
            variant={currentView === 'completed' ? 'default' : 'ghost'}
            className="flex flex-col items-center h-auto py-2"
            onClick={() => setCurrentView('completed')}
          >
            <CheckCircle className="size-5 mb-1" />
            <span className="text-xs">Completed</span>
          </Button>
        </div>
      </div>

      {/* Delivery Dialog */}
      <Dialog open={isDeliveryDialogOpen} onOpenChange={setIsDeliveryDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Complete Delivery</DialogTitle>
            <DialogDescription>
              {selectedOrder?.orderNo} - {selectedOrder?.customerName}
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 py-4">
              {/* Order Details */}
              <Card className="bg-slate-50">
                <CardContent className="p-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Order Amount</span>
                    <span className="font-bold">PKR {selectedOrder.total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Payment Type</span>
                    <Badge variant="outline" className="capitalize">{selectedOrder.payment}</Badge>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Items</span>
                    <span>{selectedOrder.items.length} products</span>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Collection */}
              {(selectedOrder.payment === 'cash' || selectedOrder.payment === 'credit') && (
                <div>
                  <Label>Payment Received (PKR)</Label>
                  <Input
                    type="number"
                    value={paymentReceived}
                    onChange={(e) => setPaymentReceived(Number(e.target.value))}
                    placeholder="Enter amount received"
                    className="mt-2"
                  />
                  {selectedOrder.payment === 'credit' && paymentReceived === 0 && (
                    <p className="text-xs text-amber-600 mt-1">
                      <AlertCircle className="size-3 inline mr-1" />
                      Credit sale - Customer will pay later
                    </p>
                  )}
                </div>
              )}

              {/* Delivery Notes */}
              <div>
                <Label>Delivery Notes (Optional)</Label>
                <Textarea
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="Add any notes about the delivery..."
                  rows={3}
                  className="mt-2"
                />
              </div>

              {/* Warnings */}
              {paymentReceived < selectedOrder.total && selectedOrder.payment === 'cash' && (
                <Card className="bg-amber-50 border-amber-200">
                  <CardContent className="p-3">
                    <div className="flex gap-2">
                      <AlertCircle className="size-4 text-amber-600 mt-0.5" />
                      <div className="text-sm text-amber-800">
                        <p className="font-medium">Partial Payment</p>
                        <p className="text-xs">Remaining: PKR {(selectedOrder.total - paymentReceived).toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button
              variant="destructive"
              onClick={handleCancelDelivery}
              className="w-full sm:w-auto"
            >
              Cancel Delivery
            </Button>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                onClick={() => setIsDeliveryDialogOpen(false)}
                className="flex-1 sm:flex-none"
              >
                Back
              </Button>
              <Button
                onClick={handleCompleteDelivery}
                className="flex-1 sm:flex-none"
              >
                <CheckCircle className="size-4 mr-2" />
                Complete
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}