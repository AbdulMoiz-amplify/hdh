import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { AlertTriangle, AlertCircle, Info, Package, CreditCard, X, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StockAlert, CreditAlert } from '../../lib/enhancements-utils';

interface AlertsPanelProps {
  stockAlerts: StockAlert[];
  creditAlerts: CreditAlert[];
  onRefresh?: () => void;
}

export function AlertsPanel({ stockAlerts, creditAlerts, onRefresh }: AlertsPanelProps) {
  const [activeTab, setActiveTab] = useState<'stock' | 'credit'>('stock');
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());

  const activeStockAlerts = stockAlerts.filter(a => !dismissedAlerts.has(a.id));
  const activeCreditAlerts = creditAlerts.filter(a => !dismissedAlerts.has(a.id));

  const criticalStockCount = activeStockAlerts.filter(a => a.severity === 'critical').length;
  const criticalCreditCount = activeCreditAlerts.filter(a => a.severity === 'critical').length;

  const handleDismiss = (alertId: string) => {
    setDismissedAlerts(prev => new Set([...prev, alertId]));
  };

  const getSeverityConfig = (severity: string) => {
    switch (severity) {
      case 'critical':
        return {
          icon: AlertTriangle,
          color: 'bg-red-100 text-red-800 border-red-200',
          badgeColor: 'bg-red-600 text-white',
        };
      case 'warning':
        return {
          icon: AlertCircle,
          color: 'bg-orange-100 text-orange-800 border-orange-200',
          badgeColor: 'bg-orange-600 text-white',
        };
      case 'info':
        return {
          icon: Info,
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          badgeColor: 'bg-blue-600 text-white',
        };
      default:
        return {
          icon: Info,
          color: 'bg-gray-100 text-gray-800 border-gray-200',
          badgeColor: 'bg-gray-600 text-white',
        };
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-amber-600" />
              System Alerts
            </CardTitle>
            <CardDescription>
              {criticalStockCount + criticalCreditCount} critical alerts requiring attention
            </CardDescription>
          </div>
          {onRefresh && (
            <Button variant="outline" size="sm" onClick={onRefresh}>
              <RefreshCw className="size-4 mr-2" />
              Refresh
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'stock' | 'credit')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="stock" className="relative">
              <Package className="size-4 mr-2" />
              Stock Alerts
              {criticalStockCount > 0 && (
                <Badge className="ml-2 bg-red-600 text-white border-0 size-5 p-0 flex items-center justify-center">
                  {criticalStockCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="credit" className="relative">
              <CreditCard className="size-4 mr-2" />
              Credit Alerts
              {criticalCreditCount > 0 && (
                <Badge className="ml-2 bg-red-600 text-white border-0 size-5 p-0 flex items-center justify-center">
                  {criticalCreditCount}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="stock">
            <ScrollArea className="h-96">
              <AnimatePresence mode="popLayout">
                {activeStockAlerts.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Package className="size-12 mx-auto mb-3 opacity-30" />
                    <p>No stock alerts</p>
                    <p className="text-sm mt-1">All inventory levels are healthy</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeStockAlerts.map((alert, index) => {
                      const config = getSeverityConfig(alert.severity);
                      const Icon = config.icon;
                      
                      return (
                        <motion.div
                          key={alert.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <div className={`border rounded-lg p-3 ${config.color}`}>
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-3 flex-1">
                                <Icon className="size-5 mt-0.5 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Badge className={config.badgeColor}>
                                      {alert.severity.toUpperCase()}
                                    </Badge>
                                    <span className="font-mono text-xs">{alert.warehouse}</span>
                                  </div>
                                  <p className="font-medium text-sm mb-1">{alert.productName}</p>
                                  <p className="text-xs">
                                    Current Stock: <strong>{alert.currentStock}</strong> | 
                                    Min Level: <strong>{alert.minLevel}</strong>
                                  </p>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-6 flex-shrink-0"
                                onClick={() => handleDismiss(alert.id)}
                              >
                                <X className="size-4" />
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </AnimatePresence>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="credit">
            <ScrollArea className="h-96">
              <AnimatePresence mode="popLayout">
                {activeCreditAlerts.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <CreditCard className="size-12 mx-auto mb-3 opacity-30" />
                    <p>No credit alerts</p>
                    <p className="text-sm mt-1">All customer credit limits are healthy</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeCreditAlerts.map((alert, index) => {
                      const config = getSeverityConfig(alert.severity);
                      const Icon = config.icon;
                      
                      return (
                        <motion.div
                          key={alert.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <div className={`border rounded-lg p-3 ${config.color}`}>
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-3 flex-1">
                                <Icon className="size-5 mt-0.5 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Badge className={config.badgeColor}>
                                      {alert.severity.toUpperCase()}
                                    </Badge>
                                    <span className="text-xs">
                                      {alert.utilizationPercent.toFixed(0)}% Utilized
                                    </span>
                                  </div>
                                  <p className="font-medium text-sm mb-1">{alert.customerName}</p>
                                  <div className="text-xs space-y-0.5">
                                    <div>
                                      Credit Limit: <strong>PKR {alert.creditLimit.toLocaleString()}</strong>
                                    </div>
                                    <div>
                                      Current Balance: <strong>PKR {alert.currentBalance.toLocaleString()}</strong>
                                    </div>
                                    <div className={alert.availableCredit < 0 ? 'text-red-700 font-bold' : ''}>
                                      Available: <strong>PKR {alert.availableCredit.toLocaleString()}</strong>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-6 flex-shrink-0"
                                onClick={() => handleDismiss(alert.id)}
                              >
                                <X className="size-4" />
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </AnimatePresence>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
