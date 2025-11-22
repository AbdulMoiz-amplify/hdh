import { useState, useEffect } from 'react';
import { MobileHeader } from './MobileHeader';
import { BottomNav } from './BottomNav';
import { useIsMobile, useNetworkStatus, hapticFeedback } from '../../lib/mobile-utils';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { 
  Settings, LogOut, Moon, Sun, Bell, 
  Building2, User, HelpCircle, Shield,
  Package, ShoppingCart, TrendingUp, FileText,
  Users, Truck, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface MobileLayoutProps {
  user: { id: string; role: string; name?: string };
  company: Company;
  currentModule: string;
  onModuleChange: (module: string) => void;
  onLogout: () => void;
  onCompanySwitch?: (company: Company) => void;
  children: React.ReactNode;
}

const MODULE_CONFIG: Record<string, { title: string; subtitle?: string; showSearch?: boolean }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Overview & Stats', showSearch: false },
  orders: { title: 'Orders', subtitle: 'Manage Orders', showSearch: true },
  inventory: { title: 'Inventory', subtitle: 'Stock Management', showSearch: true },
  pos: { title: 'POS', subtitle: 'Point of Sale', showSearch: false },
  delivery: { title: 'Delivery', subtitle: 'Track Deliveries', showSearch: true },
  reports: { title: 'Reports', subtitle: 'Analytics', showSearch: false },
  profile: { title: 'Profile', subtitle: 'Account Settings', showSearch: false }
};

export function MobileLayout({
  user,
  company,
  currentModule,
  onModuleChange,
  onLogout,
  onCompanySwitch,
  children
}: MobileLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationCount] = useState(3);
  const [darkMode, setDarkMode] = useState(false);
  
  const isMobile = useIsMobile();
  const { isOnline } = useNetworkStatus();

  const moduleConfig = MODULE_CONFIG[currentModule] || { title: 'DMS', subtitle: '' };

  const handleModuleChange = (module: string) => {
    hapticFeedback('light');
    onModuleChange(module);
    setMenuOpen(false);
  };

  const handleMenuOpen = () => {
    hapticFeedback('light');
    setMenuOpen(true);
  };

  const handleNotificationsOpen = () => {
    hapticFeedback('light');
    setNotificationsOpen(true);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    hapticFeedback('medium');
    toast.success(darkMode ? 'Light mode enabled' : 'Dark mode enabled');
  };

  const handleCompanySwitch = () => {
    const newCompany = company === 'al_noor' ? 'falak' : 'al_noor';
    onCompanySwitch?.(newCompany);
    hapticFeedback('medium');
    setMenuOpen(false);
    toast.success(`Switched to ${newCompany === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}`);
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: TrendingUp, roles: ['admin', 'executive', 'finance', 'order_booker', 'delivery_boy', 'shopkeeper'] },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, roles: ['admin', 'executive', 'order_booker'] },
    { id: 'inventory', label: 'Inventory', icon: Package, roles: ['admin', 'executive'] },
    { id: 'pos', label: 'POS', icon: Zap, roles: ['shopkeeper', 'admin', 'executive'] },
    { id: 'delivery', label: 'Delivery', icon: Truck, roles: ['delivery_boy', 'admin', 'executive'] },
    { id: 'customers', label: 'Customers', icon: Users, roles: ['admin', 'executive', 'order_booker'] },
    { id: 'reports', label: 'Reports', icon: FileText, roles: ['admin', 'executive', 'finance'] }
  ];

  const visibleMenuItems = menuItems.filter(item => item.roles.includes(user.role));

  // Show offline indicator
  useEffect(() => {
    if (!isOnline) {
      toast.error('You are offline', {
        description: 'Some features may be limited',
        duration: 5000
      });
    }
  }, [isOnline]);

  if (!isMobile) {
    // Return desktop layout if not mobile
    return <>{children}</>;
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-slate-50">
      {/* Mobile Header */}
      <MobileHeader
        title={moduleConfig.title}
        subtitle={moduleConfig.subtitle}
        company={company}
        userName={user.name}
        onMenuClick={handleMenuOpen}
        onNotificationsClick={handleNotificationsOpen}
        notificationCount={notificationCount}
        showSearch={moduleConfig.showSearch}
        onSearchClick={() => toast.info('Search feature coming soon!')}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentModule}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <BottomNav
        currentModule={currentModule}
        onModuleChange={handleModuleChange}
        userRole={user.role}
        company={company}
        notificationCount={notificationCount}
      />

      {/* Side Menu Drawer */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-80 p-0">
          <div className="flex flex-col h-full">
            {/* Menu Header */}
            <SheetHeader className="p-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="size-12 bg-white/20 rounded-full flex items-center justify-center">
                  <User className="size-6" />
                </div>
                <div>
                  <SheetTitle className="text-white">{user.name || 'User'}</SheetTitle>
                  <p className="text-xs opacity-90 capitalize">{user.role.replace('_', ' ')}</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCompanySwitch}
                className="bg-white/20 text-white border-white/30 hover:bg-white/30"
              >
                <Building2 className="size-4 mr-2" />
                Switch to {company === 'al_noor' ? 'Falak' : 'Al Noor'}
              </Button>
            </SheetHeader>

            {/* Menu Items */}
            <div className="flex-1 overflow-auto p-4">
              <div className="space-y-1">
                {visibleMenuItems.map((item, index) => {
                  const Icon = item.icon;
                  const isActive = currentModule === item.id;

                  return (
                    <motion.button
                      key={item.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                      onClick={() => handleModuleChange(item.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                        isActive 
                          ? 'bg-indigo-50 text-indigo-600 font-medium' 
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="size-5" />
                      <span>{item.label}</span>
                      {isActive && (
                        <Badge variant="outline" className="ml-auto bg-indigo-100 text-indigo-700 border-indigo-200">
                          Active
                        </Badge>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              <Separator className="my-4" />

              {/* Settings & Options */}
              <div className="space-y-1">
                <button
                  onClick={toggleDarkMode}
                  className="w-full flex items-center gap-3 p-3 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  {darkMode ? <Sun className="size-5" /> : <Moon className="size-5" />}
                  <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
                </button>

                <button className="w-full flex items-center gap-3 p-3 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors">
                  <Settings className="size-5" />
                  <span>Settings</span>
                </button>

                <button className="w-full flex items-center gap-3 p-3 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors">
                  <HelpCircle className="size-5" />
                  <span>Help & Support</span>
                </button>

                <button className="w-full flex items-center gap-3 p-3 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors">
                  <Shield className="size-5" />
                  <span>Privacy & Security</span>
                </button>
              </div>
            </div>

            {/* Logout */}
            <div className="p-4 border-t border-slate-200">
              <Button
                variant="outline"
                className="w-full text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => {
                  hapticFeedback('heavy');
                  onLogout();
                }}
              >
                <LogOut className="size-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Notifications Drawer */}
      <Sheet open={notificationsOpen} onOpenChange={setNotificationsOpen}>
        <SheetContent side="right" className="w-80">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Bell className="size-5" />
              Notifications
              {notificationCount > 0 && (
                <Badge variant="destructive">{notificationCount}</Badge>
              )}
            </SheetTitle>
          </SheetHeader>

          <div className="mt-6 space-y-3">
            {[1, 2, 3].map((_, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 rounded-lg bg-slate-50 border border-slate-200"
              >
                <div className="flex items-start gap-3">
                  <div className="size-10 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Package className="size-5 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium mb-1">Low Stock Alert</p>
                    <p className="text-xs text-muted-foreground mb-2">
                      Product XYZ is running low on stock
                    </p>
                    <p className="text-xs text-muted-foreground">5 minutes ago</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
