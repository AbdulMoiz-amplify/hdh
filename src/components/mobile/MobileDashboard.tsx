import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  TrendingUp, TrendingDown, Package, ShoppingCart, 
  DollarSign, Users, AlertCircle, CheckCircle, 
  Clock, Truck, ArrowRight, Sparkles, Zap
} from 'lucide-react';
import { motion } from 'motion/react';
import { useIsMobile, useSwipe } from '../../lib/mobile-utils';
import { PullToRefresh } from './PullToRefresh';
import { useState } from 'react';
import { useDataStore } from '../../lib/data-store';

type Company = 'al_noor' | 'falak';

interface MobileDashboardProps {
  user: { id: string; role: string; name?: string };
  company: Company;
}

export function MobileDashboard({ user, company }: MobileDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'quick' | 'alerts'>('overview');
  const { orders, stock, customers, posTransactions } = useDataStore();
  
  const isMobile = useIsMobile();

  // Swipe between tabs
  const swipeHandlers = useSwipe({
    onSwipeLeft: () => {
      if (activeTab === 'overview') setActiveTab('quick');
      else if (activeTab === 'quick') setActiveTab('alerts');
    },
    onSwipeRight: () => {
      if (activeTab === 'alerts') setActiveTab('quick');
      else if (activeTab === 'quick') setActiveTab('overview');
    }
  });

  // Calculate stats
  const companyOrders = orders.filter(o => o.company === company);
  const companyStock = stock.filter(s => s.company === company);
  const companyCustomers = customers.filter(c => c.company === company);
  const companyPOS = posTransactions.filter(t => t.company === company);

  const todayOrders = companyOrders.filter(o => o.date === new Date().toLocaleDateString('en-GB'));
  const pendingOrders = companyOrders.filter(o => o.status === 'pending').length;
  const lowStockItems = companyStock.filter(s => s.quantity <= s.minLevel).length;
  const totalRevenue = [...companyOrders, ...companyPOS].reduce((sum, item) => sum + item.total, 0);

  const stats = [
    {
      label: 'Today Orders',
      value: todayOrders.length,
      change: '+12%',
      trend: 'up',
      icon: ShoppingCart,
      color: 'from-blue-500 to-indigo-600'
    },
    {
      label: 'Pending',
      value: pendingOrders,
      change: '-5%',
      trend: 'down',
      icon: Clock,
      color: 'from-amber-500 to-orange-600'
    },
    {
      label: 'Revenue',
      value: `PKR ${(totalRevenue / 1000).toFixed(0)}K`,
      change: '+18%',
      trend: 'up',
      icon: DollarSign,
      color: 'from-emerald-500 to-teal-600'
    },
    {
      label: 'Low Stock',
      value: lowStockItems,
      change: lowStockItems > 0 ? 'Alert' : 'Good',
      trend: lowStockItems > 0 ? 'down' : 'up',
      icon: Package,
      color: 'from-purple-500 to-pink-600'
    }
  ];

  const quickActions = [
    { id: 'new-order', label: 'New Order', icon: ShoppingCart, color: 'bg-blue-500' },
    { id: 'scan-product', label: 'Scan Product', icon: Package, color: 'bg-purple-500' },
    { id: 'pos', label: 'POS', icon: Zap, color: 'bg-emerald-500' },
    { id: 'customers', label: 'Customers', icon: Users, color: 'bg-indigo-500' }
  ];

  const alerts = [
    { id: 1, type: 'warning', message: `${lowStockItems} products below minimum stock`, time: '5 min ago' },
    { id: 2, type: 'info', message: `${pendingOrders} orders pending confirmation`, time: '15 min ago' },
    { id: 3, type: 'success', message: '8 deliveries completed today', time: '1 hour ago' }
  ];

  const handleRefresh = async () => {
    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="pb-20 bg-slate-50 min-h-screen">
        {/* Tab Navigation */}
        <div className="sticky top-0 z-30 bg-white border-b border-slate-200">
          <div className="flex">
            {(['overview', 'quick', 'alerts'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-sm font-medium capitalize transition-colors relative ${
                  activeTab === tab ? 'text-indigo-600' : 'text-slate-600'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTabMobile"
                    className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${gradientColor}`}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div {...swipeHandlers}>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="p-4 space-y-4"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;
                  const TrendIcon = stat.trend === 'up' ? TrendingUp : TrendingDown;
                  
                  return (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="overflow-hidden">
                        <CardContent className="p-4">
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
                            <Icon className="size-5 text-white" />
                          </div>
                          <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
                          <div className="flex items-end justify-between">
                            <p className="text-2xl font-bold">{stat.value}</p>
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${
                                stat.trend === 'up' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              <TrendIcon className="size-3 mr-1" />
                              {stat.change}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>

              {/* Recent Activity */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {todayOrders.slice(0, 3).map((order, index) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="size-10 bg-indigo-100 rounded-full flex items-center justify-center">
                          <ShoppingCart className="size-5 text-indigo-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{order.customerName}</p>
                          <p className="text-xs text-muted-foreground">Order {order.orderNo}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-indigo-600">
                          PKR {(order.total / 1000).toFixed(0)}K
                        </p>
                        <Badge variant="outline" className="text-xs mt-1">
                          {order.status}
                        </Badge>
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Quick Actions Tab */}
          {activeTab === 'quick' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="p-4 space-y-4"
            >
              <div className="grid grid-cols-2 gap-3">
                {quickActions.map((action, index) => {
                  const Icon = action.icon;
                  return (
                    <motion.div
                      key={action.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        variant="outline"
                        className="w-full h-24 flex flex-col items-center justify-center gap-2"
                      >
                        <div className={`size-12 ${action.color} rounded-xl flex items-center justify-center`}>
                          <Icon className="size-6 text-white" />
                        </div>
                        <span className="text-sm font-medium">{action.label}</span>
                      </Button>
                    </motion.div>
                  );
                })}
              </div>

              {/* Shortcuts */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Shortcuts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="ghost" className="w-full justify-start">
                    <Sparkles className="size-4 mr-3" />
                    AI Order Suggestions
                    <ArrowRight className="size-4 ml-auto" />
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <Clock className="size-4 mr-3" />
                    Quick Reorder
                    <ArrowRight className="size-4 ml-auto" />
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <Package className="size-4 mr-3" />
                    Stock Alerts
                    <ArrowRight className="size-4 ml-auto" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Alerts Tab */}
          {activeTab === 'alerts' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="p-4 space-y-3"
            >
              {alerts.map((alert, index) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        {alert.type === 'warning' && (
                          <AlertCircle className="size-5 text-amber-600 mt-0.5" />
                        )}
                        {alert.type === 'info' && (
                          <Clock className="size-5 text-blue-600 mt-0.5" />
                        )}
                        {alert.type === 'success' && (
                          <CheckCircle className="size-5 text-emerald-600 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="text-sm font-medium mb-1">{alert.message}</p>
                          <p className="text-xs text-muted-foreground">{alert.time}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </PullToRefresh>
  );
}
