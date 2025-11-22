import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  TrendingUp, TrendingDown, DollarSign, ShoppingCart, Package, Users, 
  Calendar, BarChart3, PieChart, Activity, Target, Zap, Award, ArrowUp, ArrowDown
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart as RechartsPie, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useState, useMemo } from 'react';
import { useDataStore } from '../../lib/data-store';
import { motion } from 'motion/react';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
  name?: string;
}

interface AdvancedAnalyticsProps {
  user: User;
  company: Company;
}

type TimeRange = '7days' | '30days' | '90days' | '1year' | 'all';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

export function AdvancedAnalytics({ user, company }: AdvancedAnalyticsProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('30days');
  const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'orders' | 'profit'>('revenue');

  const { orders, products, customers, posTransactions, stock } = useDataStore();

  // Filter by company
  const companyOrders = orders.filter(o => o.company === company);
  const companyPOS = posTransactions.filter(t => t.company === company);
  const companyProducts = products.filter(p => p.company === company);
  const companyCustomers = customers.filter(c => c.company === company);

  // Calculate date range
  const getDateRange = () => {
    const now = new Date();
    const ranges = {
      '7days': 7,
      '30days': 30,
      '90days': 90,
      '1year': 365,
      'all': 9999,
    };
    const days = ranges[timeRange];
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    return startDate;
  };

  const startDate = getDateRange();

  // Filter data by date range
  const filteredOrders = companyOrders.filter(o => {
    const [day, month, year] = o.date.split('/');
    const orderDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return orderDate >= startDate;
  });

  const filteredPOS = companyPOS.filter(t => {
    const [day, month, year] = t.date.split('/');
    const posDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return posDate >= startDate;
  });

  // Calculate metrics
  const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.total, 0) + 
                       filteredPOS.reduce((sum, t) => sum + t.total, 0);
  
  const totalOrders = filteredOrders.length + filteredPOS.length;
  
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Calculate profit (estimated at 20% margin for demo)
  const estimatedProfit = totalRevenue * 0.20;
  const profitMargin = 20;

  // Sales by business type
  const salesByType = useMemo(() => {
    const distribution = filteredOrders
      .filter(o => o.priceGroup === 'distributor')
      .reduce((sum, o) => sum + o.total, 0);
    
    const wholesale = filteredOrders
      .filter(o => o.priceGroup === 'wholesaler')
      .reduce((sum, o) => sum + o.total, 0);
    
    const retail = filteredOrders
      .filter(o => o.priceGroup === 'retailer')
      .reduce((sum, o) => sum + o.total, 0) + 
      filteredPOS.reduce((sum, t) => sum + t.total, 0);

    return [
      { name: 'Distribution', value: distribution, percent: (distribution / totalRevenue * 100).toFixed(1) },
      { name: 'Wholesale', value: wholesale, percent: (wholesale / totalRevenue * 100).toFixed(1) },
      { name: 'Retail', value: retail, percent: (retail / totalRevenue * 100).toFixed(1) },
    ];
  }, [filteredOrders, filteredPOS, totalRevenue]);

  // Daily sales trend
  const dailySalesTrend = useMemo(() => {
    const dailyData: Record<string, { date: string; revenue: number; orders: number; profit: number }> = {};

    filteredOrders.forEach(o => {
      if (!dailyData[o.date]) {
        dailyData[o.date] = { date: o.date, revenue: 0, orders: 0, profit: 0 };
      }
      dailyData[o.date].revenue += o.total;
      dailyData[o.date].orders += 1;
      dailyData[o.date].profit += o.total * 0.20;
    });

    filteredPOS.forEach(t => {
      if (!dailyData[t.date]) {
        dailyData[t.date] = { date: t.date, revenue: 0, orders: 0, profit: 0 };
      }
      dailyData[t.date].revenue += t.total;
      dailyData[t.date].orders += 1;
      dailyData[t.date].profit += t.total * 0.20;
    });

    return Object.values(dailyData).sort((a, b) => {
      const [dayA, monthA, yearA] = a.date.split('/');
      const [dayB, monthB, yearB] = b.date.split('/');
      const dateA = new Date(parseInt(yearA), parseInt(monthA) - 1, parseInt(dayA));
      const dateB = new Date(parseInt(yearB), parseInt(monthB) - 1, parseInt(dayB));
      return dateA.getTime() - dateB.getTime();
    }).slice(-30); // Last 30 data points
  }, [filteredOrders, filteredPOS]);

  // Top products by revenue
  const topProducts = useMemo(() => {
    const productRevenue: Record<string, { name: string; revenue: number; quantity: number }> = {};

    filteredOrders.forEach(o => {
      o.items.forEach(item => {
        if (!productRevenue[item.productId]) {
          productRevenue[item.productId] = { name: item.productName, revenue: 0, quantity: 0 };
        }
        productRevenue[item.productId].revenue += item.total;
        productRevenue[item.productId].quantity += item.quantity;
      });
    });

    filteredPOS.forEach(t => {
      t.items.forEach(item => {
        if (!productRevenue[item.productId]) {
          productRevenue[item.productId] = { name: item.productName, revenue: 0, quantity: 0 };
        }
        productRevenue[item.productId].revenue += item.total;
        productRevenue[item.productId].quantity += item.quantity;
      });
    });

    return Object.values(productRevenue)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
  }, [filteredOrders, filteredPOS]);

  // Top customers
  const topCustomers = useMemo(() => {
    const customerSpending: Record<string, { name: string; total: number; orders: number }> = {};

    filteredOrders.forEach(o => {
      if (!customerSpending[o.customerId]) {
        customerSpending[o.customerId] = { name: o.customerName, total: 0, orders: 0 };
      }
      customerSpending[o.customerId].total += o.total;
      customerSpending[o.customerId].orders += 1;
    });

    filteredPOS.forEach(t => {
      if (!customerSpending[t.customerId]) {
        customerSpending[t.customerId] = { name: t.customerName, total: 0, orders: 0 };
      }
      customerSpending[t.customerId].total += t.total;
      customerSpending[t.customerId].orders += 1;
    });

    return Object.values(customerSpending)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }, [filteredOrders, filteredPOS]);

  // Payment method distribution
  const paymentDistribution = useMemo(() => {
    const cash = filteredPOS.filter(t => t.payment === 'cash').reduce((sum, t) => sum + t.total, 0);
    const card = filteredPOS.filter(t => t.payment === 'card').reduce((sum, t) => sum + t.total, 0);
    const credit = filteredPOS.filter(t => t.payment === 'credit').reduce((sum, t) => sum + t.total, 0) +
                   filteredOrders.reduce((sum, o) => sum + o.total, 0); // Orders are typically credit

    return [
      { name: 'Cash', value: cash },
      { name: 'Card', value: card },
      { name: 'Credit', value: credit },
    ];
  }, [filteredOrders, filteredPOS]);

  // Growth metrics (compare with previous period)
  const calculateGrowth = () => {
    const periodDays = {
      '7days': 7,
      '30days': 30,
      '90days': 90,
      '1year': 365,
      'all': 9999,
    }[timeRange];

    const now = new Date();
    const previousStart = new Date(now.getTime() - periodDays * 2 * 24 * 60 * 60 * 1000);
    const previousEnd = new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000);

    const previousOrders = companyOrders.filter(o => {
      const [day, month, year] = o.date.split('/');
      const orderDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      return orderDate >= previousStart && orderDate < previousEnd;
    });

    const previousPOS = companyPOS.filter(t => {
      const [day, month, year] = t.date.split('/');
      const posDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      return posDate >= previousStart && posDate < previousEnd;
    });

    const previousRevenue = previousOrders.reduce((sum, o) => sum + o.total, 0) + 
                            previousPOS.reduce((sum, t) => sum + t.total, 0);

    const revenueGrowth = previousRevenue > 0 
      ? ((totalRevenue - previousRevenue) / previousRevenue * 100) 
      : 0;

    const previousOrderCount = previousOrders.length + previousPOS.length;
    const orderGrowth = previousOrderCount > 0
      ? ((totalOrders - previousOrderCount) / previousOrderCount * 100)
      : 0;

    return { revenueGrowth, orderGrowth };
  };

  const { revenueGrowth, orderGrowth } = calculateGrowth();

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl tracking-tight">Advanced Analytics</h1>
          <p className="text-muted-foreground mt-2">
            Deep insights into your business performance
          </p>
        </motion.div>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={(value: TimeRange) => setTimeRange(value)}>
            <SelectTrigger className="w-48">
              <Calendar className="size-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="90days">Last 90 Days</SelectItem>
              <SelectItem value="1year">Last Year</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
          <Badge variant="outline" className={`px-4 py-2 ${company === 'al_noor' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
            {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}
          </Badge>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <div className="size-12 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="size-6 text-emerald-600" />
                </div>
                <Badge variant={revenueGrowth >= 0 ? 'default' : 'destructive'} className="bg-emerald-100 text-emerald-700 border-emerald-200">
                  {revenueGrowth >= 0 ? <ArrowUp className="size-3 mr-1" /> : <ArrowDown className="size-3 mr-1" />}
                  {Math.abs(revenueGrowth).toFixed(1)}%
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-emerald-600">PKR {(totalRevenue / 1000).toFixed(0)}K</p>
              <p className="text-xs text-muted-foreground mt-2">vs previous period</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <div className="size-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
                  <ShoppingCart className="size-6 text-indigo-600" />
                </div>
                <Badge variant={orderGrowth >= 0 ? 'default' : 'destructive'} className="bg-indigo-100 text-indigo-700 border-indigo-200">
                  {orderGrowth >= 0 ? <ArrowUp className="size-3 mr-1" /> : <ArrowDown className="size-3 mr-1" />}
                  {Math.abs(orderGrowth).toFixed(1)}%
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
              <p className="text-3xl font-bold text-indigo-600">{totalOrders}</p>
              <p className="text-xs text-muted-foreground mt-2">vs previous period</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <div className="size-12 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl flex items-center justify-center">
                  <Target className="size-6 text-purple-600" />
                </div>
                <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-200">
                  {profitMargin}%
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Estimated Profit</p>
              <p className="text-3xl font-bold text-purple-600">PKR {(estimatedProfit / 1000).toFixed(0)}K</p>
              <p className="text-xs text-muted-foreground mt-2">{profitMargin}% margin</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <div className="size-12 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl flex items-center justify-center">
                  <Activity className="size-6 text-blue-600" />
                </div>
                <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">
                  AVG
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Avg Order Value</p>
              <p className="text-3xl font-bold text-blue-600">PKR {avgOrderValue.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-2">per transaction</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      <Tabs defaultValue="trends" className="space-y-6">
        <TabsList>
          <TabsTrigger value="trends">
            <TrendingUp className="size-4 mr-2" />
            Trends
          </TabsTrigger>
          <TabsTrigger value="breakdown">
            <PieChart className="size-4 mr-2" />
            Breakdown
          </TabsTrigger>
          <TabsTrigger value="performance">
            <Award className="size-4 mr-2" />
            Performance
          </TabsTrigger>
        </TabsList>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Sales Trends</CardTitle>
                  <CardDescription>Daily performance over time</CardDescription>
                </div>
                <Select value={selectedMetric} onValueChange={(value: any) => setSelectedMetric(value)}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="revenue">Revenue</SelectItem>
                    <SelectItem value="orders">Orders</SelectItem>
                    <SelectItem value="profit">Profit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={dailySalesTrend}>
                  <defs>
                    <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                    formatter={(value: number) => selectedMetric === 'orders' ? value : `PKR ${value.toLocaleString()}`}
                  />
                  <Area 
                    type="monotone" 
                    dataKey={selectedMetric} 
                    stroke="#6366f1" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorMetric)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue vs Profit</CardTitle>
                <CardDescription>Comparative analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dailySalesTrend.slice(-15)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                    <YAxis stroke="#6b7280" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                      formatter={(value: number) => `PKR ${value.toLocaleString()}`}
                    />
                    <Legend />
                    <Bar dataKey="revenue" fill="#6366f1" name="Revenue" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="profit" fill="#10b981" name="Profit" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Order Volume</CardTitle>
                <CardDescription>Daily order trends</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dailySalesTrend.slice(-15)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                    <YAxis stroke="#6b7280" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="orders" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} name="Orders" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Breakdown Tab */}
        <TabsContent value="breakdown" className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Sales by Business Type</CardTitle>
                <CardDescription>Distribution across customer segments</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPie>
                    <Pie
                      data={salesByType}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${entry.percent}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {salesByType.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `PKR ${value.toLocaleString()}`} />
                  </RechartsPie>
                </ResponsiveContainer>
                <div className="grid grid-cols-3 gap-4 mt-4">
                  {salesByType.map((item, index) => (
                    <div key={item.name} className="text-center">
                      <div className="size-3 rounded-full mx-auto mb-2" style={{ backgroundColor: COLORS[index] }} />
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">PKR {(item.value / 1000).toFixed(0)}K</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Method Split</CardTitle>
                <CardDescription>Revenue by payment type</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPie>
                    <Pie
                      data={paymentDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => entry.name}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {paymentDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index + 3]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `PKR ${value.toLocaleString()}`} />
                  </RechartsPie>
                </ResponsiveContainer>
                <div className="grid grid-cols-3 gap-4 mt-4">
                  {paymentDistribution.map((item, index) => (
                    <div key={item.name} className="text-center">
                      <div className="size-3 rounded-full mx-auto mb-2" style={{ backgroundColor: COLORS[index + 3] }} />
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">PKR {(item.value / 1000).toFixed(0)}K</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top 10 Products</CardTitle>
                <CardDescription>By revenue generated</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={topProducts} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" stroke="#6b7280" fontSize={12} />
                    <YAxis dataKey="name" type="category" stroke="#6b7280" fontSize={10} width={120} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                      formatter={(value: number) => `PKR ${value.toLocaleString()}`}
                    />
                    <Bar dataKey="revenue" fill="#6366f1" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top 10 Customers</CardTitle>
                <CardDescription>By total spending</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {topCustomers.map((customer, index) => (
                    <div key={customer.name} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                      <div className={`size-8 rounded-full flex items-center justify-center font-bold text-white ${
                        index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-orange-600' : 'bg-slate-400'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{customer.name}</p>
                        <p className="text-xs text-muted-foreground">{customer.orders} orders</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-indigo-600">PKR {customer.total.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">Avg: PKR {(customer.total / customer.orders).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-6">
        <Card className={`bg-gradient-to-br ${gradientColor} text-white`}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <Zap className="size-10" />
              <Badge variant="secondary" className="bg-white/20 text-white">
                <TrendingUp className="size-3 mr-1" />
                Live
              </Badge>
            </div>
            <p className="text-sm opacity-90 mb-2">Best Performing Day</p>
            <p className="text-2xl font-bold">
              {dailySalesTrend.length > 0 
                ? dailySalesTrend.reduce((max, day) => day.revenue > max.revenue ? day : max).date
                : 'N/A'
              }
            </p>
            <p className="text-xs opacity-75 mt-2">
              PKR {dailySalesTrend.length > 0 
                ? dailySalesTrend.reduce((max, day) => day.revenue > max.revenue ? day : max).revenue.toLocaleString()
                : '0'
              }
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-600 to-teal-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <Award className="size-10" />
              <Badge variant="secondary" className="bg-white/20 text-white">
                #1
              </Badge>
            </div>
            <p className="text-sm opacity-90 mb-2">Top Product</p>
            <p className="text-2xl font-bold line-clamp-1">
              {topProducts[0]?.name || 'N/A'}
            </p>
            <p className="text-xs opacity-75 mt-2">
              {topProducts[0]?.quantity || 0} units sold
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-600 to-pink-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <Users className="size-10" />
              <Badge variant="secondary" className="bg-white/20 text-white">
                VIP
              </Badge>
            </div>
            <p className="text-sm opacity-90 mb-2">Top Customer</p>
            <p className="text-2xl font-bold line-clamp-1">
              {topCustomers[0]?.name || 'N/A'}
            </p>
            <p className="text-xs opacity-75 mt-2">
              PKR {topCustomers[0]?.total.toLocaleString() || '0'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
