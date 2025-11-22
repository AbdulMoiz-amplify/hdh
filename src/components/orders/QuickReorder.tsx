import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { 
  History, ShoppingCart, Clock, TrendingUp, Package, 
  Repeat, Search, Calendar, Filter, ArrowRight, Zap
} from 'lucide-react';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useDataStore } from '../../lib/data-store';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface QuickReorderProps {
  company: Company;
  customerId?: string;
  onReorder: (order: any) => void;
}

export function QuickReorder({ company, customerId, onReorder }: QuickReorderProps) {
  const { orders, posTransactions } = useDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPeriod, setFilterPeriod] = useState<'week' | 'month' | 'all'>('month');

  // Combine orders and POS transactions
  const allOrders = useMemo(() => {
    const companyOrders = orders.filter(o => o.company === company);
    const companyPOS = posTransactions.filter(t => t.company === company);
    
    // Filter by customer if specified
    const filteredOrders = customerId 
      ? companyOrders.filter(o => o.customerId === customerId)
      : companyOrders;
      
    const filteredPOS = customerId
      ? companyPOS.filter(t => t.customerId === customerId)
      : companyPOS;

    // Convert to common format
    const orderList = [
      ...filteredOrders.map(o => ({
        id: o.id,
        type: 'order' as const,
        date: o.date,
        customerName: o.customerName,
        customerId: o.customerId,
        items: o.items,
        total: o.total,
        status: o.status,
        priceGroup: o.priceGroup
      })),
      ...filteredPOS.map(t => ({
        id: t.id,
        type: 'pos' as const,
        date: t.date,
        customerName: t.customerName,
        customerId: t.customerId,
        items: t.items,
        total: t.total,
        status: 'completed',
        priceGroup: 'retailer' as const
      }))
    ];

    // Filter by period
    if (filterPeriod !== 'all') {
      const now = new Date();
      const daysBack = filterPeriod === 'week' ? 7 : 30;
      const cutoffDate = new Date(now.getTime() - daysBack * 24 * 60 * 60 * 1000);

      return orderList.filter(o => {
        const [day, month, year] = o.date.split('/');
        const orderDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        return orderDate >= cutoffDate;
      });
    }

    return orderList;
  }, [orders, posTransactions, company, customerId, filterPeriod]);

  // Sort by date (most recent first)
  const sortedOrders = useMemo(() => {
    return [...allOrders].sort((a, b) => {
      const [dayA, monthA, yearA] = a.date.split('/');
      const [dayB, monthB, yearB] = b.date.split('/');
      const dateA = new Date(parseInt(yearA), parseInt(monthA) - 1, parseInt(dayA));
      const dateB = new Date(parseInt(yearB), parseInt(monthB) - 1, parseInt(dayB));
      return dateB.getTime() - dateA.getTime();
    });
  }, [allOrders]);

  // Filter by search
  const filteredOrders = useMemo(() => {
    if (!searchQuery) return sortedOrders;
    
    const query = searchQuery.toLowerCase();
    return sortedOrders.filter(o => 
      o.customerName.toLowerCase().includes(query) ||
      o.items.some(item => item.productName.toLowerCase().includes(query))
    );
  }, [sortedOrders, searchQuery]);

  // Find frequently reordered items
  const frequentItems = useMemo(() => {
    const itemCounts: Record<string, { 
      productId: string;
      productName: string;
      count: number;
      totalQty: number;
      avgQty: number;
      lastOrdered: string;
    }> = {};

    allOrders.forEach(order => {
      order.items.forEach(item => {
        if (!itemCounts[item.productId]) {
          itemCounts[item.productId] = {
            productId: item.productId,
            productName: item.productName,
            count: 0,
            totalQty: 0,
            avgQty: 0,
            lastOrdered: order.date
          };
        }
        itemCounts[item.productId].count += 1;
        itemCounts[item.productId].totalQty += item.quantity;
        
        // Update last ordered if more recent
        const [dayNew, monthNew, yearNew] = order.date.split('/');
        const [dayOld, monthOld, yearOld] = itemCounts[item.productId].lastOrdered.split('/');
        const dateNew = new Date(parseInt(yearNew), parseInt(monthNew) - 1, parseInt(dayNew));
        const dateOld = new Date(parseInt(yearOld), parseInt(monthOld) - 1, parseInt(dayOld));
        
        if (dateNew > dateOld) {
          itemCounts[item.productId].lastOrdered = order.date;
        }
      });
    });

    // Calculate average
    Object.values(itemCounts).forEach(item => {
      item.avgQty = Math.round(item.totalQty / item.count);
    });

    return Object.values(itemCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [allOrders]);

  const handleReorder = (order: any) => {
    onReorder(order);
    toast.success('Order loaded for reordering!', {
      description: `${order.items.length} items added`
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <History className="size-6 text-indigo-600" />
          Quick Reorder
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Reorder from your order history in one click
        </p>
      </div>

      {/* Frequent Items */}
      {frequentItems.length > 0 && (
        <Card className="border-2 border-blue-100">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="size-5 text-blue-600" />
              Frequently Ordered Items
            </CardTitle>
            <CardDescription>Your most common products</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-5 gap-3">
              {frequentItems.slice(0, 5).map((item, index) => (
                <motion.div
                  key={item.productId}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 rounded-lg bg-white border-2 border-slate-200 hover:border-indigo-300 transition-all text-center"
                >
                  <Package className="size-8 text-indigo-600 mx-auto mb-2" />
                  <p className="font-medium text-sm mb-1 line-clamp-2">{item.productName}</p>
                  <Badge variant="outline" className="text-xs mb-2">
                    {item.count}× ordered
                  </Badge>
                  <p className="text-xs text-muted-foreground">
                    Avg: {item.avgQty} units
                  </p>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by customer or product name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={filterPeriod === 'week' ? 'default' : 'outline'}
            onClick={() => setFilterPeriod('week')}
            size="sm"
          >
            Last Week
          </Button>
          <Button
            variant={filterPeriod === 'month' ? 'default' : 'outline'}
            onClick={() => setFilterPeriod('month')}
            size="sm"
          >
            Last Month
          </Button>
          <Button
            variant={filterPeriod === 'all' ? 'default' : 'outline'}
            onClick={() => setFilterPeriod('all')}
            size="sm"
          >
            All Time
          </Button>
        </div>
      </div>

      {/* Order History */}
      <div>
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Clock className="size-4" />
          Recent Orders ({filteredOrders.length})
        </h3>

        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <History className="size-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground">
                {searchQuery ? 'No orders match your search' : 'No order history available'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredOrders.slice(0, 10).map((order, index) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.02 }}
                  layout
                >
                  <Card className="hover:shadow-md transition-all">
                    <CardContent className="py-4">
                      <div className="flex items-center gap-4">
                        {/* Order Icon */}
                        <div className={`size-12 rounded-full flex items-center justify-center ${
                          order.type === 'order' 
                            ? 'bg-indigo-100' 
                            : 'bg-emerald-100'
                        }`}>
                          {order.type === 'order' ? (
                            <ShoppingCart className="size-6 text-indigo-600" />
                          ) : (
                            <Zap className="size-6 text-emerald-600" />
                          )}
                        </div>

                        {/* Order Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold">{order.customerName}</h4>
                            <Badge variant="outline" className="text-xs">
                              {order.type === 'order' ? 'Order' : 'POS'}
                            </Badge>
                            {order.type === 'order' && (
                              <Badge 
                                variant="outline" 
                                className={`text-xs ${
                                  order.status === 'delivered' ? 'bg-emerald-50 text-emerald-700' :
                                  order.status === 'pending' ? 'bg-amber-50 text-amber-700' :
                                  'bg-blue-50 text-blue-700'
                                }`}
                              >
                                {order.status}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="size-3" />
                              {order.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <Package className="size-3" />
                              {order.items.length} items
                            </span>
                            <span className="font-semibold text-indigo-600">
                              PKR {order.total.toLocaleString()}
                            </span>
                          </div>
                          
                          {/* Items Preview */}
                          <div className="mt-2 flex flex-wrap gap-1">
                            {order.items.slice(0, 3).map(item => (
                              <Badge key={item.productId} variant="outline" className="text-xs">
                                {item.productName} ({item.quantity})
                              </Badge>
                            ))}
                            {order.items.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{order.items.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Reorder Button */}
                        <Button onClick={() => handleReorder(order)}>
                          <Repeat className="size-4 mr-2" />
                          Reorder
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
