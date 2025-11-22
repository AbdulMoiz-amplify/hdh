import { Badge } from '../ui/badge';
import { 
  Home, Package, ShoppingCart, FileText, User, 
  TrendingUp, Truck, Bell, Settings, BarChart3
} from 'lucide-react';
import { motion } from 'motion/react';

type Company = 'al_noor' | 'falak';

interface BottomNavProps {
  currentModule: string;
  onModuleChange: (module: string) => void;
  userRole: string;
  company: Company;
  notificationCount?: number;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  roles: string[];
  badge?: number;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Home', icon: Home, roles: ['admin', 'executive', 'finance', 'order_booker', 'delivery_boy', 'shopkeeper'] },
  { id: 'orders', label: 'Orders', icon: ShoppingCart, roles: ['admin', 'executive', 'order_booker'] },
  { id: 'inventory', label: 'Stock', icon: Package, roles: ['admin', 'executive'] },
  { id: 'delivery', label: 'Delivery', icon: Truck, roles: ['delivery_boy'] },
  { id: 'pos', label: 'POS', icon: BarChart3, roles: ['shopkeeper'] },
  { id: 'reports', label: 'Reports', icon: FileText, roles: ['admin', 'executive', 'finance'] },
  { id: 'profile', label: 'Profile', icon: User, roles: ['admin', 'executive', 'finance', 'order_booker', 'delivery_boy', 'shopkeeper'] }
];

export function BottomNav({ currentModule, onModuleChange, userRole, company, notificationCount = 0 }: BottomNavProps) {
  // Filter nav items based on user role
  const visibleItems = NAV_ITEMS.filter(item => item.roles.includes(userRole)).slice(0, 5);

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 pb-safe">
      {/* Safe area padding for iOS */}
      <div className="grid grid-cols-5 h-16">
        {visibleItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = currentModule === item.id;
          const hasBadge = item.id === 'notifications' && notificationCount > 0;

          return (
            <motion.button
              key={item.id}
              onClick={() => onModuleChange(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
                isActive ? 'text-indigo-600' : 'text-slate-600'
              }`}
              whileTap={{ scale: 0.9 }}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              {/* Active indicator */}
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className={`absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-gradient-to-r ${gradientColor} rounded-full`}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}

              {/* Icon */}
              <div className="relative">
                <Icon className={`size-6 ${isActive ? 'fill-indigo-100' : ''}`} />
                {hasBadge && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 size-5 flex items-center justify-center p-0 text-xs"
                  >
                    {notificationCount > 9 ? '9+' : notificationCount}
                  </Badge>
                )}
              </div>

              {/* Label */}
              <span className={`text-xs ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {item.label}
              </span>

              {/* Active background */}
              {isActive && (
                <motion.div
                  className="absolute inset-0 bg-indigo-50 -z-10"
                  layoutId="activeBg"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
