import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import {
  MapPin,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Plus,
  Users,
  AlertTriangle,
  ChevronRight,
  Calendar
} from 'lucide-react';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  name: string;
  routes?: string[];
}

interface OrderBookerHomeProps {
  user: User;
  company: Company;
}

const ROUTES_DATA = [
  { id: 'RT-001', name: 'Saddar Route', shops: 24, visited: 18, value: 125400 },
  { id: 'RT-002', name: 'Gulshan Route', shops: 19, visited: 12, value: 89200 },
];

export function OrderBookerHome({ user, company }: OrderBookerHomeProps) {
  const getCurrentDate = () => {
    return new Date().toLocaleDateString('en-GB', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long',
      timeZone: 'Asia/Karachi' 
    });
  };

  return (
    <div className="p-4 space-y-4">
      {/* Date */}
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Calendar className="size-4" />
        <span>{getCurrentDate()}</span>
      </div>

      {/* Today's Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-gray-600 mb-1">
              <ShoppingCart className="size-4" />
              <span className="text-sm">Orders</span>
            </div>
            <p className="text-2xl">12</p>
            <p className="text-xs text-green-600 mt-1">+3 from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-gray-600 mb-1">
              <DollarSign className="size-4" />
              <span className="text-sm">Value</span>
            </div>
            <p className="text-2xl">PKR 214K</p>
            <p className="text-xs text-green-600 mt-1">+15.2%</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-gray-600 mb-1">
              <Users className="size-4" />
              <span className="text-sm">Shops</span>
            </div>
            <p className="text-2xl">30</p>
            <p className="text-xs text-gray-600 mt-1">visited today</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-gray-600 mb-1">
              <TrendingUp className="size-4" />
              <span className="text-sm">Avg Order</span>
            </div>
            <p className="text-2xl">PKR 17.8K</p>
            <p className="text-xs text-gray-600 mt-1">per order</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button className={`w-full ${company === 'al_noor' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}`}>
            <Plus className="size-4 mr-2" />
            Create New Order
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <MapPin className="size-4 mr-2" />
            Start Route Visit
          </Button>
        </CardContent>
      </Card>

      {/* Today's Routes */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Today's Routes</CardTitle>
            <Badge variant="outline">{ROUTES_DATA.length} routes</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {ROUTES_DATA.filter(r => user.routes?.includes(r.id)).map(route => (
            <div key={route.id} className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm">
                    <Badge variant="outline" className="mr-2">{route.id}</Badge>
                    {route.name}
                  </p>
                </div>
                <ChevronRight className="size-5 text-gray-400" />
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <p className="text-gray-600">Shops</p>
                  <p>{route.shops}</p>
                </div>
                <div>
                  <p className="text-gray-600">Visited</p>
                  <p className="text-green-600">{route.visited}/{route.shops}</p>
                </div>
                <div>
                  <p className="text-gray-600">Value</p>
                  <p>PKR {(route.value / 1000).toFixed(0)}K</p>
                </div>
              </div>
              <div className="mt-2">
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${company === 'al_noor' ? 'bg-blue-600' : 'bg-green-600'}`}
                    style={{ width: `${(route.visited / route.shops) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Alerts */}
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="pt-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="size-5 text-amber-600 mt-0.5" />
            <div>
              <p className="text-sm">Order Edit Cut-off</p>
              <p className="text-xs text-gray-600 mt-1">
                Orders can only be edited until end of business day. Back-dating is not allowed.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
