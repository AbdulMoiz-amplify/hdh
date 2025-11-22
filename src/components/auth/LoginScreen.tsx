import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Alert, AlertDescription } from '../ui/alert';
import { Building2, Lock, User, AlertCircle, Layers, ArrowRight } from 'lucide-react';

type UserRole = 'admin' | 'executive' | 'order_booker' | 'delivery_boy' | 'shopkeeper' | 'finance';
type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  companies: Company[];
  routes?: string[];
}

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

const DEMO_USERS: Record<string, User> = {
  admin: {
    id: '1',
    name: 'Muhammad Ahmed',
    username: 'admin',
    role: 'admin',
    companies: ['al_noor', 'falak']
  },
  executive: {
    id: '2',
    name: 'Ali Hassan',
    username: 'executive',
    role: 'executive',
    companies: ['al_noor']
  },
  orderbooker: {
    id: '3',
    name: 'Bilal Khan',
    username: 'orderbooker',
    role: 'order_booker',
    companies: ['al_noor'],
    routes: ['RT-001', 'RT-002']
  },
  deliveryboy: {
    id: '4',
    name: 'Imran Malik',
    username: 'deliveryboy',
    role: 'delivery_boy',
    companies: ['al_noor'],
    routes: ['RT-001']
  },
  shopkeeper: {
    id: '5',
    name: 'Ahmed Khan',
    username: 'shopkeeper',
    role: 'shopkeeper',
    companies: ['al_noor']
  },
  finance: {
    id: '6',
    name: 'Fatima Siddiqui',
    username: 'finance',
    role: 'finance',
    companies: ['al_noor', 'falak']
  }
};

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const user = DEMO_USERS[username.toLowerCase()];
    if (user) {
      onLogin(user);
    } else {
      setError('Invalid username. Please try: admin, executive, orderbooker, deliveryboy, shopkeeper, or finance');
    }
  };

  const handleQuickLogin = (username: string) => {
    const user = DEMO_USERS[username];
    if (user) {
      onLogin(user);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-indigo-50 via-white to-emerald-50 flex items-center justify-center p-4 overflow-auto">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center py-8">
        {/* Left Side - Branding */}
        <div className="hidden lg:block space-y-8">
          <div className="flex items-center gap-4">
            <div className="size-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/30">
              <Layers className="size-9 text-white" />
            </div>
            <div>
              <h1 className="text-5xl tracking-tight">DMS</h1>
              <p className="text-muted-foreground text-lg">Distribution Management System</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="p-6 bg-white rounded-2xl shadow-lg border border-border">
              <div className="flex items-center gap-3 mb-3">
                <div className="size-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <Building2 className="size-5 text-indigo-600" />
                </div>
                <h3>Multi-Company Support</h3>
              </div>
              <p className="text-sm text-muted-foreground">Manage Al Noor Traders and Falak Traders from one unified platform</p>
            </div>

            <div className="p-6 bg-white rounded-2xl shadow-lg border border-border">
              <div className="flex items-center gap-3 mb-3">
                <div className="size-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <User className="size-5 text-emerald-600" />
                </div>
                <h3>Role-Based Access</h3>
              </div>
              <p className="text-sm text-muted-foreground">Complete RBAC with distinct permissions for each user role</p>
            </div>

            <div className="p-6 bg-white rounded-2xl shadow-lg border border-border">
              <div className="flex items-center gap-3 mb-3">
                <div className="size-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Lock className="size-5 text-purple-600" />
                </div>
                <h3>Pakistan-Specific Features</h3>
              </div>
              <p className="text-sm text-muted-foreground">PKR currency, DD/MM/YYYY dates, WhatsApp integration, and more</p>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full max-w-md mx-auto">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="size-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-xl shadow-indigo-500/30">
              <Layers className="size-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl tracking-tight">DMS</h1>
              <p className="text-xs text-muted-foreground">Distribution Management</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl p-8 border border-border">
            <div className="mb-8">
              <h2 className="text-3xl mb-2">Welcome Back</h2>
              <p className="text-muted-foreground">Sign in to your DMS account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-10 h-11"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 h-11"
                  />
                </div>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full h-11 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/30">
                Sign In
                <ArrowRight className="size-4 ml-2" />
              </Button>
            </form>

            <div className="mt-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-muted-foreground">Quick Login (Demo)</span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleQuickLogin('admin')}
                  className="h-10 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200"
                >
                  Admin
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleQuickLogin('executive')}
                  className="h-10 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200"
                >
                  Executive
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleQuickLogin('orderbooker')}
                  className="h-10 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200"
                >
                  Order Booker
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleQuickLogin('deliveryboy')}
                  className="h-10 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-200"
                >
                  Delivery Boy
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleQuickLogin('shopkeeper')}
                  className="h-10 hover:bg-slate-50 hover:text-slate-700 hover:border-slate-200"
                >
                  Shopkeeper
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleQuickLogin('finance')}
                  className="h-10 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200"
                >
                  Finance
                </Button>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            © 2024 DMS - Distribution Management System. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}