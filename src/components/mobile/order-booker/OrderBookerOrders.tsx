import { useState } from 'react';
import { Card, CardContent } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { Search, Filter, Plus, ChevronRight, Calendar, DollarSign, User } from 'lucide-react';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  name: string;
}

interface OrderBookerOrdersProps {
  user: User;
  company: Company;
}

const ORDERS_DATA = [
  { id: 'SO-2547', date: '17/11/2024', customer: 'Zahid Traders', route: 'RT-001', amount: 45230, status: 'pending_approval' },
  { id: 'SO-2546', date: '17/11/2024', customer: 'Ahmed Store', route: 'RT-001', amount: 28900, status: 'approved' },
  { id: 'SO-2545', date: '17/11/2024', customer: 'Bilal Mart', route: 'RT-002', amount: 67800, status: 'dispatched' },
  { id: 'SO-2544', date: '16/11/2024', customer: 'Khan Traders', route: 'RT-001', amount: 32100, status: 'delivered' },
  { id: 'SO-2543', date: '16/11/2024', customer: 'City Store', route: 'RT-002', amount: 41200, status: 'invoiced' },
];

const STATUS_CONFIG = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-800 border-gray-200' },
  pending_approval: { label: 'Pending Approval', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  approved: { label: 'Approved', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  dispatched: { label: 'Dispatched', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800 border-green-200' },
  invoiced: { label: 'Invoiced', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
};

export function OrderBookerOrders({ user, company }: OrderBookerOrdersProps) {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
          <Input
            placeholder="Search orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" size="icon">
          <Filter className="size-4" />
        </Button>
      </div>

      {/* Create Order Button */}
      <Button className={`w-full ${company === 'al_noor' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}`}>
        <Plus className="size-4 mr-2" />
        Create New Order
      </Button>

      {/* Orders List */}
      <div className="space-y-3">
        <h2 className="text-sm text-gray-600">Recent Orders</h2>
        {ORDERS_DATA.map(order => (
          <Card key={order.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-sm">
                    <span className="text-gray-600">#{order.id}</span>
                  </p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <Calendar className="size-3" />
                    {order.date}
                  </p>
                </div>
                <Badge 
                  variant="outline" 
                  className={STATUS_CONFIG[order.status as keyof typeof STATUS_CONFIG].color}
                >
                  {STATUS_CONFIG[order.status as keyof typeof STATUS_CONFIG].label}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <User className="size-4 text-gray-400" />
                  <span>{order.customer}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="size-4 text-gray-400" />
                  <span>PKR {order.amount.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t">
                <Badge variant="outline" className="text-xs">
                  {order.route}
                </Badge>
                <ChevronRight className="size-4 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
