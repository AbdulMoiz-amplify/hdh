import { useState, useEffect, lazy, Suspense } from 'react';
import { Toaster } from './components/ui/sonner';
import { LoginScreen } from './components/auth/LoginScreen';
import { DataStoreProvider } from './lib/data-store';
import { IntegrationInitializer } from './components/IntegrationInitializer';

// ============================================================================
// PERFORMANCE OPTIMIZATION: Lazy Load Components
// Only load components when they're needed, reducing initial bundle size
// ============================================================================

// Layouts (needed early)
import { DesktopLayout } from './components/layouts/DesktopLayout';

// Mobile roles (lazy load - only for specific users)
const OrderBookerMobile = lazy(() => import('./components/mobile/order-booker/OrderBookerIntegrated').then(m => ({ default: m.OrderBookerIntegrated })));
const DeliveryBoyMobile = lazy(() => import('./components/mobile/delivery-boy/DeliveryBoyIntegrated').then(m => ({ default: m.DeliveryBoyIntegrated })));

// Desktop modules (lazy load - only when accessed)
const Dashboard = lazy(() => import('./components/dashboard/DashboardIntegrated').then(m => ({ default: m.DashboardIntegrated })));
const MasterData = lazy(() => import('./components/master-data/MasterDataIntegrated').then(m => ({ default: m.MasterDataIntegrated })));
const Inventory = lazy(() => import('./components/inventory/InventoryIntegrated').then(m => ({ default: m.InventoryIntegrated })));
const Orders = lazy(() => import('./components/orders/OrdersIntegrated').then(m => ({ default: m.OrdersIntegrated })));
const Shipment = lazy(() => import('./components/shipment/ShipmentIntegrated').then(m => ({ default: m.ShipmentIntegrated })));
const POS = lazy(() => import('./components/pos/POSIntegrated').then(m => ({ default: m.POSIntegrated })));
const Invoicing = lazy(() => import('./components/invoicing/InvoicingIntegrated').then(m => ({ default: m.InvoicingIntegrated })));
const Accounts = lazy(() => import('./components/accounts/AccountsIntegrated').then(m => ({ default: m.AccountsIntegrated })));
const Reports = lazy(() => import('./components/reports/Reports').then(m => ({ default: m.Reports })));
const Notifications = lazy(() => import('./components/notifications/NotificationsIntegrated').then(m => ({ default: m.NotificationsIntegrated })));
const Promotions = lazy(() => import('./components/promotions/PromotionsIntegrated').then(m => ({ default: m.PromotionsIntegrated })));
const PrintingDemo = lazy(() => import('./components/printing/PrintingDemo').then(m => ({ default: m.PrintingDemo })));
const UserManagement = lazy(() => import('./components/user-management/UserManagement').then(m => ({ default: m.UserManagement })));
const AuditLog = lazy(() => import('./components/audit/AuditLog').then(m => ({ default: m.AuditLog })));
const Settings = lazy(() => import('./components/settings/Settings').then(m => ({ default: m.Settings })));
const Profile = lazy(() => import('./components/profile/Profile').then(m => ({ default: m.Profile })));

// Loading fallback component
const LoadingFallback = () => (
  <div className="h-screen w-full flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-emerald-50">
    <div className="text-center space-y-4">
      <div className="size-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
      <p className="text-muted-foreground">Loading module...</p>
    </div>
  </div>
);

type UserRole = 'admin' | 'executive' | 'order_booker' | 'delivery_boy' | 'shopkeeper' | 'finance';
type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  companies: Company[];
  routes?: string[];
  email?: string;
  phone?: string;
  branch?: string;
  warehouse?: string;
  department?: string;
  joinDate?: string;
  lastLogin?: string;
}

type Module = 'dashboard' | 'master-data' | 'inventory' | 'orders' | 'shipment' | 'pos' | 'invoicing' | 'accounts' | 'reports' | 'notifications' | 'promotions' | 'printing' | 'user-management' | 'audit' | 'settings' | 'profile';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentModule, setCurrentModule] = useState<Module>('dashboard');
  const [selectedCompany, setSelectedCompany] = useState<Company>('al_noor');

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    setSelectedCompany(user.companies[0]);
    // Set default module based on role
    if (user.role === 'shopkeeper') {
      setCurrentModule('pos');
    } else if (user.role === 'finance') {
      setCurrentModule('accounts');
    } else {
      setCurrentModule('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    setCurrentModule('dashboard');
  };

  if (!isAuthenticated || !currentUser) {
    return (
      <DataStoreProvider>
        <Toaster position="top-right" richColors />
        <LoginScreen onLogin={handleLogin} />
      </DataStoreProvider>
    );
  }

  // Mobile-only roles
  if (currentUser.role === 'order_booker') {
    return (
      <DataStoreProvider>
        <Toaster position="top-right" richColors />
        <Suspense fallback={<LoadingFallback />}>
          <OrderBookerMobile
            user={currentUser}
            company={selectedCompany}
            onCompanyChange={setSelectedCompany}
            onLogout={handleLogout}
          />
        </Suspense>
      </DataStoreProvider>
    );
  }

  if (currentUser.role === 'delivery_boy') {
    return (
      <DataStoreProvider>
        <Toaster position="top-right" richColors />
        <Suspense fallback={<LoadingFallback />}>
          <DeliveryBoyMobile
            user={currentUser}
            company={selectedCompany}
            onCompanyChange={setSelectedCompany}
            onLogout={handleLogout}
          />
        </Suspense>
      </DataStoreProvider>
    );
  }

  // Desktop roles (including shopkeeper)
  const renderModule = () => {
    switch (currentModule) {
      case 'dashboard':
        return <Suspense fallback={<LoadingFallback />}><Dashboard user={currentUser} company={selectedCompany} /></Suspense>;
      case 'master-data':
        return <Suspense fallback={<LoadingFallback />}><MasterData user={currentUser} company={selectedCompany} /></Suspense>;
      case 'inventory':
        return <Suspense fallback={<LoadingFallback />}><Inventory user={currentUser} company={selectedCompany} /></Suspense>;
      case 'orders':
        return <Suspense fallback={<LoadingFallback />}><Orders user={currentUser} company={selectedCompany} /></Suspense>;
      case 'shipment':
        return <Suspense fallback={<LoadingFallback />}><Shipment user={currentUser} company={selectedCompany} /></Suspense>;
      case 'pos':
        return <Suspense fallback={<LoadingFallback />}><POS user={currentUser} company={selectedCompany} /></Suspense>;
      case 'invoicing':
        return <Suspense fallback={<LoadingFallback />}><Invoicing user={currentUser} company={selectedCompany} /></Suspense>;
      case 'accounts':
        return <Suspense fallback={<LoadingFallback />}><Accounts user={currentUser} company={selectedCompany} /></Suspense>;
      case 'reports':
        return <Suspense fallback={<LoadingFallback />}><Reports user={currentUser} company={selectedCompany} /></Suspense>;
      case 'notifications':
        return <Suspense fallback={<LoadingFallback />}><Notifications user={currentUser} company={selectedCompany} /></Suspense>;
      case 'promotions':
        return <Suspense fallback={<LoadingFallback />}><Promotions user={currentUser} company={selectedCompany} /></Suspense>;
      case 'printing':
        return <Suspense fallback={<LoadingFallback />}><PrintingDemo user={currentUser} company={selectedCompany} /></Suspense>;
      case 'user-management':
        return <Suspense fallback={<LoadingFallback />}><UserManagement user={currentUser} /></Suspense>;
      case 'audit':
        return <Suspense fallback={<LoadingFallback />}><AuditLog user={currentUser} /></Suspense>;
      case 'settings':
        return <Suspense fallback={<LoadingFallback />}><Settings user={currentUser} company={selectedCompany} /></Suspense>;
      case 'profile':
        return <Suspense fallback={<LoadingFallback />}><Profile user={currentUser} company={selectedCompany} onLogout={handleLogout} /></Suspense>;
      default:
        return <Suspense fallback={<LoadingFallback />}><Dashboard user={currentUser} company={selectedCompany} /></Suspense>;
    }
  };

  return (
    <DataStoreProvider>
      <IntegrationInitializer />
      <Toaster position="top-right" richColors />
      <DesktopLayout
        user={currentUser}
        currentModule={currentModule}
        selectedCompany={selectedCompany}
        onModuleChange={setCurrentModule}
        onCompanyChange={setSelectedCompany}
        onLogout={handleLogout}
      >
        {renderModule()}
      </DesktopLayout>
    </DataStoreProvider>
  );
}