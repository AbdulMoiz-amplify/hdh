import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { 
  Menu, Bell, Search, ChevronLeft, MoreVertical,
  Wifi, WifiOff, Battery, BatteryCharging
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useNetworkStatus, useBatteryStatus } from '../../lib/mobile-utils';

type Company = 'al_noor' | 'falak';

interface MobileHeaderProps {
  title: string;
  subtitle?: string;
  company: Company;
  userName?: string;
  showBack?: boolean;
  onBack?: () => void;
  onMenuClick?: () => void;
  onNotificationsClick?: () => void;
  notificationCount?: number;
  showSearch?: boolean;
  onSearchClick?: () => void;
  actions?: React.ReactNode;
}

export function MobileHeader({
  title,
  subtitle,
  company,
  userName,
  showBack = false,
  onBack,
  onMenuClick,
  onNotificationsClick,
  notificationCount = 0,
  showSearch = false,
  onSearchClick,
  actions
}: MobileHeaderProps) {
  const [showStatus, setShowStatus] = useState(false);
  const { isOnline, connectionType } = useNetworkStatus();
  const battery = useBatteryStatus();

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  const companyName = company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 pt-safe">
      {/* Status Bar (iOS style) */}
      <div className="px-4 py-2 flex items-center justify-between text-xs bg-slate-50">
        <div className="flex items-center gap-3">
          <span className="font-medium">{new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
          {!isOnline && (
            <Badge variant="destructive" className="text-xs">
              <WifiOff className="size-3 mr-1" />
              Offline
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          {isOnline ? (
            <Wifi className="size-4" />
          ) : (
            <WifiOff className="size-4 text-red-600" />
          )}
          {battery.charging ? (
            <BatteryCharging className="size-4 text-emerald-600" />
          ) : (
            <Battery className={`size-4 ${battery.level < 0.2 ? 'text-red-600' : ''}`} />
          )}
          <span className="text-xs">{Math.round(battery.level * 100)}%</span>
        </div>
      </div>

      {/* Main Header */}
      <div className={`bg-gradient-to-r ${gradientColor} text-white`}>
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            {/* Left side */}
            <div className="flex items-center gap-3">
              {showBack ? (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onBack}
                  className="text-white hover:bg-white/20 -ml-2"
                >
                  <ChevronLeft className="size-6" />
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onMenuClick}
                  className="text-white hover:bg-white/20 -ml-2"
                >
                  <Menu className="size-6" />
                </Button>
              )}
              
              <div>
                <h1 className="text-lg font-bold">{title}</h1>
                {subtitle && (
                  <p className="text-xs opacity-90">{subtitle}</p>
                )}
              </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2">
              {showSearch && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onSearchClick}
                  className="text-white hover:bg-white/20"
                >
                  <Search className="size-5" />
                </Button>
              )}

              {onNotificationsClick && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onNotificationsClick}
                  className="text-white hover:bg-white/20 relative"
                >
                  <Bell className="size-5" />
                  {notificationCount > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-1 -right-1 size-5 flex items-center justify-center p-0 text-xs"
                    >
                      {notificationCount > 9 ? '9+' : notificationCount}
                    </Badge>
                  )}
                </Button>
              )}

              {userName && (
                <Avatar className="size-8 border-2 border-white/30">
                  <AvatarFallback className="text-xs bg-white/20">
                    {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              )}

              {actions}
            </div>
          </div>

          {/* Company Badge */}
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="bg-white/20 text-white border-white/30 text-xs">
              {companyName}
            </Badge>
            {connectionType !== 'unknown' && (
              <Badge variant="outline" className="bg-white/20 text-white border-white/30 text-xs capitalize">
                {connectionType}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
