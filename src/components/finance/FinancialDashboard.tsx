import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  DollarSign, TrendingUp, TrendingDown, Users, 
  CreditCard, Smartphone, Building2, Calendar,
  ArrowUpRight, ArrowDownRight, AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { FinancialSummary, PAYMENT_METHODS } from '../../lib/payment-engine';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';
import { useState } from 'react';

interface FinancialDashboardProps {
  summary: FinancialSummary;
  company: 'al_noor' | 'falak';
  historicalData?: { date: string; sales: number; collections: number }[];
}

export function FinancialDashboard({
  summary,
  company,
  historicalData = []
}: FinancialDashboardProps) {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // Payment method breakdown for pie chart
  const paymentMethodData = [
    { name: 'Cash', value: summary.cashCollections, color: '#10b981' },
    { name: 'Card', value: summary.cardCollections, color: '#3b82f6' },
    { name: 'Bank', value: summary.bankCollections, color: '#6366f1' },
    { name: 'Digital', value: summary.digitalWalletCollections, color: '#8b5cf6' }
  ].filter(item => item.value > 0);

  // Price tier breakdown
  const tierData = [
    { name: 'Distributor', sales: summary.distributorSales, fill: '#6366f1' },
    { name: 'Wholesale', sales: summary.wholesaleSales, fill: '#8b5cf6' },
    { name: 'Retail', sales: summary.retailSales, fill: '#a855f7' }
  ].filter(item => item.sales > 0);

  const collectionGap = summary.totalSales - summary.totalCollections;
  const collectionGapPercentage = ((collectionGap / summary.totalSales) * 100).toFixed(1);

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-t-4 border-t-emerald-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Financial Dashboard</CardTitle>
              <CardDescription>
                Real-time financial overview and collections
              </CardDescription>
            </div>
            <div className="flex gap-2">
              {(['daily', 'weekly', 'monthly'] as const).map((p) => (
                <Button
                  key={p}
                  variant={period === p ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPeriod(p)}
                  className="capitalize"
                >
                  {p}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Sales */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-blue-700">Total Sales</span>
                <DollarSign className="size-5 text-blue-600" />
              </div>
              <div className="text-3xl font-bold text-blue-600">
                PKR {summary.totalSales.toLocaleString()}
              </div>
              <div className="mt-2 flex items-center gap-2 text-blue-600">
                <TrendingUp className="size-4" />
                <span className="text-sm">Today's revenue</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Total Collections */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-emerald-700">Collections</span>
                <CreditCard className="size-5 text-emerald-600" />
              </div>
              <div className="text-3xl font-bold text-emerald-600">
                PKR {summary.totalCollections.toLocaleString()}
              </div>
              <div className="mt-2 flex items-center gap-2 text-emerald-600">
                <ArrowDownRight className="size-4" />
                <span className="text-sm">{summary.collectionRate.toFixed(0)}% rate</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Outstanding */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-orange-700">Outstanding</span>
                <AlertCircle className="size-5 text-orange-600" />
              </div>
              <div className="text-3xl font-bold text-orange-600">
                PKR {summary.totalOutstanding.toLocaleString()}
              </div>
              <div className="mt-2 flex items-center gap-2 text-orange-600">
                <TrendingUp className="size-4" />
                <span className="text-sm">Total receivables</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Overdue */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-red-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-red-700">Overdue</span>
                <Calendar className="size-5 text-red-600" />
              </div>
              <div className="text-3xl font-bold text-red-600">
                PKR {summary.overdueAmount.toLocaleString()}
              </div>
              <div className="mt-2 flex items-center gap-2 text-red-600">
                <AlertCircle className="size-4" />
                <span className="text-sm">Requires attention</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Collection Gap Alert */}
      {collectionGap > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-yellow-50 border-yellow-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="size-8 text-yellow-600" />
                <div className="flex-1">
                  <div className="font-medium text-yellow-900">Collection Gap</div>
                  <div className="text-sm text-yellow-700">
                    PKR {collectionGap.toLocaleString()} ({collectionGapPercentage}%) yet to be collected from today's sales
                  </div>
                </div>
                <Button variant="outline" size="sm" className="border-yellow-600 text-yellow-700">
                  View Details
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales vs Collections Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Sales vs Collections</CardTitle>
            <CardDescription>7-day trend</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={historicalData.length > 0 ? historicalData : [
                { date: '15/11', sales: 85000, collections: 72000 },
                { date: '16/11', sales: 92000, collections: 88000 },
                { date: '17/11', sales: 78000, collections: 65000 },
                { date: '18/11', sales: 95000, collections: 90000 },
                { date: '19/11', sales: 110000, collections: 95000 },
                { date: '20/11', sales: 105000, collections: 98000 },
                { date: '21/11', sales: summary.totalSales, collections: summary.totalCollections }
              ]}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCollections" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                  formatter={(value: number) => `PKR ${value.toLocaleString()}`}
                />
                <Area type="monotone" dataKey="sales" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSales)" name="Sales" />
                <Area type="monotone" dataKey="collections" stroke="#10b981" fillOpacity={1} fill="url(#colorCollections)" name="Collections" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Methods Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Methods</CardTitle>
            <CardDescription>Today's collections by method</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={paymentMethodData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {paymentMethodData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `PKR ${value.toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              {[
                { label: 'Cash', value: summary.cashCollections, icon: DollarSign, color: 'emerald' },
                { label: 'Card', value: summary.cardCollections, icon: CreditCard, color: 'blue' },
                { label: 'Bank', value: summary.bankCollections, icon: Building2, color: 'indigo' },
                { label: 'Digital', value: summary.digitalWalletCollections, icon: Smartphone, color: 'purple' }
              ].map((method) => {
                const Icon = method.icon;
                return (
                  <div key={method.label} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                    <Icon className={`size-5 text-${method.color}-600`} />
                    <div className="flex-1">
                      <div className="text-xs text-muted-foreground">{method.label}</div>
                      <div className="font-medium text-sm">PKR {method.value.toLocaleString()}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sales by Price Tier */}
      <Card>
        <CardHeader>
          <CardTitle>Sales by Price Tier</CardTitle>
          <CardDescription>Al Noor's 3-tier pricing breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={tierData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip 
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                formatter={(value: number) => `PKR ${value.toLocaleString()}`}
              />
              <Legend />
              <Bar dataKey="sales" fill="#6366f1" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          
          <div className="grid grid-cols-3 gap-4 mt-6">
            {tierData.map((tier) => {
              const percentage = ((tier.sales / summary.totalSales) * 100).toFixed(1);
              return (
                <div key={tier.name} className="p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">{tier.name}</span>
                    <Badge variant="outline">{percentage}%</Badge>
                  </div>
                  <div className="text-xl font-bold">
                    PKR {tier.sales.toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
