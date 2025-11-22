import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  TrendingUp, TrendingDown, DollarSign, AlertTriangle,
  Calendar, Download, BarChart3, PieChart
} from 'lucide-react';
import { motion } from 'motion/react';
import { 
  calculateReceivablesAging, 
  calculateCashFlow,
  type Payment 
} from '../../lib/payment-engine';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RePieChart, Pie, Cell, LineChart, Line } from 'recharts';

interface FinancialReportsProps {
  invoices: any[];
  payments: Payment[];
  company: 'al_noor' | 'falak';
}

const COLORS = {
  current: '#10b981',   // green
  days30: '#f59e0b',    // amber
  days60: '#ef4444',    // red
  days90: '#7c3aed'     // purple
};

export function FinancialReports({ invoices, payments, company }: FinancialReportsProps) {
  const agingData = calculateReceivablesAging(invoices);
  const cashFlowData = calculateCashFlow(payments, 'monthly');

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total, 0);
  const totalCollected = payments
    .filter(pay => pay.status === 'completed')
    .reduce((sum, pay) => sum + pay.paidAmount, 0);
  const collectionRate = totalRevenue > 0 ? (totalCollected / totalRevenue) * 100 : 0;

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-t-4 border-t-indigo-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Financial Reports</CardTitle>
              <CardDescription>
                Comprehensive financial analysis and insights
              </CardDescription>
            </div>
            <Badge variant="outline" className={`bg-gradient-to-r ${gradientColor} text-white border-0`}>
              Phase 6
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Total Revenue</div>
                <div className="text-2xl font-bold">
                  PKR {totalRevenue.toLocaleString()}
                </div>
              </div>
              <div className="p-3 bg-indigo-100 rounded-lg">
                <DollarSign className="size-6 text-indigo-600" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3 text-sm text-green-600">
              <TrendingUp className="size-4" />
              <span>+12.5% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Collected</div>
                <div className="text-2xl font-bold text-green-600">
                  PKR {totalCollected.toLocaleString()}
                </div>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="size-6 text-green-600" />
              </div>
            </div>
            <div className="mt-3 text-sm text-muted-foreground">
              {collectionRate.toFixed(1)}% collection rate
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Outstanding</div>
                <div className="text-2xl font-bold text-orange-600">
                  PKR {agingData.total.toLocaleString()}
                </div>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <AlertTriangle className="size-6 text-orange-600" />
              </div>
            </div>
            <div className="mt-3 text-sm text-muted-foreground">
              Across {invoices.filter(inv => inv.status !== 'paid').length} invoices
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Overdue (90+)</div>
                <div className="text-2xl font-bold text-red-600">
                  PKR {agingData.buckets[3].amount.toLocaleString()}
                </div>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <TrendingDown className="size-6 text-red-600" />
              </div>
            </div>
            <div className="mt-3 text-sm text-muted-foreground">
              {agingData.buckets[3].count} invoice(s)
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reports Tabs */}
      <Tabs defaultValue="aging" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="aging">
            <PieChart className="size-4 mr-2" />
            Receivables Aging
          </TabsTrigger>
          <TabsTrigger value="cashflow">
            <BarChart3 className="size-4 mr-2" />
            Cash Flow
          </TabsTrigger>
          <TabsTrigger value="collection">
            <Calendar className="size-4 mr-2" />
            Collection Analysis
          </TabsTrigger>
        </TabsList>

        {/* Receivables Aging */}
        <TabsContent value="aging">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Aging Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Aging Distribution</CardTitle>
                <CardDescription>Outstanding receivables by age</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RePieChart>
                    <Pie
                      data={agingData.buckets}
                      dataKey="amount"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={(entry) => `${entry.percentage.toFixed(0)}%`}
                    >
                      {agingData.buckets.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={Object.values(COLORS)[index]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => `PKR ${value.toLocaleString()}`}
                    />
                  </RePieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Aging Details */}
            <Card>
              <CardHeader>
                <CardTitle>Aging Breakdown</CardTitle>
                <CardDescription>Detailed aging analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {agingData.buckets.map((bucket, index) => (
                    <motion.div
                      key={bucket.label}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 border rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div 
                            className="size-4 rounded-full" 
                            style={{ backgroundColor: Object.values(COLORS)[index] }}
                          />
                          <div>
                            <div className="font-medium">{bucket.label}</div>
                            <div className="text-xs text-muted-foreground">
                              {bucket.count} invoice(s)
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">PKR {bucket.amount.toLocaleString()}</div>
                          <div className="text-xs text-muted-foreground">
                            {bucket.percentage.toFixed(1)}%
                          </div>
                        </div>
                      </div>
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${bucket.percentage}%` }}
                          className="h-full"
                          style={{ backgroundColor: Object.values(COLORS)[index] }}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Cash Flow */}
        <TabsContent value="cashflow">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Monthly Cash Flow</CardTitle>
                  <CardDescription>Cash inflows and outflows over time</CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="size-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {/* Cash Flow Chart */}
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="period" 
                    angle={-45}
                    textAnchor="end"
                    height={100}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                  />
                  <Tooltip
                    formatter={(value: number) => `PKR ${value.toLocaleString()}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="receipts" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Receipts"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="netCashFlow" 
                    stroke="#6366f1" 
                    strokeWidth={2}
                    name="Net Cash Flow"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="runningBalance" 
                    stroke="#f59e0b" 
                    strokeWidth={2}
                    name="Running Balance"
                  />
                </LineChart>
              </ResponsiveContainer>

              {/* Cash Flow Summary */}
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="text-sm text-green-700 mb-1">Total Receipts</div>
                  <div className="text-xl font-bold text-green-600">
                    PKR {cashFlowData.reduce((sum, p) => sum + p.receipts, 0).toLocaleString()}
                  </div>
                </div>
                <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                  <div className="text-sm text-indigo-700 mb-1">Net Cash Flow</div>
                  <div className="text-xl font-bold text-indigo-600">
                    PKR {cashFlowData.reduce((sum, p) => sum + p.netCashFlow, 0).toLocaleString()}
                  </div>
                </div>
                <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <div className="text-sm text-orange-700 mb-1">Current Balance</div>
                  <div className="text-xl font-bold text-orange-600">
                    PKR {cashFlowData[cashFlowData.length - 1]?.runningBalance.toLocaleString() || 0}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Collection Analysis */}
        <TabsContent value="collection">
          <Card>
            <CardHeader>
              <CardTitle>Collection Performance</CardTitle>
              <CardDescription>Payment collection trends and analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="period"
                    angle={-45}
                    textAnchor="end"
                    height={100}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`} />
                  <Tooltip
                    formatter={(value: number) => `PKR ${value.toLocaleString()}`}
                  />
                  <Bar dataKey="receipts" fill="#6366f1" name="Collections" />
                </BarChart>
              </ResponsiveContainer>

              {/* Collection Stats */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground mb-2">Average Monthly Collection</div>
                  <div className="text-2xl font-bold">
                    PKR {(cashFlowData.reduce((sum, p) => sum + p.receipts, 0) / cashFlowData.length).toLocaleString()}
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground mb-2">Collection Rate</div>
                  <div className="text-2xl font-bold text-green-600">
                    {collectionRate.toFixed(1)}%
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
