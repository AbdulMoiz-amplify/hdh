import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Sparkles, TrendingUp, Package, Users, Calendar, 
  Brain, Zap, ShoppingCart, ArrowRight, Star, AlertCircle
} from 'lucide-react';
import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { useDataStore } from '../../lib/data-store';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface OrderSuggestionsProps {
  company: Company;
  customerId?: string;
  onAddProduct: (productId: string, quantity: number) => void;
}

interface Suggestion {
  type: 'restock' | 'trending' | 'seasonal' | 'bundle' | 'customer_favorite';
  productId: string;
  productName: string;
  reason: string;
  suggestedQty: number;
  confidence: number; // 0-100
  potential Revenue: number;
}

export function OrderSuggestions({ company, customerId, onAddProduct }: OrderSuggestionsProps) {
  const { products, orders, posTransactions, stock, customers } = useDataStore();

  // Generate AI-powered suggestions
  const suggestions = useMemo((): Suggestion[] => {
    const companyProducts = products.filter(p => p.company === company && p.active);
    const companyOrders = orders.filter(o => o.company === company);
    const companyPOS = posTransactions.filter(t => t.company === company);
    const companyStock = stock.filter(s => s.company === company);
    
    const allSuggestions: Suggestion[] = [];

    // 1. RESTOCK SUGGESTIONS - Low stock items that sell frequently
    companyStock.forEach(stockItem => {
      const product = companyProducts.find(p => p.id === stockItem.productId);
      if (!product) return;

      const available = stockItem.quantity - stockItem.reserved;
      const isLowStock = available <= stockItem.minLevel;

      if (isLowStock) {
        // Calculate sales velocity
        const salesLast30Days = [...companyOrders, ...companyPOS]
          .filter(o => {
            const [day, month, year] = o.date.split('/');
            const orderDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
            const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
            return orderDate >= thirtyDaysAgo;
          })
          .reduce((sum, o) => {
            const item = o.items.find(i => i.productId === stockItem.productId);
            return sum + (item?.quantity || 0);
          }, 0);

        if (salesLast30Days > 0) {
          const avgDailySales = salesLast30Days / 30;
          const suggestedQty = Math.ceil(avgDailySales * 14); // 2 weeks worth

          allSuggestions.push({
            type: 'restock',
            productId: product.id,
            productName: product.name,
            reason: `Low stock (${available} left). Sells ${avgDailySales.toFixed(1)} units/day on average.`,
            suggestedQty,
            confidence: 90,
            potentialRevenue: suggestedQty * product.prices.retailer
          });
        }
      }
    });

    // 2. TRENDING PRODUCTS - Products with increasing sales
    const productSales: Record<string, { recent: number; older: number }> = {};
    
    companyProducts.forEach(product => {
      const now = new Date();
      const last15Days = new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000);
      const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const recentSales = [...companyOrders, ...companyPOS]
        .filter(o => {
          const [day, month, year] = o.date.split('/');
          const orderDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          return orderDate >= last15Days;
        })
        .reduce((sum, o) => {
          const item = o.items.find(i => i.productId === product.id);
          return sum + (item?.quantity || 0);
        }, 0);

      const olderSales = [...companyOrders, ...companyPOS]
        .filter(o => {
          const [day, month, year] = o.date.split('/');
          const orderDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          return orderDate >= last30Days && orderDate < last15Days;
        })
        .reduce((sum, o) => {
          const item = o.items.find(i => i.productId === product.id);
          return sum + (item?.quantity || 0);
        }, 0);

      if (recentSales > olderSales && olderSales > 0) {
        const growthRate = ((recentSales - olderSales) / olderSales) * 100;
        if (growthRate >= 30) {
          allSuggestions.push({
            type: 'trending',
            productId: product.id,
            productName: product.name,
            reason: `Sales up ${growthRate.toFixed(0)}% in last 15 days. High demand!`,
            suggestedQty: Math.ceil(recentSales * 1.5),
            confidence: Math.min(95, 70 + growthRate / 5),
            potentialRevenue: Math.ceil(recentSales * 1.5) * product.prices.retailer
          });
        }
      }
    });

    // 3. CUSTOMER FAVORITES - If customer specified, suggest their favorites
    if (customerId) {
      const customerOrders = [...companyOrders, ...companyPOS].filter(
        o => o.customerId === customerId
      );

      const productFrequency: Record<string, { count: number; totalQty: number; lastOrdered: string }> = {};

      customerOrders.forEach(order => {
        order.items.forEach(item => {
          if (!productFrequency[item.productId]) {
            productFrequency[item.productId] = { count: 0, totalQty: 0, lastOrdered: order.date };
          }
          productFrequency[item.productId].count += 1;
          productFrequency[item.productId].totalQty += item.quantity;
          
          // Update last ordered
          const [dayNew, monthNew, yearNew] = order.date.split('/');
          const [dayOld, monthOld, yearOld] = productFrequency[item.productId].lastOrdered.split('/');
          const dateNew = new Date(parseInt(yearNew), parseInt(monthNew) - 1, parseInt(dayNew));
          const dateOld = new Date(parseInt(yearOld), parseInt(monthOld) - 1, parseInt(dayOld));
          
          if (dateNew > dateOld) {
            productFrequency[item.productId].lastOrdered = order.date;
          }
        });
      });

      Object.entries(productFrequency)
        .filter(([_, data]) => data.count >= 2)
        .forEach(([productId, data]) => {
          const product = companyProducts.find(p => p.id === productId);
          if (!product) return;

          const avgQty = Math.ceil(data.totalQty / data.count);

          allSuggestions.push({
            type: 'customer_favorite',
            productId,
            productName: product.name,
            reason: `This customer orders this ${data.count} times. Last on ${data.lastOrdered}.`,
            suggestedQty: avgQty,
            confidence: 85,
            potentialRevenue: avgQty * product.prices.retailer
          });
        });
    }

    // 4. SEASONAL/TIME-BASED - Simple seasonal logic
    const currentMonth = new Date().getMonth();
    const seasonalKeywords = {
      winter: ['tea', 'coffee', 'soup'], // Nov-Feb
      summer: ['juice', 'water', 'cold'], // May-Aug
      ramadan: ['dates', 'iftar', 'sehri'] // Islamic calendar (approximate)
    };

    let activeSeason: keyof typeof seasonalKeywords | null = null;
    if (currentMonth >= 10 || currentMonth <= 1) activeSeason = 'winter';
    else if (currentMonth >= 4 && currentMonth <= 7) activeSeason = 'summer';

    if (activeSeason) {
      const keywords = seasonalKeywords[activeSeason];
      companyProducts.forEach(product => {
        const matchesKeyword = keywords.some(kw => 
          product.name.toLowerCase().includes(kw) ||
          product.category?.toLowerCase().includes(kw)
        );

        if (matchesKeyword) {
          allSuggestions.push({
            type: 'seasonal',
            productId: product.id,
            productName: product.name,
            reason: `High demand during ${activeSeason} season`,
            suggestedQty: 20,
            confidence: 70,
            potentialRevenue: 20 * product.prices.retailer
          });
        }
      });
    }

    // Sort by confidence and return top suggestions
    return allSuggestions
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 8);
  }, [products, orders, posTransactions, stock, company, customerId]);

  const handleAddSuggestion = (suggestion: Suggestion) => {
    onAddProduct(suggestion.productId, suggestion.suggestedQty);
    toast.success('Product added!', {
      description: `${suggestion.productName} (${suggestion.suggestedQty} units)`
    });
  };

  const getSuggestionStyle = (type: Suggestion['type']) => {
    switch (type) {
      case 'restock':
        return {
          icon: <AlertCircle className="size-5" />,
          bg: 'from-red-50 to-orange-50',
          border: 'border-red-200',
          badge: 'bg-red-100 text-red-700'
        };
      case 'trending':
        return {
          icon: <TrendingUp className="size-5" />,
          bg: 'from-emerald-50 to-teal-50',
          border: 'border-emerald-200',
          badge: 'bg-emerald-100 text-emerald-700'
        };
      case 'seasonal':
        return {
          icon: <Calendar className="size-5" />,
          bg: 'from-purple-50 to-pink-50',
          border: 'border-purple-200',
          badge: 'bg-purple-100 text-purple-700'
        };
      case 'customer_favorite':
        return {
          icon: <Star className="size-5" />,
          bg: 'from-amber-50 to-yellow-50',
          border: 'border-amber-200',
          badge: 'bg-amber-100 text-amber-700'
        };
      case 'bundle':
        return {
          icon: <Package className="size-5" />,
          bg: 'from-blue-50 to-indigo-50',
          border: 'border-blue-200',
          badge: 'bg-blue-100 text-blue-700'
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-2 border-indigo-200 bg-gradient-to-r from-indigo-50 to-purple-50">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="size-12 bg-indigo-100 rounded-full flex items-center justify-center">
              <Brain className="size-6 text-indigo-600" />
            </div>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="size-5 text-indigo-600" />
                AI-Powered Order Suggestions
              </CardTitle>
              <CardDescription>Smart recommendations based on your business data</CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Suggestions */}
      {suggestions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Sparkles className="size-12 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-muted-foreground">
              No suggestions available yet. More data needed for AI analysis.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {suggestions.map((suggestion, index) => {
            const style = getSuggestionStyle(suggestion.type);
            
            return (
              <motion.div
                key={`${suggestion.productId}-${suggestion.type}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={`border-2 ${style.border} hover:shadow-lg transition-all`}>
                  <CardContent className="pt-6">
                    <div className={`absolute top-0 right-0 p-3 rounded-bl-lg bg-gradient-to-br ${style.bg}`}>
                      {style.icon}
                    </div>

                    {/* Type Badge */}
                    <Badge variant="outline" className={`mb-3 ${style.badge} capitalize`}>
                      {suggestion.type.replace('_', ' ')}
                    </Badge>

                    {/* Product Name */}
                    <h4 className="font-semibold mb-2">{suggestion.productName}</h4>

                    {/* Reason */}
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {suggestion.reason}
                    </p>

                    {/* Metrics */}
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      <div className="p-2 rounded-lg bg-slate-50 text-center">
                        <p className="text-xs text-muted-foreground">Suggested</p>
                        <p className="font-bold text-sm">{suggestion.suggestedQty}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 text-center">
                        <p className="text-xs text-muted-foreground">Confidence</p>
                        <p className="font-bold text-sm text-emerald-600">{suggestion.confidence}%</p>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 text-center">
                        <p className="text-xs text-muted-foreground">Potential</p>
                        <p className="font-bold text-sm text-indigo-600">
                          PKR {(suggestion.potentialRevenue / 1000).toFixed(0)}K
                        </p>
                      </div>
                    </div>

                    {/* Confidence Bar */}
                    <div className="mb-4">
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full ${
                            suggestion.confidence >= 80 ? 'bg-emerald-500' :
                            suggestion.confidence >= 60 ? 'bg-blue-500' :
                            'bg-amber-500'
                          }`}
                          initial={{ width: 0 }}
                          animate={{ width: `${suggestion.confidence}%` }}
                          transition={{ duration: 0.5, delay: index * 0.05 }}
                        />
                      </div>
                    </div>

                    {/* Action Button */}
                    <Button 
                      className="w-full"
                      onClick={() => handleAddSuggestion(suggestion)}
                    >
                      <ShoppingCart className="size-4 mr-2" />
                      Add {suggestion.suggestedQty} Units
                      <ArrowRight className="size-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Summary Card */}
      {suggestions.length > 0 && (
        <Card className="bg-gradient-to-r from-slate-50 to-slate-100">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="size-8 text-indigo-600" />
                <div>
                  <p className="font-semibold">Total Potential Revenue</p>
                  <p className="text-sm text-muted-foreground">
                    If you follow all {suggestions.length} suggestions
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-indigo-600">
                  PKR {(suggestions.reduce((sum, s) => sum + s.potentialRevenue, 0) / 1000).toFixed(0)}K
                </p>
                <p className="text-sm text-muted-foreground">
                  Avg confidence: {(suggestions.reduce((sum, s) => sum + s.confidence, 0) / suggestions.length).toFixed(0)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
