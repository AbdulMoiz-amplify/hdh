import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { DollarSign, TrendingUp, TrendingDown, Users, Search, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useDataStore } from '../../lib/data-store';
import { FinanceDemo } from '../finance/FinanceDemo';

type Company = 'al_noor' | 'falak';
interface User { id: string; role: string; name?: string; }
interface AccountsProps { user: User; company: Company; }

export function AccountsIntegrated({ user, company }: AccountsProps) {
  const { customers, orders, posTransactions } = useDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'finance'>('overview');

  const companyCustomers = customers.filter(c => c.company === company && c.type === 'registered');
  const companyOrders = orders.filter(o => o.company === company);
  const companyPOS = posTransactions.filter(t => t.company === company);

  // Calculate financials
  const totalRevenue = companyPOS.reduce((sum, t) => sum + t.total, 0) + 
                       companyOrders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + o.total, 0);
  const totalReceivables = companyCustomers.reduce((sum, c) => sum + c.balance, 0);
  const totalCreditLimit = companyCustomers.reduce((sum, c) => sum + c.creditLimit, 0);

  const filteredCustomers = companyCustomers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  ).filter(c => c.balance > 0);

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl tracking-tight">Accounts & Finance</h1>
          <p className="text-muted-foreground mt-2">Financial overview and receivables management</p>
        </motion.div>
        <div className="flex gap-2">
          <Button
            variant={activeTab === 'overview' ? 'default' : 'outline'}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </Button>
          <Button
            variant={activeTab === 'finance' ? 'default' : 'outline'}
            onClick={() => setActiveTab('finance')}
          >
            <DollarSign className="size-4 mr-2" />
            Finance & Payments
          </Button>
        </div>
      </div>

      {activeTab === 'finance' ? (
        <FinanceDemo company={company} userId={user.id} />
      ) : (
        <>
          <div className="grid grid-cols-4 gap-6">
            <Card className="border-l-4 border-l-emerald-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
                    <p className="text-2xl font-bold text-emerald-600">PKR {(totalRevenue / 1000).toFixed(0)}K</p>
                  </div>
                  <TrendingUp className="size-8 text-emerald-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Receivables</p>
                    <p className="text-2xl font-bold text-red-600">PKR {(totalReceivables / 1000).toFixed(0)}K</p>
                  </div>
                  <DollarSign className="size-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-indigo-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Credit Limit</p>
                    <p className="text-2xl font-bold text-indigo-600">PKR {(totalCreditLimit / 1000).toFixed(0)}K</p>
                  </div>
                  <Users className="size-8 text-indigo-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-amber-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Outstanding Customers</p>
                    <p className="text-3xl font-bold text-amber-600">{filteredCustomers.length}</p>
                  </div>
                  <Users className="size-8 text-amber-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Accounts Receivable</CardTitle>
                  <CardDescription>Customers with outstanding balances</CardDescription>
                </div>
                <div className="relative w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search customers..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead className="text-right">Credit Limit</TableHead>
                    <TableHead className="text-right">Outstanding</TableHead>
                    <TableHead className="text-right">Available</TableHead>
                    <TableHead className="text-right">Utilization</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No outstanding balances
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredCustomers.map((customer) => {
                      const utilization = (customer.balance / customer.creditLimit) * 100;
                      return (
                        <TableRow key={customer.id}>
                          <TableCell className="font-medium">{customer.name}</TableCell>
                          <TableCell>{customer.phone}</TableCell>
                          <TableCell className="text-right">PKR {customer.creditLimit.toLocaleString()}</TableCell>
                          <TableCell className="text-right font-bold text-red-600">
                            PKR {customer.balance.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right text-emerald-600">
                            PKR {(customer.creditLimit - customer.balance).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="outline" className={utilization > 80 ? 'bg-red-50 text-red-700' : utilization > 50 ? 'bg-amber-50 text-amber-700' : 'bg-green-50 text-green-700'}>
                              {utilization.toFixed(0)}%
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}