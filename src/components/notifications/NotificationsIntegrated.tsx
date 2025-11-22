import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Bell, CheckCircle, AlertTriangle, Info, Package, DollarSign, TrendingDown, Clock, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { useDataStore } from '../../lib/data-store';
import { CommunicationDemo } from '../communication/CommunicationDemo';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
  name?: string;
}

interface NotificationsProps {
  user: User;
  company: Company;
}

interface Notification {
  id: string;
  type: 'low_stock' | 'out_of_stock' | 'credit_limit' | 'order_pending' | 'delivery_pending' | 'info';
  title: string;
  message: string;
  timestamp: string;
  priority: 'high' | 'medium' | 'low';
  read: boolean;
}

export function NotificationsIntegrated({ user, company }: NotificationsProps) {
  const { stock, products, customers, orders } = useDataStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeView, setActiveView] = useState<'alerts' | 'communication'>('alerts');

  // Generate real-time notifications from data
  const generatedNotifications = useMemo(() => {
    const notifs: Notification[] = [];
    
    // Low stock alerts
    const companyStock = stock.filter(s => s.company === company);
    companyStock.forEach(s => {
      const product = products.find(p => p.id === s.productId);
      if (!product) return;
      
      if (s.quantity === 0) {
        notifs.push({
          id: `out-${s.id}`,
          type: 'out_of_stock',
          title: 'Out of Stock',
          message: `${product.name} is out of stock in ${s.warehouse}`,
          timestamp: new Date().toISOString(),
          priority: 'high',
          read: false,
        });
      } else if (s.quantity <= s.minLevel && s.quantity > 0) {
        notifs.push({
          id: `low-${s.id}`,
          type: 'low_stock',
          title: 'Low Stock Alert',
          message: `${product.name} is running low in ${s.warehouse} (${s.quantity} units)`,
          timestamp: new Date().toISOString(),
          priority: 'medium',
          read: false,
        });
      }
    });

    // Credit limit warnings (customers near their limit)
    const companyCustomers = customers.filter(c => c.company === company);
    companyCustomers.forEach(c => {
      if (c.creditLimit > 0) {
        const utilization = (c.balance / c.creditLimit) * 100;
        if (utilization >= 90) {
          notifs.push({
            id: `credit-${c.id}`,
            type: 'credit_limit',
            title: 'Credit Limit Warning',
            message: `${c.name} has used ${utilization.toFixed(0)}% of credit limit`,
            timestamp: new Date().toISOString(),
            priority: 'high',
            read: false,
          });
        }
      }
    });

    // Pending orders
    const companyOrders = orders.filter(o => o.company === company);
    const pendingOrders = companyOrders.filter(o => o.status === 'pending');
    if (pendingOrders.length > 0) {
      notifs.push({
        id: 'pending-orders',
        type: 'order_pending',
        title: 'Pending Orders',
        message: `${pendingOrders.length} orders waiting for approval`,
        timestamp: new Date().toISOString(),
        priority: 'medium',
        read: false,
      });
    }

    // Deliveries pending
    const shippedOrders = companyOrders.filter(o => o.status === 'shipped');
    if (shippedOrders.length > 0) {
      notifs.push({
        id: 'pending-deliveries',
        type: 'delivery_pending',
        title: 'Pending Deliveries',
        message: `${shippedOrders.length} orders out for delivery`,
        timestamp: new Date().toISOString(),
        priority: 'low',
        read: false,
      });
    }

    return notifs.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }, [stock, products, customers, orders, company]);

  const highPriorityCount = generatedNotifications.filter(n => n.priority === 'high').length;
  const mediumPriorityCount = generatedNotifications.filter(n => n.priority === 'medium').length;
  const lowPriorityCount = generatedNotifications.filter(n => n.priority === 'low').length;

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'out_of_stock':
        return <Package className="size-5 text-red-600" />;
      case 'low_stock':
        return <TrendingDown className="size-5 text-amber-600" />;
      case 'credit_limit':
        return <DollarSign className="size-5 text-red-600" />;
      case 'order_pending':
        return <Clock className="size-5 text-blue-600" />;
      case 'delivery_pending':
        return <Package className="size-5 text-purple-600" />;
      default:
        return <Info className="size-5 text-blue-600" />;
    }
  };

  const getPriorityColor = (priority: Notification['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'low':
        return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl tracking-tight">Notifications & Communication</h1>
          <p className="text-muted-foreground mt-2">System alerts and communication center</p>
        </motion.div>
        <div className="flex gap-2">
          <Button
            variant={activeView === 'alerts' ? 'default' : 'outline'}
            onClick={() => setActiveView('alerts')}
          >
            <Bell className="size-4 mr-2" />
            Alerts
          </Button>
          <Button
            variant={activeView === 'communication' ? 'default' : 'outline'}
            onClick={() => setActiveView('communication')}
          >
            <MessageSquare className="size-4 mr-2" />
            Communication
          </Button>
        </div>
      </div>

      {activeView === 'communication' ? (
        <CommunicationDemo company={company} />
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-4 gap-6">
            <Card className="border-l-4 border-l-red-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">High Priority</p>
                    <p className="text-3xl font-bold text-red-600">{highPriorityCount}</p>
                  </div>
                  <AlertTriangle className="size-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-amber-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Medium Priority</p>
                    <p className="text-3xl font-bold text-amber-600">{mediumPriorityCount}</p>
                  </div>
                  <Bell className="size-8 text-amber-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-blue-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Low Priority</p>
                    <p className="text-3xl font-bold text-blue-600">{lowPriorityCount}</p>
                  </div>
                  <Info className="size-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-indigo-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Alerts</p>
                    <p className="text-3xl font-bold">{generatedNotifications.length}</p>
                  </div>
                  <Bell className="size-8 text-indigo-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Notifications List */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Active Notifications</CardTitle>
                  <CardDescription>Real-time alerts from system data</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="all" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="all">
                    All ({generatedNotifications.length})
                  </TabsTrigger>
                  <TabsTrigger value="high">
                    High Priority ({highPriorityCount})
                  </TabsTrigger>
                  <TabsTrigger value="medium">
                    Medium ({mediumPriorityCount})
                  </TabsTrigger>
                  <TabsTrigger value="low">
                    Low ({lowPriorityCount})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="space-y-3">
                  {generatedNotifications.length === 0 ? (
                    <div className="text-center py-12">
                      <CheckCircle className="size-12 mx-auto text-emerald-600 mb-4" />
                      <p className="text-lg font-medium">All Clear!</p>
                      <p className="text-sm text-muted-foreground">No active notifications</p>
                    </div>
                  ) : (
                    generatedNotifications.map((notif) => (
                      <Card key={notif.id} className="hover:shadow-md transition-all">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className="mt-1">{getIcon(notif.type)}</div>
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h4 className="font-medium">{notif.title}</h4>
                                  <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>
                                </div>
                                <Badge variant="outline" className={getPriorityColor(notif.priority)}>
                                  {notif.priority}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {new Date(notif.timestamp).toLocaleString('en-GB', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </TabsContent>

                <TabsContent value="high" className="space-y-3">
                  {generatedNotifications.filter(n => n.priority === 'high').map((notif) => (
                    <Card key={notif.id} className="hover:shadow-md transition-all">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className="mt-1">{getIcon(notif.type)}</div>
                          <div className="flex-1">
                            <h4 className="font-medium">{notif.title}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>

                <TabsContent value="medium" className="space-y-3">
                  {generatedNotifications.filter(n => n.priority === 'medium').map((notif) => (
                    <Card key={notif.id} className="hover:shadow-md transition-all">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className="mt-1">{getIcon(notif.type)}</div>
                          <div className="flex-1">
                            <h4 className="font-medium">{notif.title}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>

                <TabsContent value="low" className="space-y-3">
                  {generatedNotifications.filter(n => n.priority === 'low').map((notif) => (
                    <Card key={notif.id} className="hover:shadow-md transition-all">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className="mt-1">{getIcon(notif.type)}</div>
                          <div className="flex-1">
                            <h4 className="font-medium">{notif.title}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}