import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Download, Printer, Mail, TrendingUp, TrendingDown,
  FileText, DollarSign, AlertTriangle, CheckCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { AccountStatement as AccountStatementType, calculateAccountStatement } from '../../lib/payment-engine';

interface AccountStatementProps {
  customerId: string;
  statement: AccountStatementType;
  company: 'al_noor' | 'falak';
  onExport?: () => void;
  onPrint?: () => void;
  onEmail?: () => void;
}

export function AccountStatement({
  customerId,
  statement,
  company,
  onExport,
  onPrint,
  onEmail
}: AccountStatementProps) {
  const isOverCreditLimit = statement.closingBalance > statement.creditLimit;
  const creditUtilization = (statement.closingBalance / statement.creditLimit) * 100;

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="border-t-4 border-t-purple-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Account Statement</CardTitle>
              <CardDescription>{statement.customerName}</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onExport}>
                <Download className="size-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm" onClick={onPrint}>
                <Printer className="size-4 mr-2" />
                Print
              </Button>
              <Button variant="outline" size="sm" onClick={onEmail}>
                <Mail className="size-4 mr-2" />
                Email
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Outstanding */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Outstanding Balance</span>
                <DollarSign className="size-5 text-red-600" />
              </div>
              <div className="text-2xl font-bold text-red-600">
                PKR {statement.closingBalance.toLocaleString()}
              </div>
              <div className="mt-2 flex items-center gap-2">
                {isOverCreditLimit ? (
                  <>
                    <AlertTriangle className="size-4 text-red-600" />
                    <span className="text-xs text-red-600">Over Credit Limit</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="size-4 text-emerald-600" />
                    <span className="text-xs text-emerald-600">Within Limit</span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Credit Limit */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Credit Limit</span>
                <FileText className="size-5 text-indigo-600" />
              </div>
              <div className="text-2xl font-bold">
                PKR {statement.creditLimit.toLocaleString()}
              </div>
              <div className="mt-2">
                <div className="flex justify-between text-xs mb-1">
                  <span>Utilization</span>
                  <span className="font-medium">{creditUtilization.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      creditUtilization > 100 ? 'bg-red-600' :
                      creditUtilization > 80 ? 'bg-orange-600' :
                      'bg-emerald-600'
                    }`}
                    style={{ width: `${Math.min(creditUtilization, 100)}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Available Credit */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Available Credit</span>
                {statement.availableCredit > 0 ? (
                  <TrendingUp className="size-5 text-emerald-600" />
                ) : (
                  <TrendingDown className="size-5 text-red-600" />
                )}
              </div>
              <div className={`text-2xl font-bold ${
                statement.availableCredit > 0 ? 'text-emerald-600' : 'text-red-600'
              }`}>
                PKR {Math.abs(statement.availableCredit).toLocaleString()}
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                {statement.availableCredit > 0 ? 'Can place more orders' : 'Credit limit exceeded'}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Total Invoices */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Invoices</span>
                <FileText className="size-5 text-blue-600" />
              </div>
              <div className="text-2xl font-bold">
                PKR {statement.totalInvoices.toLocaleString()}
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                Payments: PKR {statement.totalPayments.toLocaleString()}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>
            {statement.transactions.length} transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Date</th>
                  <th className="text-left py-3 px-4 font-medium">Type</th>
                  <th className="text-left py-3 px-4 font-medium">Reference</th>
                  <th className="text-left py-3 px-4 font-medium">Description</th>
                  <th className="text-right py-3 px-4 font-medium">Debit</th>
                  <th className="text-right py-3 px-4 font-medium">Credit</th>
                  <th className="text-right py-3 px-4 font-medium">Balance</th>
                </tr>
              </thead>
              <tbody>
                {statement.transactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-muted-foreground">
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  statement.transactions.map((trans, index) => (
                    <motion.tr
                      key={trans.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.02 }}
                      className="border-b hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 px-4 text-sm">{trans.date}</td>
                      <td className="py-3 px-4">
                        <Badge 
                          variant={trans.type === 'invoice' ? 'destructive' : 'default'}
                          className={
                            trans.type === 'invoice' 
                              ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                              : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                          }
                        >
                          {trans.type === 'invoice' ? 'Invoice' : 'Payment'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm font-medium">{trans.referenceNo}</td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">{trans.description}</td>
                      <td className="py-3 px-4 text-right text-sm">
                        {trans.debit > 0 && (
                          <span className="text-red-600 font-medium">
                            PKR {trans.debit.toLocaleString()}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right text-sm">
                        {trans.credit > 0 && (
                          <span className="text-emerald-600 font-medium">
                            PKR {trans.credit.toLocaleString()}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-medium">
                        PKR {trans.balance.toLocaleString()}
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
              <tfoot className="bg-slate-50">
                <tr>
                  <td colSpan={4} className="py-3 px-4 font-medium">Closing Balance</td>
                  <td className="py-3 px-4 text-right font-medium text-red-600">
                    PKR {statement.totalInvoices.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-emerald-600">
                    PKR {statement.totalPayments.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-lg">
                    PKR {statement.closingBalance.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
