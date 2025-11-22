import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { 
  TrendingUp, DollarSign, ShoppingCart, Package, Users, Target, 
  Clock, CheckCircle, AlertCircle, Truck, FileText, CreditCard,
  BarChart3, PieChart, Activity, Zap, Award
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useState, useMemo } from 'react';
import { useDataStore } from '../../lib/data-store';
import { motion } from 'motion/react';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
  name?: string;
}

interface RoleDashboardsProps {
  user: User;
  company: Company;
}

export function RoleDashboards({ user, company }: RoleDashboardsProps) {
  const { orders, posTransactions, customers, products, stock } = useDataStore();

  const companyOrders = orders.filter(o => o.company === company);
  const companyPOS = posTransactions.filter(t => t.company === company);
  const companyCustomers = customers.filter(c => c.company === company);
  const companyProducts = products.filter(p => p.company === company);
  const companyStock = stock.filter(s => s.company === company);

  // Get today's date
  const today = new Date().toLocaleDateString('en-GB');

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  // Admin Dashboard
  const AdminDashboard = () => {
    const totalRevenue = companyOrders.reduce((sum, o) => sum + o.total, 0) + 
                        companyPOS.reduce((sum, t) => sum + t.total, 0);
    
    const todayRevenue = companyPOS.filter(t => t.date === today).reduce((sum, t) => sum + t.total, 0);
    
    const pendingOrders = companyOrders.filter(o => o.status === 'pending').length;
    const activeCustomers = companyCustomers.filter(c => c.active).length;
    const lowStockItems = companyStock.filter(s => (s.quantity - s.reserved) <= s.minLevel).length;

    const revenueByDay = useMemo(() => {
      const dailyData: Record<string, number> = {};
      
      companyPOS.forEach(t => {
        if (!dailyData[t.date]) dailyData[t.date] = 0;
        dailyData[t.date] += t.total;
      });

      return Object.entries(dailyData)
        .sort(([dateA], [dateB]) => {
          const [dayA, monthA, yearA] = dateA.split('/');
          const [dayB, monthB, yearB] = dateB.split('/');
          const a = new Date(parseInt(yearA), parseInt(monthA) - 1, parseInt(dayA));
          const b = new Date(parseInt(yearB), parseInt(monthB) - 1, parseInt(dayB));
          return a.getTime() - b.getTime();
        })
        .slice(-7)
        .map(([date, revenue]) => ({ date, revenue }));
    }, [companyPOS]);

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-emerald-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <DollarSign className="size-8 text-emerald-600" />
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700">Today</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Today's Revenue</p>
              <p className="text-2xl font-bold text-emerald-600">PKR {todayRevenue.toLocaleString()}</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <Clock className="size-8 text-amber-600" />
                <Badge variant="outline" className="bg-amber-50 text-amber-700">{pendingOrders}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Pending Orders</p>
              <p className="text-2xl font-bold text-amber-600">{pendingOrders} Orders</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <Users className="size-8 text-blue-600" />
                <Badge variant="outline" className="bg-blue-50 text-blue-700">Active</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Active Customers</p>
              <p className="text-2xl font-bold text-blue-600">{activeCustomers}</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <AlertCircle className="size-8 text-red-600" />
                <Badge variant="outline" className="bg-red-50 text-red-700">Alert</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Low Stock Items</p>
              <p className="text-2xl font-bold text-red-600">{lowStockItems} Items</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>7-Day Revenue Trend</CardTitle>
              <CardDescription>Daily sales performance</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={revenueByDay}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                    formatter={(value: number) => `PKR ${value.toLocaleString()}`}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Critical Actions Required</CardTitle>
              <CardDescription>Items needing immediate attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-50">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="size-5 text-red-600" />
                    <div>
                      <p className="font-medium text-sm">Low Stock Alert</p>
                      <p className="text-xs text-muted-foreground">{lowStockItems} products below minimum</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">Review</Button>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50">
                  <div className="flex items-center gap-3">
                    <Clock className="size-5 text-amber-600" />
                    <div>
                      <p className="font-medium text-sm">Pending Approvals</p>
                      <p className="text-xs text-muted-foreground">{pendingOrders} orders awaiting review</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">Process</Button>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50">
                  <div className="flex items-center gap-3">
                    <CreditCard className="size-5 text-blue-600" />
                    <div>
                      <p className="font-medium text-sm">Credit Review</p>
                      <p className="text-xs text-muted-foreground">
                        {companyCustomers.filter(c => c.balance && c.creditLimit && c.balance / c.creditLimit >= 0.8).length} customers near limit
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">Check</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className={`bg-gradient-to-r ${gradientColor} text-white`}>
          <CardContent className="py-6">
            <div className="grid grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-sm opacity-90 mb-2">Total Revenue</p>
                <p className="text-3xl font-bold">PKR {(totalRevenue / 1000).toFixed(0)}K</p>
              </div>
              <div className="text-center">
                <p className="text-sm opacity-90 mb-2">Total Orders</p>
                <p className="text-3xl font-bold">{companyOrders.length + companyPOS.length}</p>
              </div>
              <div className="text-center">
                <p className="text-sm opacity-90 mb-2">Products</p>
                <p className="text-3xl font-bold">{companyProducts.length}</p>
              </div>
              <div className="text-center">
                <p className="text-sm opacity-90 mb-2">Customers</p>
                <p className="text-3xl font-bold">{activeCustomers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Executive Dashboard
  const ExecutiveDashboard = () => {
    const monthlyTarget = 5000000; // PKR 50 lacs
    const totalRevenue = companyOrders.reduce((sum, o) => sum + o.total, 0) + 
                        companyPOS.reduce((sum, t) => sum + t.total, 0);
    const targetProgress = (totalRevenue / monthlyTarget) * 100;

    const ordersByStatus = {
      pending: companyOrders.filter(o => o.status === 'pending').length,
      confirmed: companyOrders.filter(o => o.status === 'confirmed').length,
      processing: companyOrders.filter(o => o.status === 'processing').length,
      shipped: companyOrders.filter(o => o.status === 'shipped').length,
      delivered: companyOrders.filter(o => o.status === 'delivered').length,
    };

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-6">
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Monthly Revenue Target</CardTitle>
              <CardDescription>PKR {(monthlyTarget / 100000).toFixed(0)} Lacs target</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Progress</span>
                    <span className="text-sm font-bold text-indigo-600">{targetProgress.toFixed(1)}%</span>
                  </div>
                  <Progress value={targetProgress} className="h-4" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-emerald-50">
                    <p className="text-sm text-muted-foreground">Achieved</p>
                    <p className="text-2xl font-bold text-emerald-600">PKR {(totalRevenue / 100000).toFixed(2)}L</p>
                  </div>
                  <div className="p-4 rounded-lg bg-blue-50">
                    <p className="text-sm text-muted-foreground">Remaining</p>
                    <p className="text-2xl font-bold text-blue-600">PKR {((monthlyTarget - totalRevenue) / 100000).toFixed(2)}L</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Order Pipeline</CardTitle>
              <CardDescription>Current status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Pending</span>
                  <Badge variant="outline" className="bg-amber-50 text-amber-700">{ordersByStatus.pending}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Confirmed</span>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700">{ordersByStatus.confirmed}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Processing</span>
                  <Badge variant="outline" className="bg-indigo-50 text-indigo-700">{ordersByStatus.processing}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Shipped</span>
                  <Badge variant="outline" className="bg-purple-50 text-purple-700">{ordersByStatus.shipped}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Delivered</span>
                  <Badge variant="outline" className="bg-emerald-50 text-emerald-700">{ordersByStatus.delivered}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {companyOrders.filter(o => o.status === 'pending').slice(0, 3).map(order => (
            <Card key={order.id} className="hover:shadow-lg transition-all cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="outline" className="bg-amber-50 text-amber-700">Pending Approval</Badge>
                  <Clock className="size-5 text-amber-600" />
                </div>
                <h3 className="font-medium mb-2">{order.customerName}</h3>
                <p className="text-sm text-muted-foreground mb-3">{order.items.length} items • {order.date}</p>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-indigo-600">PKR {order.total.toLocaleString()}</span>
                  <Button size="sm">Review</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  // Finance Dashboard
  const FinanceDashboard = () => {
    const totalReceivables = companyCustomers.reduce((sum, c) => sum + (c.balance || 0), 0);
    const totalCreditLimit = companyCustomers.reduce((sum, c) => sum + (c.creditLimit || 0), 0);
    const availableCredit = totalCreditLimit - totalReceivables;

    const cashTransactions = companyPOS.filter(t => t.payment === 'cash').reduce((sum, t) => sum + t.total, 0);
    const cardTransactions = companyPOS.filter(t => t.payment === 'card').reduce((sum, t) => sum + t.total, 0);
    const creditTransactions = companyPOS.filter(t => t.payment === 'credit').reduce((sum, t) => sum + t.total, 0) +
                               companyOrders.reduce((sum, o) => sum + o.total, 0);

    const customersNearLimit = companyCustomers.filter(c => {
      if (!c.creditLimit || !c.balance) return false;
      return (c.balance / c.creditLimit) >= 0.8;
    });

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-red-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <FileText className="size-8 text-red-600" />
                <Badge variant="outline" className="bg-red-50 text-red-700">Due</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Total Receivables</p>
              <p className="text-2xl font-bold text-red-600">PKR {(totalReceivables / 1000).toFixed(0)}K</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <CreditCard className="size-8 text-emerald-600" />
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700">Available</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Available Credit</p>
              <p className="text-2xl font-bold text-emerald-600">PKR {(availableCredit / 1000).toFixed(0)}K</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <DollarSign className="size-8 text-blue-600" />
                <Badge variant="outline" className="bg-blue-50 text-blue-700">Cash</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Cash Collection</p>
              <p className="text-2xl font-bold text-blue-600">PKR {(cashTransactions / 1000).toFixed(0)}K</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <AlertCircle className="size-8 text-amber-600" />
                <Badge variant="outline" className="bg-amber-50 text-amber-700">{customersNearLimit.length}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Near Credit Limit</p>
              <p className="text-2xl font-bold text-amber-600">{customersNearLimit.length} Customers</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment Method Breakdown</CardTitle>
              <CardDescription>Revenue by payment type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Cash</span>
                    <span className="text-sm font-bold">PKR {(cashTransactions / 1000).toFixed(0)}K</span>
                  </div>
                  <Progress value={(cashTransactions / (cashTransactions + cardTransactions + creditTransactions)) * 100} className="h-3" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Card</span>
                    <span className="text-sm font-bold">PKR {(cardTransactions / 1000).toFixed(0)}K</span>
                  </div>
                  <Progress value={(cardTransactions / (cashTransactions + cardTransactions + creditTransactions)) * 100} className="h-3" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Credit</span>
                    <span className="text-sm font-bold">PKR {(creditTransactions / 1000).toFixed(0)}K</span>
                  </div>
                  <Progress value={(creditTransactions / (cashTransactions + cardTransactions + creditTransactions)) * 100} className="h-3" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Customers Near Credit Limit</CardTitle>
              <CardDescription>Require immediate attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[250px] overflow-y-auto">
                {customersNearLimit.slice(0, 5).map(customer => (
                  <div key={customer.id} className="flex items-center justify-between p-3 rounded-lg bg-amber-50">
                    <div>
                      <p className="font-medium text-sm">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {((customer.balance || 0) / (customer.creditLimit || 1) * 100).toFixed(0)}% utilized
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-amber-700">
                        PKR {((customer.creditLimit || 0) - (customer.balance || 0)).toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground">available</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Render appropriate dashboard based on role
  const renderDashboard = () => {
    switch (user.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'executive':
        return <ExecutiveDashboard />;
      case 'finance':
        return <FinanceDashboard />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl tracking-tight">
            {user.role === 'admin' ? 'Admin' : user.role === 'executive' ? 'Executive' : 'Finance'} Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Role-specific insights and actions
          </p>
        </motion.div>
        <Badge variant="outline" className={`px-4 py-2 ${company === 'al_noor' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
          {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}
        </Badge>
      </div>

      {/* Role-specific Dashboard */}
      {renderDashboard()}
    </div>
  );
}
