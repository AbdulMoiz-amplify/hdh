import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  AlertTriangle,
  Users,
  Package,
  ShoppingCart,
  ArrowRight,
  Calendar,
  Building2,
  Activity,
  Zap,
  RefreshCw,
  Download,
  Filter,
  ChevronDown
} from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { motion } from 'motion/react';

type UserRole = 'admin' | 'executive' | 'order_booker' | 'delivery_boy' | 'shopkeeper' | 'finance';
type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  name: string;
  role: UserRole;
}

interface DashboardProps {
  user: User;
  company: Company;
}

const SALES_TREND_DATA = [
  { date: '12/11', alNoor: 245000, falak: 128000 },
  { date: '13/11', alNoor: 268000, falak: 135000 },
  { date: '14/11', alNoor: 252000, falak: 142000 },
  { date: '15/11', alNoor: 289000, falak: 138000 },
  { date: '16/11', alNoor: 276000, falak: 145000 },
  { date: '17/11', alNoor: 312000, falak: 156000 },
];

const COMPANY_COMPARISON = [
  { metric: 'Sales', alNoor: 312000, falak: 156000 },
  { metric: 'Orders', alNoor: 127, falak: 89 },
  { metric: 'Invoices', alNoor: 118, falak: 84 },
];

const CATEGORY_PERFORMANCE = [
  { name: 'Beverages', value: 35, color: '#4f46e5' },
  { name: 'Oils & Ghee', value: 28, color: '#10b981' },
  { name: 'Spices', value: 18, color: '#f59e0b' },
  { name: 'Snacks', value: 12, color: '#8b5cf6' },
  { name: 'Others', value: 7, color: '#64748b' },
];

const RECENT_ACTIVITIES = [
  { type: 'order', desc: 'Order #SO-2547 created by Bilal Khan', time: '5 min ago', status: 'pending', icon: ShoppingCart },
  { type: 'invoice', desc: 'Invoice #INV-8932 generated - PKR 45,230', time: '12 min ago', status: 'success', icon: FileText },
  { type: 'payment', desc: 'Payment received PKR 28,500 from Zahid Traders', time: '25 min ago', status: 'success', icon: DollarSign },
  { type: 'override', desc: 'Negative stock override - Admin approved', time: '1 hour ago', status: 'warning', icon: AlertTriangle },
  { type: 'adjustment', desc: 'Stock adjustment - Warehouse A (-50 units)', time: '2 hours ago', status: 'warning', icon: Package },
];

export function Dashboard({ user, company }: DashboardProps) {
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('today');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('en-GB', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      timeZone: 'Asia/Karachi' 
    });
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const kpiData = [
    {
      title: "Today's Sales",
      value: "PKR 312,450",
      change: "+12.5%",
      trend: "up",
      subtitle: `${company === 'al_noor' ? 'Al Noor' : 'Falak'}: PKR ${company === 'al_noor' ? '312,000' : '156,000'}`,
      icon: DollarSign,
      gradient: "from-indigo-500 to-indigo-600",
      lightBg: "bg-indigo-50",
      textColor: "text-indigo-700"
    },
    {
      title: "Invoices",
      value: "127",
      change: "118 Paid",
      trend: "neutral",
      subtitle: "9 Pending",
      icon: FileText,
      gradient: "from-emerald-500 to-emerald-600",
      lightBg: "bg-emerald-50",
      textColor: "text-emerald-700"
    },
    {
      title: "Outstanding",
      value: "PKR 2.4M",
      change: "24 customers",
      trend: "down",
      subtitle: "Over limit",
      icon: AlertTriangle,
      gradient: "from-amber-500 to-amber-600",
      lightBg: "bg-amber-50",
      textColor: "text-amber-700"
    },
    {
      title: "Exceptions",
      value: "8",
      change: "3 Negative margin",
      trend: "warning",
      subtitle: "5 Adjustments",
      icon: Zap,
      gradient: "from-red-500 to-red-600",
      lightBg: "bg-red-50",
      textColor: "text-red-700"
    }
  ];

  return (
    <div className="p-8 space-y-8">
      {/* Header with Actions */}
      <div className="flex items-center justify-between">
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl tracking-tight"
          >
            Dashboard
          </motion.h1>
          <p className="text-muted-foreground mt-2">Welcome back, {user.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-card border border-border rounded-xl shadow-sm">
            <Calendar className="size-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">{getCurrentDate()}</span>
          </div>
          <Button 
            variant="outline" 
            size="icon"
            className="h-10 w-10"
            onClick={handleRefresh}
          >
            <RefreshCw className={`size-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
          <Button variant="outline" className="h-10">
            <Download className="size-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Time Range Selector */}
      <div className="flex items-center gap-2">
        {(['today', 'week', 'month'] as const).map((range) => (
          <Button
            key={range}
            variant={timeRange === range ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeRange(range)}
            className={timeRange === range ? 'bg-primary shadow-lg shadow-primary/25' : ''}
          >
            {range === 'today' ? 'Today' : range === 'week' ? 'This Week' : 'This Month'}
          </Button>
        ))}
      </div>

      {/* Animated KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiData.map((kpi, index) => (
          <motion.div
            key={kpi.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer group overflow-hidden relative">
              <div className={`absolute inset-0 bg-gradient-to-br ${kpi.gradient} opacity-0 group-hover:opacity-100 transition-opacity`} />
              <div className={`absolute inset-0 bg-gradient-to-br ${kpi.gradient} opacity-10`} />
              <div className="absolute top-0 right-0 size-32 bg-white/10 rounded-full -translate-y-16 translate-x-16" />
              <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
                <CardTitle className={`text-sm font-medium group-hover:text-white transition-colors ${kpi.textColor}`}>
                  {kpi.title}
                </CardTitle>
                <kpi.icon className={`size-5 group-hover:text-white transition-colors ${kpi.textColor}`} />
              </CardHeader>
              <CardContent className="relative z-10">
                <div className={`text-3xl group-hover:text-white transition-colors ${kpi.textColor}`}>
                  {kpi.value}
                </div>
                <p className="text-xs text-muted-foreground group-hover:text-white/80 transition-colors mt-2 flex items-center gap-1">
                  {kpi.trend === 'up' && <TrendingUp className="size-3" />}
                  {kpi.trend === 'down' && <TrendingDown className="size-3" />}
                  <span className="font-medium">{kpi.change}</span> • {kpi.subtitle}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend - Enhanced */}
        <Card className="lg:col-span-2 shadow-lg border-border/50 overflow-hidden">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Sales Trend</CardTitle>
                <CardDescription>Daily sales comparison by company (Last 7 Days)</CardDescription>
              </div>
              <Button variant="ghost" size="icon">
                <Filter className="size-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <ResponsiveContainer width="100%" height={340}>
              <AreaChart data={SALES_TREND_DATA}>
                <defs>
                  <linearGradient id="colorAlNoor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorFalak" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip 
                  formatter={(value: number) => `PKR ${value.toLocaleString()}`}
                  contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}
                  cursor={{ stroke: '#4f46e5', strokeWidth: 1, strokeDasharray: '5 5' }}
                />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="alNoor" 
                  stroke="#4f46e5" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorAlNoor)" 
                  name="Al Noor Traders"
                  animationDuration={1500}
                />
                <Area 
                  type="monotone" 
                  dataKey="falak" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorFalak)" 
                  name="Falak Traders"
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Performance - New */}
        <Card className="shadow-lg border-border/50">
          <CardHeader>
            <CardTitle>Category Performance</CardTitle>
            <CardDescription>Sales distribution by category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={CATEGORY_PERFORMANCE}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  animationDuration={1500}
                >
                  {CATEGORY_PERFORMANCE.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {CATEGORY_PERFORMANCE.map((cat) => (
                <div key={cat.name} className="flex items-center gap-2">
                  <div className="size-3 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-xs text-muted-foreground">{cat.name}</span>
                  <span className="text-xs font-medium ml-auto">{cat.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Company Comparison */}
        <Card className="shadow-lg border-border/50">
          <CardHeader>
            <CardTitle>Company Comparison</CardTitle>
            <CardDescription>Al Noor vs Falak performance today</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={COMPANY_COMPARISON}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="metric" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}
                  cursor={{ fill: 'rgba(79, 70, 229, 0.1)' }}
                />
                <Legend />
                <Bar dataKey="alNoor" fill="#4f46e5" name="Al Noor" radius={[8, 8, 0, 0]} animationDuration={1500} />
                <Bar dataKey="falak" fill="#10b981" name="Falak" radius={[8, 8, 0, 0]} animationDuration={1500} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity - Enhanced */}
        <Card className="shadow-lg border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="size-5 text-indigo-600" />
              Recent Activity
            </CardTitle>
            <CardDescription>Latest system events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {RECENT_ACTIVITIES.map((activity, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex items-start gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-all cursor-pointer group border border-transparent hover:border-border"
                >
                  <div className={`size-8 rounded-lg flex items-center justify-center ${
                    activity.status === 'success' ? 'bg-emerald-100 text-emerald-600' :
                    activity.status === 'warning' ? 'bg-amber-100 text-amber-600' :
                    'bg-indigo-100 text-indigo-600'
                  }`}>
                    <activity.icon className="size-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{activity.desc}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
                  </div>
                  <ArrowRight className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions - Enhanced */}
      <Card className="shadow-lg border-border/50">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Commonly used actions and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            <Button variant="outline" className="h-auto flex-col py-4 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-all group">
              <Package className="size-6 mb-2 group-hover:scale-110 transition-transform" />
              <span>Purchase Receipt</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col py-4 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 transition-all group">
              <ShoppingCart className="size-6 mb-2 group-hover:scale-110 transition-transform" />
              <span>Pending Orders</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col py-4 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200 transition-all group">
              <FileText className="size-6 mb-2 group-hover:scale-110 transition-transform" />
              <span>Plan Dispatch</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col py-4 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-all group">
              <Users className="size-6 mb-2 group-hover:scale-110 transition-transform" />
              <span>Aging Report</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col py-4 text-red-600 hover:bg-red-50 hover:border-red-200 transition-all group">
              <AlertTriangle className="size-6 mb-2 group-hover:scale-110 transition-transform" />
              <span>Exceptions</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
