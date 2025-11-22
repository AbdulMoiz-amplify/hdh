import { useState } from 'react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '../ui/dropdown-menu';
import {
  LayoutDashboard, Package, Database, ShoppingCart, Truck,
  CreditCard, FileText, DollarSign, BarChart3, Bell, Tag,
  Users, FileSearch, Settings, User, ChevronDown, Building2, Search, 
  Menu, X, LogOut, Sun, Moon, MessageSquare, TrendingUp, Printer,
  Layers, ChevronLeft, ChevronRight, Calendar, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type UserRole = 'admin' | 'executive' | 'order_booker' | 'delivery_boy' | 'shopkeeper' | 'finance';
type Company = 'al_noor' | 'falak';
type Module = 'dashboard' | 'master-data' | 'inventory' | 'orders' | 'shipment' | 'pos' | 'invoicing' | 'accounts' | 'reports' | 'notifications' | 'promotions' | 'printing' | 'user-management' | 'audit' | 'settings' | 'profile';

interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  companies: Company[];
  routes?: string[];
}

interface DesktopLayoutProps {
  user: User;
  currentModule: Module;
  selectedCompany: Company;
  onModuleChange: (module: Module) => void;
  onCompanyChange: (company: Company) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

interface NavItem {
  id: Module;
  label: string;
  icon: React.ReactNode;
  roles?: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="size-5" />, roles: ['admin', 'executive', 'finance'] },
  { id: 'master-data', label: 'Master Data', icon: <Database className="size-5" />, roles: ['admin', 'executive'] },
  { id: 'inventory', label: 'Inventory & Stock', icon: <Package className="size-5" />, roles: ['admin', 'executive'] },
  { id: 'orders', label: 'Orders', icon: <ShoppingCart className="size-5" />, roles: ['admin', 'executive'] },
  { id: 'shipment', label: 'Shipment & Delivery', icon: <Truck className="size-5" />, roles: ['admin', 'executive'] },
  { id: 'pos', label: 'POS (Mart)', icon: <CreditCard className="size-5" />, roles: ['admin', 'executive', 'shopkeeper'] },
  { id: 'invoicing', label: 'Invoicing & Receipts', icon: <FileText className="size-5" />, roles: ['admin', 'executive', 'finance'] },
  { id: 'accounts', label: 'Accounts & Finance', icon: <DollarSign className="size-5" />, roles: ['admin', 'finance'] },
  { id: 'reports', label: 'Reports & Analytics', icon: <BarChart3 className="size-5" />, roles: ['admin', 'executive', 'finance'] },
  { id: 'notifications', label: 'Notifications (WhatsApp)', icon: <Bell className="size-5" />, roles: ['admin', 'executive'] },
  { id: 'promotions', label: 'Promotions / Schemes', icon: <Tag className="size-5" />, roles: ['admin', 'executive'] },
  { id: 'printing', label: 'Printing', icon: <Printer className="size-5" />, roles: ['admin', 'executive'] },
  { id: 'user-management', label: 'User & Role Management', icon: <Users className="size-5" />, roles: ['admin'] },
  { id: 'audit', label: 'Audit Log', icon: <FileSearch className="size-5" />, roles: ['admin', 'finance'] },
  { id: 'settings', label: 'Settings', icon: <Settings className="size-5" />, roles: ['admin', 'executive'] },
];

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrator',
  executive: 'Executive Manager',
  order_booker: 'Order Booker',
  delivery_boy: 'Delivery Personnel',
  shopkeeper: 'Mart Manager',
  finance: 'Finance Manager',
};

const ROLE_COLORS: Record<UserRole, string> = {
  admin: 'bg-purple-100 text-purple-700 border-purple-200',
  executive: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  order_booker: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  delivery_boy: 'bg-orange-100 text-orange-700 border-orange-200',
  shopkeeper: 'bg-slate-100 text-slate-700 border-slate-200',
  finance: 'bg-teal-100 text-teal-700 border-teal-200'
};

export function DesktopLayout({
  user,
  currentModule,
  selectedCompany,
  onModuleChange,
  onCompanyChange,
  onLogout,
  children
}: DesktopLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const getCurrentDate = () => {
    const now = new Date();
    return now.toLocaleDateString('en-GB', { timeZone: 'Asia/Karachi' });
  };

  const filteredNavItems = NAV_ITEMS.filter(
    item => !item.roles || item.roles.includes(user.role)
  );

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Modern Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarCollapsed ? '80px' : '288px' }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="bg-sidebar border-r border-sidebar-border flex flex-col shadow-lg relative"
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="size-11 bg-primary rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
              <Layers className="size-6 text-primary-foreground" />
            </div>
            <AnimatePresence>
              {!isSidebarCollapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <h1 className="text-xl text-sidebar-foreground tracking-tight whitespace-nowrap">DMS</h1>
                  <p className="text-xs text-sidebar-foreground/60 whitespace-nowrap">Distribution Management</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Toggle Button */}
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="absolute -right-3 top-20 size-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-10"
        >
          {isSidebarCollapsed ? (
            <ChevronRight className="size-4" />
          ) : (
            <ChevronLeft className="size-4" />
          )}
        </button>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {filteredNavItems.map(item => (
            <button
              key={item.id}
              onClick={() => onModuleChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all group relative ${
                currentModule === item.id
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                  : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground'
              }`}
              title={isSidebarCollapsed ? item.label : ''}
            >
              <span className={`flex-shrink-0 ${currentModule === item.id ? '' : 'group-hover:scale-110 transition-transform'}`}>
                {item.icon}
              </span>
              <AnimatePresence>
                {!isSidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex-1 text-left whitespace-nowrap overflow-hidden"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {currentModule === item.id && !isSidebarCollapsed && (
                <ChevronRight className="size-4 flex-shrink-0" />
              )}
            </button>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <AnimatePresence>
          {!isSidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="p-4 border-t border-sidebar-border"
            >
              <div className="flex items-center gap-2 px-3 py-2 bg-sidebar-accent/50 rounded-lg mb-3">
                <Calendar className="size-4 text-sidebar-foreground/60" />
                <span className="text-xs text-sidebar-foreground/80">PKR • DD/MM/YYYY</span>
              </div>
              <button
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all bg-red-500/10 text-red-600 hover:bg-red-500/20 border border-red-200"
              >
                <LogOut className="size-5" />
                <span>Logout</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Collapsed Logout Button */}
        {isSidebarCollapsed && (
          <div className="p-3 border-t border-sidebar-border">
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center px-4 py-3 rounded-xl text-sm transition-all bg-red-500/10 text-red-600 hover:bg-red-500/20 border border-red-200"
              title="Logout"
            >
              <LogOut className="size-5" />
            </button>
          </div>
        )}
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Modern Top Bar */}
        <header className="bg-card border-b border-border px-8 py-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Company Selector */}
              {user.companies.length > 1 ? (
                <div className="flex gap-2">
                  {user.companies.map(company => (
                    <button
                      key={company}
                      onClick={() => onCompanyChange(company)}
                      className={`px-5 py-2.5 rounded-xl text-sm transition-all font-medium ${
                        selectedCompany === company
                          ? company === 'al_noor'
                            ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                            : 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/30'
                          : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                      }`}
                    >
                      {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}
                    </button>
                  ))}
                </div>
              ) : (
                <div className={`px-5 py-2.5 rounded-xl text-sm font-medium shadow-md ${
                  selectedCompany === 'al_noor'
                    ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white'
                    : 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white'
                }`}>
                  {selectedCompany === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}
                </div>
              )}
            </div>

            <div className="flex items-center gap-4">
              {/* Current Date - Highlighted for Executive */}
              {user.role === 'executive' && (
                <div className="flex items-center gap-3 px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-xl shadow-sm">
                  <AlertCircle className="size-4 text-amber-600" />
                  <div>
                    <p className="text-xs text-amber-600">System Date</p>
                    <p className="text-sm text-amber-900">{getCurrentDate()}</p>
                  </div>
                </div>
              )}

              {/* Notifications */}
              <Button variant="ghost" size="icon" className="relative rounded-xl hover:bg-secondary">
                <Bell className="size-5" />
                <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full ring-2 ring-card" />
              </Button>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-3 hover:bg-secondary rounded-xl p-2 transition-colors">
                    <Avatar className="size-10 ring-2 ring-border">
                      <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-left">
                      <p className="text-sm">{user.name}</p>
                      <Badge variant="outline" className={`text-xs ${ROLE_COLORS[user.role]}`}>
                        {ROLE_LABELS[user.role]}
                      </Badge>
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onModuleChange('profile' as Module)}>
                    <User className="size-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onModuleChange('settings' as Module)}>
                    <Settings className="size-4 mr-2" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout} className="text-red-600">
                    <LogOut className="size-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}