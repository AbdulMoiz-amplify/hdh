import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  TrendingUp, ShoppingCart, Package, Users, DollarSign, 
  AlertTriangle, CheckCircle, Clock, Truck, BarChart3,
  ArrowUpRight, ArrowDownRight, Activity, Zap, PieChart, Award
} from 'lucide-react';
import { motion } from 'motion/react';
import { useDataStore } from '../../lib/data-store';
import { AlertsPanel } from '../shared/AlertsPanel';
import { getStockAlerts, getCreditAlerts } from '../../lib/enhancements-utils';
import { AdvancedAnalytics } from '../analytics/AdvancedAnalytics';
import { RoleDashboards } from '../analytics/RoleDashboards';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
  name?: string;
}

interface DashboardProps {
  user: User;
  company: Company;
}

export function DashboardIntegrated({ user, company }: DashboardProps) {
  const {
    products,
    customers,
    orders,
    stock,
    posTransactions,
  } = useDataStore();

  // Filter data by company
  const companyProducts = products.filter(p => p.company === company && p.active);
  const companyCustomers = customers.filter(c => c.company === company && c.active);
  const companyOrders = orders.filter(o => o.company === company);
  const companyStock = stock.filter(s => s.company === company);
  
  // Get today's date
  const today = new Date().toLocaleDateString('en-GB');
  
  // Today's POS transactions
  const todayPOSTransactions = posTransactions.filter(t => 
    t.company === company && t.date === today
  );

  // Today's orders
  const todayOrders = companyOrders.filter(o => o.date === today);

  // Calculate stock stats
  const totalStock = companyStock.reduce((sum, s) => sum + s.quantity, 0);
  const totalReserved = companyStock.reduce((sum, s) => sum + s.reserved, 0);
  const totalAvailable = companyStock.reduce((sum, s) => sum + (s.quantity - s.reserved), 0);
  
  const stockItems = companyStock.map(stockItem => {
    const available = stockItem.quantity - stockItem.reserved;
    if (available === 0) return 'out';
    if (available <= stockItem.minLevel) return 'low';
    return 'ok';
  });
  
  const lowStockCount = stockItems.filter(s => s === 'low').length;
  const outOfStockCount = stockItems.filter(s => s === 'out').length;

  // Calculate order stats
  const pendingOrders = companyOrders.filter(o => o.status === 'pending').length;
  const processingOrders = companyOrders.filter(o => o.status === 'processing' || o.status === 'confirmed').length;
  const deliveredOrders = companyOrders.filter(o => o.status === 'delivered').length;

  // Calculate revenue
  const todayRevenue = todayPOSTransactions.reduce((sum, t) => sum + t.total, 0);
  const totalOrderValue = companyOrders.reduce((sum, o) => sum + o.total, 0);
  
  // Calculate customer stats
  const totalCreditLimit = companyCustomers.reduce((sum, c) => sum + (c.creditLimit || 0), 0);
  const totalOutstanding = companyCustomers.reduce((sum, c) => sum + (c.balance || 0), 0);
  const availableCredit = totalCreditLimit - totalOutstanding;

  // Today's items sold
  const todayItemsSold = todayPOSTransactions.reduce((sum, t) => 
    sum + t.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
  );

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Welcome back, {user.name || user.id}! Real-time business overview
          </p>
        </motion.div>
        <Badge variant="outline" className={`px-4 py-2 ${company === 'al_noor' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
          {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}
        </Badge>
      </div>

      {/* Today's Performance */}
      <div className="grid grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="hover:shadow-lg transition-all border-l-4 border-l-emerald-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <div className="size-12 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="size-6 text-emerald-600" />
                </div>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                  <TrendingUp className="size-3 mr-1" />
                  Today
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Today's Revenue</p>
              <p className="text-3xl font-bold text-emerald-600">PKR {todayRevenue.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-2">{todayPOSTransactions.length} transactions</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="hover:shadow-lg transition-all border-l-4 border-l-indigo-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <div className="size-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
                  <ShoppingCart className="size-6 text-indigo-600" />
                </div>
                <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
                  <Activity className="size-3 mr-1" />
                  Live
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
              <p className="text-3xl font-bold">{companyOrders.length}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {pendingOrders} pending • {processingOrders} processing
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="hover:shadow-lg transition-all border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <div className="size-12 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl flex items-center justify-center">
                  <Package className="size-6 text-blue-600" />
                </div>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  <Zap className="size-3 mr-1" />
                  Real-time
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Available Stock</p>
              <p className="text-3xl font-bold text-blue-600">{totalAvailable.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {totalStock.toLocaleString()} total • {totalReserved.toLocaleString()} reserved
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="hover:shadow-lg transition-all border-l-4 border-l-purple-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <div className="size-12 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl flex items-center justify-center">
                  <Users className="size-6 text-purple-600" />
                </div>
                <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                  Active
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Active Customers</p>
              <p className="text-3xl font-bold text-purple-600">{companyCustomers.length}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {companyProducts.length} products available
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertTriangle className="size-4 text-amber-600" />
                Stock Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Low Stock Items</span>
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                  {lowStockCount}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Out of Stock</span>
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                  {outOfStockCount}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">In Stock</span>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                  {companyStock.length - lowStockCount - outOfStockCount}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Truck className="size-4 text-blue-600" />
                Order Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Pending Approval</span>
                <Badge variant="outline" className="bg-amber-50 text-amber-700">
                  {pendingOrders}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Processing</span>
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                  {processingOrders}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Delivered</span>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700">
                  {deliveredOrders}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <DollarSign className="size-4 text-emerald-600" />
                Credit Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Credit Limit</span>
                <span className="font-bold text-sm">PKR {(totalCreditLimit / 1000).toFixed(0)}K</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Outstanding</span>
                <span className="font-bold text-sm text-amber-600">PKR {(totalOutstanding / 1000).toFixed(0)}K</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Available</span>
                <span className="font-bold text-sm text-emerald-600">PKR {(availableCredit / 1000).toFixed(0)}K</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          <Card>
            <CardHeader>
              <CardTitle>Recent POS Transactions</CardTitle>
              <CardDescription>Today's point of sale activity</CardDescription>
            </CardHeader>
            <CardContent>
              {todayPOSTransactions.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No transactions today</p>
              ) : (
                <div className="space-y-3">
                  {todayPOSTransactions.slice(0, 5).map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{transaction.customerName}</p>
                        <p className="text-xs text-muted-foreground">
                          {transaction.time} • {transaction.items.length} items • {transaction.payment}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-emerald-600">PKR {transaction.total.toLocaleString()}</p>
                        <Badge variant="outline" className="text-xs mt-1">{transaction.transactionNo}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Latest customer orders</CardDescription>
            </CardHeader>
            <CardContent>
              {companyOrders.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No orders yet</p>
              ) : (
                <div className="space-y-3">
                  {companyOrders.slice(0, 5).map((order) => {
                    const statusColors: Record<string, string> = {
                      pending: 'bg-amber-50 text-amber-700 border-amber-200',
                      confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
                      processing: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                      shipped: 'bg-purple-50 text-purple-700 border-purple-200',
                      delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                      cancelled: 'bg-red-50 text-red-700 border-red-200',
                    };
                    
                    return (
                      <div key={order.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{order.customerName}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.date} • {order.items.length} items
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">PKR {order.total.toLocaleString()}</p>
                          <Badge variant="outline" className={`text-xs mt-1 ${statusColors[order.status]}`}>
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Stats Banner */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0 }}>
        <Card className={`bg-gradient-to-r ${gradientColor} text-white`}>
          <CardContent className="py-6">
            <div className="grid grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-sm opacity-90 mb-2">Today's Sales</p>
                <p className="text-3xl font-bold">{todayPOSTransactions.length}</p>
              </div>
              <div className="text-center">
                <p className="text-sm opacity-90 mb-2">Items Sold Today</p>
                <p className="text-3xl font-bold">{todayItemsSold}</p>
              </div>
              <div className="text-center">
                <p className="text-sm opacity-90 mb-2">New Orders Today</p>
                <p className="text-3xl font-bold">{todayOrders.length}</p>
              </div>
              <div className="text-center">
                <p className="text-sm opacity-90 mb-2">Order Value Today</p>
                <p className="text-3xl font-bold">PKR {todayOrders.reduce((sum, o) => sum + o.total, 0).toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Alerts Panel */}
      <div className="mt-8">
        <AlertsPanel
          stockAlerts={getStockAlerts(companyProducts, companyStock)}
          creditAlerts={getCreditAlerts(companyCustomers)}
        />
      </div>

      {/* ✅ PHASE 2: Advanced Analytics Tabs */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }} className="mt-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">
              <Activity className="size-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <BarChart3 className="size-4 mr-2" />
              Advanced Analytics
            </TabsTrigger>
            <TabsTrigger value="role">
              <Award className="size-4 mr-2" />
              Role Dashboard
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <CardTitle>Business Overview</CardTitle>
                <CardDescription>Quick summary of key metrics and performance</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Use the tabs above to access Advanced Analytics with interactive charts or your Role-Specific Dashboard.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <AdvancedAnalytics user={user} company={company} />
          </TabsContent>

          <TabsContent value="role">
            <RoleDashboards user={user} company={company} />
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}