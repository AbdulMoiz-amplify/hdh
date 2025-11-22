import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  Download, TrendingUp, AlertCircle, Clock, 
  DollarSign, Users, Calendar
} from 'lucide-react';
import { motion } from 'motion/react';
import { ReceivableAging, calculateReceivablesAging } from '../../lib/payment-engine';

interface ReceivablesAgingProps {
  agingData: ReceivableAging[];
  company: 'al_noor' | 'falak';
  onExport?: () => void;
}

export function ReceivablesAging({
  agingData,
  company,
  onExport
}: ReceivablesAgingProps) {
  const totals = agingData.reduce((acc, item) => ({
    total: acc.total + item.totalOutstanding,
    current: acc.current + item.current,
    days30: acc.days30 + item.days30,
    days60: acc.days60 + item.days60,
    days90: acc.days90 + item.days90,
    overdue: acc.overdue + item.overdueAmount
  }), { total: 0, current: 0, days30: 0, days60: 0, days90: 0, overdue: 0 });

  const overduePercentage = (totals.overdue / totals.total) * 100;

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-t-4 border-t-orange-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Receivables Aging Report</CardTitle>
              <CardDescription>
                Outstanding payments grouped by age
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={onExport}>
              <Download className="size-4 mr-2" />
              Export
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* Total Outstanding */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-gradient-to-br from-red-50 to-orange-50 border-red-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-red-700">Total Outstanding</span>
                <DollarSign className="size-5 text-red-600" />
              </div>
              <div className="text-2xl font-bold text-red-600">
                PKR {totals.total.toLocaleString()}
              </div>
              <div className="mt-2 text-xs text-red-600">
                {agingData.length} customers
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Current (0-30 days) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Current (0-30)</span>
                <CheckCircle className="size-5 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold">
                PKR {totals.current.toLocaleString()}
              </div>
              <div className="mt-2">
                <Progress 
                  value={(totals.current / totals.total) * 100} 
                  className="h-2"
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* 31-60 days */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">31-60 Days</span>
                <Clock className="size-5 text-yellow-600" />
              </div>
              <div className="text-2xl font-bold text-yellow-600">
                PKR {totals.days30.toLocaleString()}
              </div>
              <div className="mt-2">
                <Progress 
                  value={(totals.days30 / totals.total) * 100}
                  className="h-2 [&>div]:bg-yellow-600"
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* 61-90 days */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">61-90 Days</span>
                <AlertCircle className="size-5 text-orange-600" />
              </div>
              <div className="text-2xl font-bold text-orange-600">
                PKR {totals.days60.toLocaleString()}
              </div>
              <div className="mt-2">
                <Progress 
                  value={(totals.days60 / totals.total) * 100}
                  className="h-2 [&>div]:bg-orange-600"
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* 90+ days */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">90+ Days</span>
                <TrendingUp className="size-5 text-red-600" />
              </div>
              <div className="text-2xl font-bold text-red-600">
                PKR {totals.days90.toLocaleString()}
              </div>
              <div className="mt-2">
                <Progress 
                  value={(totals.days90 / totals.total) * 100}
                  className="h-2 [&>div]:bg-red-600"
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Overdue Alert */}
      {totals.overdue > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-red-50 border-red-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="size-8 text-red-600" />
                <div className="flex-1">
                  <div className="font-medium text-red-900">Overdue Payments Alert</div>
                  <div className="text-sm text-red-700">
                    PKR {totals.overdue.toLocaleString()} ({overduePercentage.toFixed(1)}%) is overdue
                  </div>
                </div>
                <Button variant="destructive" size="sm">
                  Send Reminders
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Aging Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Aging Details</CardTitle>
          <CardDescription>
            Breakdown by customer
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Customer</th>
                  <th className="text-right py-3 px-4 font-medium">Total</th>
                  <th className="text-right py-3 px-4 font-medium">Current</th>
                  <th className="text-right py-3 px-4 font-medium">31-60</th>
                  <th className="text-right py-3 px-4 font-medium">61-90</th>
                  <th className="text-right py-3 px-4 font-medium">90+</th>
                  <th className="text-right py-3 px-4 font-medium">Overdue</th>
                  <th className="text-left py-3 px-4 font-medium">Oldest</th>
                  <th className="text-center py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {agingData.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-8 text-muted-foreground">
                      No outstanding receivables
                    </td>
                  </tr>
                ) : (
                  agingData.map((aging, index) => {
                    const overduePercent = (aging.overdueAmount / aging.totalOutstanding) * 100;
                    
                    return (
                      <motion.tr
                        key={aging.customerId}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.02 }}
                        className="border-b hover:bg-slate-50 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="font-medium">{aging.customerName}</div>
                          <div className="text-xs text-muted-foreground">{aging.customerId}</div>
                        </td>
                        <td className="py-3 px-4 text-right font-bold">
                          PKR {aging.totalOutstanding.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right text-emerald-600">
                          {aging.current > 0 && `PKR ${aging.current.toLocaleString()}`}
                        </td>
                        <td className="py-3 px-4 text-right text-yellow-600">
                          {aging.days30 > 0 && `PKR ${aging.days30.toLocaleString()}`}
                        </td>
                        <td className="py-3 px-4 text-right text-orange-600">
                          {aging.days60 > 0 && `PKR ${aging.days60.toLocaleString()}`}
                        </td>
                        <td className="py-3 px-4 text-right text-red-600">
                          {aging.days90 > 0 && `PKR ${aging.days90.toLocaleString()}`}
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-red-600">
                          {aging.overdueAmount > 0 && `PKR ${aging.overdueAmount.toLocaleString()}`}
                        </td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">
                          {aging.oldestInvoiceDate}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {overduePercent === 0 ? (
                            <Badge className="bg-emerald-100 text-emerald-700">Current</Badge>
                          ) : overduePercent < 50 ? (
                            <Badge className="bg-yellow-100 text-yellow-700">Warning</Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-700">Critical</Badge>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
              <tfoot className="bg-slate-50">
                <tr className="font-bold">
                  <td className="py-3 px-4">TOTAL</td>
                  <td className="py-3 px-4 text-right">PKR {totals.total.toLocaleString()}</td>
                  <td className="py-3 px-4 text-right text-emerald-600">
                    PKR {totals.current.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right text-yellow-600">
                    PKR {totals.days30.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right text-orange-600">
                    PKR {totals.days60.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right text-red-600">
                    PKR {totals.days90.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right text-red-600">
                    PKR {totals.overdue.toLocaleString()}
                  </td>
                  <td colSpan={2}></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
