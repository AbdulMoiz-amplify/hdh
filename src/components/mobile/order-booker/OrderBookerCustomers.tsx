import { useState } from 'react';
import { Card, CardContent } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { Search, Filter, MapPin, DollarSign, AlertCircle, ChevronRight } from 'lucide-react';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
}

interface OrderBookerCustomersProps {
  user: User;
  company: Company;
}

const CUSTOMERS_DATA = [
  { id: 'SH-001', name: 'Zahid Traders', route: 'RT-001', city: 'Karachi', creditLimit: 500000, outstanding: 245000, status: 'active' },
  { id: 'SH-002', name: 'Ahmed Store', route: 'RT-001', city: 'Karachi', creditLimit: 300000, outstanding: 289000, status: 'near_limit' },
  { id: 'SH-003', name: 'Bilal Mart', route: 'RT-002', city: 'Karachi', creditLimit: 400000, outstanding: 425000, status: 'over_limit' },
  { id: 'SH-004', name: 'Khan Traders', route: 'RT-001', city: 'Karachi', creditLimit: 600000, outstanding: 180000, status: 'active' },
  { id: 'SH-005', name: 'City Store', route: 'RT-002', city: 'Karachi', creditLimit: 350000, outstanding: 125000, status: 'active' },
];

export function OrderBookerCustomers({ user, company }: OrderBookerCustomersProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const getStatusBadge = (status: string, outstanding: number, limit: number) => {
    if (status === 'over_limit' || outstanding > limit) {
      return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">Over Limit</Badge>;
    }
    if (outstanding > limit * 0.8) {
      return <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">Near Limit</Badge>;
    }
    return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">Active</Badge>;
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
          <Input
            placeholder="Search customers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" size="icon">
          <Filter className="size-4" />
        </Button>
      </div>

      {/* Customers List */}
      <div className="space-y-3">
        <h2 className="text-sm text-gray-600">My Customers</h2>
        {CUSTOMERS_DATA.map(customer => (
          <Card key={customer.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p>{customer.name}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <MapPin className="size-3" />
                    {customer.city} • {customer.route}
                  </p>
                </div>
                {getStatusBadge(customer.status, customer.outstanding, customer.creditLimit)}
              </div>

              <div className="grid grid-cols-2 gap-3 p-2 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-xs text-gray-600">Outstanding</p>
                  <p className="text-sm">PKR {(customer.outstanding / 1000).toFixed(0)}K</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Credit Limit</p>
                  <p className="text-sm">PKR {(customer.creditLimit / 1000).toFixed(0)}K</p>
                </div>
              </div>

              <div className="mt-2">
                <p className="text-xs text-gray-600 mb-1">Available Credit</p>
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${
                      customer.outstanding > customer.creditLimit ? 'bg-red-500' :
                      customer.outstanding > customer.creditLimit * 0.8 ? 'bg-amber-500' :
                      company === 'al_noor' ? 'bg-blue-600' : 'bg-green-600'
                    }`}
                    style={{ width: `${Math.min((customer.outstanding / customer.creditLimit) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end mt-3 pt-3 border-t">
                <Button variant="ghost" size="sm" className="text-xs">
                  View Details
                  <ChevronRight className="size-3 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
