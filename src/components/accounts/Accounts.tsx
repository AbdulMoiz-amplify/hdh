import { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  AlertTriangle,
  Plus,
  Search,
  Download,
  Eye,
  Filter,
  Calendar,
  FileText,
  CreditCard
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
}

interface AccountsProps {
  user: User;
  company: Company;
}

interface Ledger {
  id: string;
  date: string;
  type: 'invoice' | 'payment' | 'credit_note' | 'debit_note';
  reference: string;
  customer: string;
  debit: number;
  credit: number;
  balance: number;
}

interface AgingBucket {
  customer: string;
  current: number;
  days30: number;
  days60: number;
  days90: number;
  over90: number;
  total: number;
  creditLimit: number;
}

const LEDGER_DATA: Ledger[] = [
  { id: '1', date: '17/11/2024', type: 'invoice', reference: 'INV-8932', customer: 'Zahid Traders', debit: 47491, credit: 0, balance: 172491 },
  { id: '2', date: '17/11/2024', type: 'payment', reference: 'RCP-5421', customer: 'Ahmed Store', debit: 0, credit: 30345, balance: 14655 },
  { id: '3', date: '16/11/2024', type: 'invoice', reference: 'INV-8930', customer: 'Bilal Mart', debit: 71190, credit: 0, balance: 351190 },
  { id: '4', date: '16/11/2024', type: 'payment', reference: 'RCP-5420', customer: 'Khan Traders', debit: 0, credit: 33705, balance: 0 },
  { id: '5', date: '15/11/2024', type: 'credit_note', reference: 'CN-001', customer: 'City Store', debit: 0, credit: 5000, balance: 515000 },
];

const AGING_DATA: AgingBucket[] = [
  { customer: 'Zahid Traders', current: 47491, days30: 75000, days60: 50000, days90: 0, over90: 0, total: 172491, creditLimit: 500000 },
  { customer: 'Ahmed Store', current: 14655, days30: 0, days60: 0, days90: 0, over90: 0, total: 14655, creditLimit: 300000 },
  { customer: 'Bilal Mart', current: 71190, days30: 180000, days60: 80000, days90: 20000, over90: 0, total: 351190, creditLimit: 400000 },
  { customer: 'City Store', current: 43260, days30: 125000, days60: 186740, days90: 120000, over90: 40000, total: 515000, creditLimit: 600000 },
  { customer: 'Rashid Store', current: 56070, days30: 45000, days60: 32000, days90: 0, over90: 0, total: 133070, creditLimit: 250000 },
];

const RECEIVABLES_TREND = [
  { month: 'Jul', amount: 2850000 },
  { month: 'Aug', amount: 3120000 },
  { month: 'Sep', amount: 2980000 },
  { month: 'Oct', amount: 3450000 },
  { month: 'Nov', amount: 3186406 },
];

const LEDGER_TYPE_CONFIG = {
  invoice: { label: 'Invoice', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  payment: { label: 'Payment', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  credit_note: { label: 'Credit Note', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  debit_note: { label: 'Debit Note', color: 'bg-orange-100 text-orange-800 border-orange-200' },
};

export function Accounts({ user, company }: AccountsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<string>('all');
  const [isLedgerDialogOpen, setIsLedgerDialogOpen] = useState(false);
  const [selectedLedger, setSelectedLedger] = useState<Ledger | null>(null);

  const filteredLedger = LEDGER_DATA.filter(entry =>
    (selectedCustomer === 'all' || entry.customer === selectedCustomer) &&
    (entry.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
     entry.customer.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const totalReceivables = AGING_DATA.reduce((sum, item) => sum + item.total, 0);
  const totalOverdue = AGING_DATA.reduce((sum, item) => sum + item.days30 + item.days60 + item.days90 + item.over90, 0);
  const customersOverLimit = AGING_DATA.filter(item => item.total > item.creditLimit * 0.8).length;

  const handleViewLedger = (entry: Ledger) => {
    setSelectedLedger(entry);
    setIsLedgerDialogOpen(true);
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl tracking-tight">Accounts & Finance</h1>
          <p className="text-muted-foreground mt-2">Ledgers, receivables, and aging reports</p>
        </motion.div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11" onClick={() => toast.success('Exporting account data...')}>
            <Download className="size-4 mr-2" />
            Export
          </Button>
          <Button 
            className="h-11 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/30"
          >
            <Plus className="size-4 mr-2" />
            New Entry
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="size-5" />
              <span className="text-sm opacity-90">Total Receivables</span>
            </div>
            <div className="text-3xl">PKR {(totalReceivables / 1000000).toFixed(2)}M</div>
            <div className="text-xs opacity-75 mt-1">{AGING_DATA.length} customers</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <TrendingDown className="size-4" />
              <span className="text-xs font-medium">Overdue</span>
            </div>
            <div className="text-3xl">PKR {(totalOverdue / 1000000).toFixed(2)}M</div>
            <div className="text-xs text-red-600 mt-1 font-medium">Needs attention</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <AlertTriangle className="size-4" />
              <span className="text-xs font-medium">Credit Warnings</span>
            </div>
            <div className="text-3xl text-amber-600">{customersOverLimit}</div>
            <div className="text-xs text-muted-foreground mt-1">Over 80% limit</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <TrendingUp className="size-4" />
              <span className="text-xs font-medium">Collection Rate</span>
            </div>
            <div className="text-3xl text-emerald-600">87%</div>
            <div className="text-xs text-muted-foreground mt-1">This month</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="ledger" className="space-y-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="ledger">Customer Ledger</TabsTrigger>
          <TabsTrigger value="aging">Aging Report</TabsTrigger>
          <TabsTrigger value="receivables">Receivables</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        {/* Ledger Tab */}
        <TabsContent value="ledger">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Customer Ledger</CardTitle>
                  <CardDescription>All customer transactions</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="All customers" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Customers</SelectItem>
                      {AGING_DATA.map(customer => (
                        <SelectItem key={customer.customer} value={customer.customer}>
                          {customer.customer}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search..." 
                      className="pl-10 w-48 h-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Reference</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead className="text-right">Debit</TableHead>
                      <TableHead className="text-right">Credit</TableHead>
                      <TableHead className="text-right">Balance</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLedger.map((entry, index) => (
                      <motion.tr
                        key={entry.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-secondary/50 transition-colors"
                      >
                        <TableCell className="text-muted-foreground">{entry.date}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={LEDGER_TYPE_CONFIG[entry.type].color}>
                            {LEDGER_TYPE_CONFIG[entry.type].label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono">{entry.reference}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">{entry.customer}</TableCell>
                        <TableCell className="text-right font-medium">
                          {entry.debit > 0 ? `PKR ${entry.debit.toLocaleString()}` : '-'}
                        </TableCell>
                        <TableCell className="text-right font-medium text-emerald-600">
                          {entry.credit > 0 ? `PKR ${entry.credit.toLocaleString()}` : '-'}
                        </TableCell>
                        <TableCell className="text-right font-bold">
                          PKR {entry.balance.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleViewLedger(entry)}
                          >
                            <Eye className="size-3 mr-1" />
                            View
                          </Button>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aging Report Tab */}
        <TabsContent value="aging">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Accounts Receivable Aging</CardTitle>
                  <CardDescription>Outstanding balances by age</CardDescription>
                </div>
                <Button variant="outline">
                  <Calendar className="size-4 mr-2" />
                  As of Today
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Customer</TableHead>
                      <TableHead className="text-right">Current</TableHead>
                      <TableHead className="text-right">1-30 Days</TableHead>
                      <TableHead className="text-right">31-60 Days</TableHead>
                      <TableHead className="text-right">61-90 Days</TableHead>
                      <TableHead className="text-right">Over 90 Days</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {AGING_DATA.map((item, index) => {
                      const utilizationPct = (item.total / item.creditLimit) * 100;
                      return (
                        <motion.tr
                          key={item.customer}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="hover:bg-secondary/50 transition-colors"
                        >
                          <TableCell className="font-medium">{item.customer}</TableCell>
                          <TableCell className="text-right">PKR {item.current.toLocaleString()}</TableCell>
                          <TableCell className="text-right text-amber-600">
                            {item.days30 > 0 ? `PKR ${item.days30.toLocaleString()}` : '-'}
                          </TableCell>
                          <TableCell className="text-right text-orange-600">
                            {item.days60 > 0 ? `PKR ${item.days60.toLocaleString()}` : '-'}
                          </TableCell>
                          <TableCell className="text-right text-red-600">
                            {item.days90 > 0 ? `PKR ${item.days90.toLocaleString()}` : '-'}
                          </TableCell>
                          <TableCell className="text-right text-red-700 font-medium">
                            {item.over90 > 0 ? `PKR ${item.over90.toLocaleString()}` : '-'}
                          </TableCell>
                          <TableCell className="text-right font-bold">
                            PKR {item.total.toLocaleString()}
                          </TableCell>
                          <TableCell>
                            {utilizationPct > 80 ? (
                              <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">
                                Over Limit
                              </Badge>
                            ) : utilizationPct > 60 ? (
                              <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                                Warning
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-emerald-100 text-emerald-800 border-emerald-200">
                                Normal
                              </Badge>
                            )}
                          </TableCell>
                        </motion.tr>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Receivables Tab */}
        <TabsContent value="receivables">
          <div className="grid gap-6">
            <Card className="shadow-lg border-border/50">
              <CardHeader>
                <CardTitle>Receivables Trend</CardTitle>
                <CardDescription>Outstanding receivables over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={RECEIVABLES_TREND}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#64748b" />
                    <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                    <Tooltip 
                      formatter={(value: number) => `PKR ${value.toLocaleString()}`}
                      contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}
                    />
                    <Legend />
                    <Bar dataKey="amount" fill="#4f46e5" name="Outstanding" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-border/50">
              <CardHeader>
                <CardTitle>Top Outstanding Customers</CardTitle>
                <CardDescription>Customers with highest receivables</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {AGING_DATA.sort((a, b) => b.total - a.total).slice(0, 5).map((customer, index) => (
                    <motion.div
                      key={customer.customer}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-4 bg-secondary rounded-xl"
                    >
                      <div className="flex items-center gap-4">
                        <div className="size-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                          <Users className="size-5 text-indigo-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">{customer.customer}</h4>
                          <p className="text-sm text-muted-foreground">
                            Credit Limit: PKR {customer.creditLimit.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg">PKR {customer.total.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">
                          {((customer.total / customer.creditLimit) * 100).toFixed(1)}% utilized
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Transactions Tab */}
        <TabsContent value="transactions">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Transactions</CardTitle>
                  <CardDescription>All financial transactions</CardDescription>
                </div>
                <Button variant="outline">
                  <Filter className="size-4 mr-2" />
                  Filter
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <CreditCard className="size-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground mb-4">Transaction history and details</p>
                <Button variant="outline">View All Transactions</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* View Ledger Entry Dialog */}
      <Dialog open={isLedgerDialogOpen} onOpenChange={setIsLedgerDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ledger Entry Details</DialogTitle>
            <DialogDescription>Transaction information</DialogDescription>
          </DialogHeader>
          {selectedLedger && (
            <div className="space-y-4">
              <div className="p-4 bg-secondary rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Date</span>
                  <span className="font-medium">{selectedLedger.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Type</span>
                  <Badge variant="outline" className={LEDGER_TYPE_CONFIG[selectedLedger.type].color}>
                    {LEDGER_TYPE_CONFIG[selectedLedger.type].label}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Reference</span>
                  <span className="font-medium font-mono">{selectedLedger.reference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Customer</span>
                  <span className="font-medium">{selectedLedger.customer}</span>
                </div>
                {selectedLedger.debit > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Debit</span>
                    <span className="font-medium">PKR {selectedLedger.debit.toLocaleString()}</span>
                  </div>
                )}
                {selectedLedger.credit > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Credit</span>
                    <span className="font-medium text-emerald-600">PKR {selectedLedger.credit.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t">
                  <span className="text-sm text-muted-foreground">Running Balance</span>
                  <span className="font-bold">PKR {selectedLedger.balance.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
