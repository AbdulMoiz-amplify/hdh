import { useState } from 'react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Avatar, AvatarFallback } from '../../ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import {
  Home,
  ShoppingCart,
  Users,
  Package,
  User,
  MapPin,
  DollarSign,
  TrendingUp,
  Plus,
  Search,
  LogOut,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';
import { OrderBookerHome } from './OrderBookerHome';
import { OrderBookerOrders } from './OrderBookerOrders';
import { OrderBookerCustomers } from './OrderBookerCustomers';
import { OrderBookerProducts } from './OrderBookerProducts';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  name: string;
  username: string;
  role: 'order_booker';
  companies: Company[];
  routes?: string[];
}

interface OrderBookerMobileProps {
  user: User;
  company: Company;
  onCompanyChange: (company: Company) => void;
  onLogout: () => void;
}

type Tab = 'home' | 'orders' | 'customers' | 'products' | 'profile';

export function OrderBookerMobile({ user, company, onCompanyChange, onLogout }: OrderBookerMobileProps) {
  const [activeTab, setActiveTab] = useState<Tab>('home');

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <OrderBookerHome user={user} company={company} />;
      case 'orders':
        return <OrderBookerOrders user={user} company={company} />;
      case 'customers':
        return <OrderBookerCustomers user={user} company={company} />;
      case 'products':
        return <OrderBookerProducts user={user} company={company} />;
      case 'profile':
        return (
          <div className="p-4 space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="size-16">
                    <AvatarFallback className="bg-green-600 text-white text-xl">
                      {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle>{user.name}</CardTitle>
                    <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 mt-1">
                      Order Booker
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Assigned Routes</p>
                  <div className="flex gap-2 mt-1">
                    {user.routes?.map(route => (
                      <Badge key={route} variant="outline">{route}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Company Access</p>
                  <div className="flex gap-2 mt-1">
                    {user.companies.map(comp => (
                      <Badge 
                        key={comp}
                        className={comp === 'al_noor' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}
                      >
                        {comp === 'al_noor' ? 'Al Noor' : 'Falak'}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <User className="size-4 mr-2" />
                  Edit Profile
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Package className="size-4 mr-2" />
                  Change Password
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start text-red-600 hover:text-red-700"
                  onClick={onLogout}
                >
                  <LogOut className="size-4 mr-2" />
                  Logout
                </Button>
              </CardContent>
            </Card>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Modern Top Bar with Gradient */}
      <div className={`p-5 ${company === 'al_noor' ? 'bg-gradient-to-r from-indigo-600 to-purple-600' : 'bg-gradient-to-r from-emerald-600 to-teal-600'} text-white shadow-xl`}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-xl">DMS - Order Booker</h1>
            <p className="text-sm opacity-90">
              {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}
            </p>
          </div>
          {user.companies.length > 1 && (
            <Button
              size="sm"
              variant="secondary"
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              onClick={() => onCompanyChange(company === 'al_noor' ? 'falak' : 'al_noor')}
            >
              Switch
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-20">
        {renderContent()}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 safe-area-bottom">
        <div className="flex justify-around">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'home' 
                ? company === 'al_noor' ? 'text-blue-600 bg-blue-50' : 'text-green-600 bg-green-50'
                : 'text-gray-600'
            }`}
          >
            <Home className="size-5" />
            <span className="text-xs">Home</span>
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'orders'
                ? company === 'al_noor' ? 'text-blue-600 bg-blue-50' : 'text-green-600 bg-green-50'
                : 'text-gray-600'
            }`}
          >
            <ShoppingCart className="size-5" />
            <span className="text-xs">Orders</span>
          </button>
          <button
            onClick={() => setActiveTab('customers')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'customers'
                ? company === 'al_noor' ? 'text-blue-600 bg-blue-50' : 'text-green-600 bg-green-50'
                : 'text-gray-600'
            }`}
          >
            <Users className="size-5" />
            <span className="text-xs">Customers</span>
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'products'
                ? company === 'al_noor' ? 'text-blue-600 bg-blue-50' : 'text-green-600 bg-green-50'
                : 'text-gray-600'
            }`}
          >
            <Package className="size-5" />
            <span className="text-xs">Products</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'profile'
                ? company === 'al_noor' ? 'text-blue-600 bg-blue-50' : 'text-green-600 bg-green-50'
                : 'text-gray-600'
            }`}
          >
            <User className="size-5" />
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </div>
    </div>
  );
}