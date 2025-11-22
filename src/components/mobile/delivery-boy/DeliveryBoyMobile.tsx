import { useState } from 'react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Avatar, AvatarFallback } from '../../ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import {
  Home,
  Truck,
  DollarSign,
  BarChart3,
  User,
  LogOut,
  Package,
  CheckCircle,
  XCircle,
  Calendar,
  MapPin,
  ChevronRight
} from 'lucide-react';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  name: string;
  username: string;
  role: 'delivery_boy';
  companies: Company[];
  routes?: string[];
}

interface DeliveryBoyMobileProps {
  user: User;
  company: Company;
  onCompanyChange: (company: Company) => void;
  onLogout: () => void;
}

type Tab = 'home' | 'deliveries' | 'collections' | 'summary' | 'profile';

const DELIVERIES_DATA = [
  { id: 'DEL-001', shop: 'City Mart', route: 'RT-001', amount: 45230, status: 'pending', address: 'Saddar, Karachi' },
  { id: 'DEL-002', shop: 'Ahmed Store', route: 'RT-001', amount: 28900, status: 'delivered', address: 'Saddar, Karachi' },
  { id: 'DEL-003', shop: 'Bilal Mart', route: 'RT-002', amount: 67800, status: 'pending', address: 'Gulshan, Karachi' },
];

export function DeliveryBoyMobile({ user, company, onCompanyChange, onLogout }: DeliveryBoyMobileProps) {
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
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 text-gray-600 mb-1">
                    <Package className="size-4" />
                    <span className="text-sm">Deliveries</span>
                  </div>
                  <p className="text-2xl">18</p>
                  <p className="text-xs text-green-600 mt-1">12 completed</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 text-gray-600 mb-1">
                    <DollarSign className="size-4" />
                    <span className="text-sm">Collections</span>
                  </div>
                  <p className="text-2xl">PKR 284K</p>
                  <p className="text-xs text-gray-600 mt-1">collected</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Today's Deliveries</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {DELIVERIES_DATA.map(delivery => (
                  <div key={delivery.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-sm">{delivery.shop}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                          <MapPin className="size-3" />
                          {delivery.address}
                        </p>
                      </div>
                      <Badge 
                        variant="outline"
                        className={delivery.status === 'delivered' 
                          ? 'bg-green-100 text-green-800 border-green-200' 
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                        }
                      >
                        {delivery.status === 'delivered' ? 'Delivered' : 'Pending'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm">PKR {delivery.amount.toLocaleString()}</p>
                      <ChevronRight className="size-4 text-gray-400" />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        );
      case 'deliveries':
        return (
          <div className="p-4 space-y-4">
            <h2>All Deliveries</h2>
            <div className="space-y-3">
              {DELIVERIES_DATA.map(delivery => (
                <Card key={delivery.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-sm">{delivery.shop}</p>
                        <p className="text-xs text-gray-500">{delivery.address}</p>
                      </div>
                      <Badge 
                        variant="outline"
                        className={delivery.status === 'delivered' 
                          ? 'bg-green-100 text-green-800 border-green-200' 
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                        }
                      >
                        {delivery.status === 'delivered' ? 'Delivered' : 'Pending'}
                      </Badge>
                    </div>
                    <p className="text-sm">PKR {delivery.amount.toLocaleString()}</p>
                    {delivery.status === 'pending' && (
                      <div className="flex gap-2 mt-3">
                        <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700">
                          <CheckCircle className="size-4 mr-1" />
                          Delivered
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1 text-red-600">
                          <XCircle className="size-4 mr-1" />
                          Return
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      case 'collections':
        return (
          <div className="p-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Today's Collections</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl mb-4">PKR 284,300</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cash</span>
                    <span>PKR 145,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Bank Transfer</span>
                    <span>PKR 89,300</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Easypaisa</span>
                    <span>PKR 50,000</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case 'summary':
        return (
          <div className="p-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>End of Day Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Total Assigned</p>
                  <p className="text-2xl">18 deliveries</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <p className="text-gray-600">Delivered</p>
                    <p className="text-green-600">12</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Pending</p>
                    <p className="text-amber-600">6</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Returned</p>
                    <p className="text-red-600">0</p>
                  </div>
                </div>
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
                    <AvatarFallback className="bg-orange-600 text-white text-xl">
                      {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle>{user.name}</CardTitle>
                    <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-200 mt-1">
                      Delivery Boy
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <User className="size-4 mr-2" />
                  Edit Profile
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
      <div className={`p-4 ${company === 'al_noor' ? 'bg-blue-600' : 'bg-green-600'} text-white`}>
        <h1 className="text-lg">DMS - Delivery</h1>
        <p className="text-sm opacity-90">{company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}</p>
      </div>

      <div className="flex-1 overflow-y-auto pb-20">
        {renderContent()}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2">
        <div className="flex justify-around">
          {[
            { id: 'home', label: 'Home', icon: Home },
            { id: 'deliveries', label: 'Deliveries', icon: Truck },
            { id: 'collections', label: 'Collections', icon: DollarSign },
            { id: 'summary', label: 'Summary', icon: BarChart3 },
            { id: 'profile', label: 'Profile', icon: User },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                activeTab === tab.id 
                  ? company === 'al_noor' ? 'text-blue-600 bg-blue-50' : 'text-green-600 bg-green-50'
                  : 'text-gray-600'
              }`}
            >
              <tab.icon className="size-5" />
              <span className="text-xs">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}