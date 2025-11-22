import { useState } from 'react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Avatar, AvatarFallback } from '../../ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';
import {
  Home,
  ShoppingCart,
  Package,
  DollarSign,
  User,
  LogOut,
  Plus,
  FileText,
  Calendar,
  AlertCircle,
  ChevronRight,
  Search,
  CreditCard,
  Minus,
  Trash2,
  Receipt
} from 'lucide-react';
import { ShopkeeperPOS } from './ShopkeeperPOS';

interface User {
  id: string;
  role: string;
  name: string;
  username: string;
}

interface ShopkeeperMobileProps {
  user: User;
  onLogout: () => void;
}

type Tab = 'home' | 'pos' | 'orders' | 'balance' | 'profile';

export function ShopkeeperMobile({ user, onLogout }: ShopkeeperMobileProps) {
  const [activeTab, setActiveTab] = useState<Tab>('home');

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="p-4 space-y-4">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="size-4" />
              <span>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Karachi' })}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 text-blue-600 mb-1">
                    <DollarSign className="size-4" />
                    <span className="text-sm">Outstanding</span>
                  </div>
                  <p className="text-2xl text-blue-900">PKR 245K</p>
                </CardContent>
              </Card>

              <Card className="border-green-200 bg-green-50">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 text-green-600 mb-1">
                    <DollarSign className="size-4" />
                    <span className="text-sm">Credit Limit</span>
                  </div>
                  <p className="text-2xl text-green-900">PKR 500K</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="size-5 text-amber-600" />
                  <div className="flex-1">
                    <p className="text-sm">Available Credit</p>
                    <p className="text-xs text-gray-600 mt-0.5">PKR 255,000 available</p>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600" style={{ width: '49%' }} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button className="w-full bg-blue-600 hover:bg-blue-700">
              <Plus className="size-4 mr-2" />
              Place New Order
            </Button>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Recent Orders</CardTitle>
                  <Badge variant="outline">{ORDERS_DATA.length} orders</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {ORDERS_DATA.map(order => (
                  <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm">{order.id}</p>
                      <p className="text-xs text-gray-500">{order.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">PKR {order.amount.toLocaleString()}</p>
                      <Badge 
                        variant="outline" 
                        className={
                          order.status === 'pending' ? 'bg-amber-100 text-amber-800 border-amber-200 text-xs' :
                          order.status === 'delivered' ? 'bg-green-100 text-green-800 border-green-200 text-xs' :
                          'bg-blue-100 text-blue-800 border-blue-200 text-xs'
                        }
                      >
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        );
      case 'pos':
        return <ShopkeeperPOS />;
      case 'orders':
        return (
          <div className="p-4 space-y-4">
            <h2>My Orders</h2>
            <Button className="w-full bg-blue-600 hover:bg-blue-700">
              <Plus className="size-4 mr-2" />
              Place New Order
            </Button>
            <div className="space-y-3">
              {ORDERS_DATA.map(order => (
                <Card key={order.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm">{order.id}</p>
                        <p className="text-xs text-gray-500 mt-1">{order.date}</p>
                        <p className="text-sm mt-2">PKR {order.amount.toLocaleString()}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge 
                          variant="outline" 
                          className={
                            order.status === 'pending' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                            order.status === 'delivered' ? 'bg-green-100 text-green-800 border-green-200' :
                            'bg-blue-100 text-blue-800 border-blue-200'
                          }
                        >
                          {order.status}
                        </Badge>
                        <ChevronRight className="size-4 text-gray-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      case 'balance':
        return (
          <div className="p-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Account Balance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Outstanding Balance</p>
                  <p className="text-3xl">PKR 245,000</p>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Credit Limit</p>
                    <p>PKR 500,000</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Available</p>
                    <p className="text-green-600">PKR 255,000</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Pending Invoices</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {INVOICES_DATA.filter(inv => inv.status === 'unpaid').map(invoice => (
                  <div key={invoice.id} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm">{invoice.id}</p>
                      <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200 text-xs">
                        Unpaid
                      </Badge>
                    </div>
                    <p className="text-sm">PKR {invoice.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-600 mt-1">Due: {invoice.dueDate}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        );
      case 'profile':
        return (
          <div className="p-4 space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="size-16">
                    <AvatarFallback className="bg-gray-600 text-white text-xl">
                      {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle>{user.name}</CardTitle>
                    <Badge variant="outline" className="bg-slate-100 text-slate-700 border-slate-200 mt-1">
                      Mart Manager
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <User className="size-4 mr-2" />
                  Edit Profile
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="size-4 mr-2" />
                  View Ledger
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
    <div className="flex flex-col h-screen bg-gray-50">
      {activeTab === 'pos' ? (
        <ShopkeeperPOS />
      ) : (
        <>
          <div className="p-4 bg-gray-700 text-white">
            <h1 className="text-lg">DMS - Shop Portal</h1>
            <p className="text-sm opacity-90">{user.name}</p>
          </div>

          <div className="flex-1 overflow-y-auto pb-20">
            {renderContent()}
          </div>

          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2">
            <div className="flex justify-around">
              {[
                { id: 'home', label: 'Home', icon: Home },
                { id: 'pos', label: 'POS', icon: CreditCard },
                { id: 'orders', label: 'Orders', icon: Package },
                { id: 'balance', label: 'Balance', icon: DollarSign },
                { id: 'profile', label: 'Profile', icon: User },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                    activeTab === tab.id ? 'text-gray-700 bg-gray-100' : 'text-gray-600'
                  }`}
                >
                  <tab.icon className="size-5" />
                  <span className="text-xs">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}