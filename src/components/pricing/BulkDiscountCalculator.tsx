import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Separator } from '../ui/separator';
import { 
  Calculator, TrendingDown, Sparkles, Package, DollarSign, 
  Percent, ArrowRight, Award, Zap, CheckCircle
} from 'lucide-react';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  calculatePrice, 
  getBulkDiscountTiers, 
  suggestOptimalQuantity,
  defaultPricingRules 
} from '../../lib/pricing-engine';

export function BulkDiscountCalculator() {
  const [basePrice, setBasePrice] = useState<number>(100);
  const [quantity, setQuantity] = useState<number>(1);
  const [customerType, setCustomerType] = useState<'distributor' | 'wholesaler' | 'retailer'>('retailer');

  const priceCalc = useMemo(() => {
    return calculatePrice(basePrice, quantity, customerType, undefined, defaultPricingRules);
  }, [basePrice, quantity, customerType]);

  const discountTiers = useMemo(() => {
    return getBulkDiscountTiers(defaultPricingRules);
  }, []);

  const suggestion = useMemo(() => {
    return suggestOptimalQuantity(basePrice, quantity, customerType, defaultPricingRules);
  }, [basePrice, quantity, customerType]);

  const pricePerUnit = quantity > 0 ? priceCalc.finalPrice / quantity : 0;

  return (
    <div className="space-y-6">
      {/* Calculator Card */}
      <Card className="border-2 border-indigo-100">
        <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="size-5 text-indigo-600" />
                Bulk Discount Calculator
              </CardTitle>
              <CardDescription>Calculate savings with quantity discounts</CardDescription>
            </div>
            <Badge variant="outline" className="bg-white">
              <Sparkles className="size-3 mr-1" />
              Smart Pricing
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-3 gap-6 mb-6">
            {/* Base Price */}
            <div>
              <Label htmlFor="basePrice" className="flex items-center gap-2 mb-2">
                <DollarSign className="size-4 text-emerald-600" />
                Base Price (PKR)
              </Label>
              <Input
                id="basePrice"
                type="number"
                value={basePrice}
                onChange={(e) => setBasePrice(Number(e.target.value))}
                min={1}
                className="text-lg"
              />
            </div>

            {/* Quantity */}
            <div>
              <Label htmlFor="quantity" className="flex items-center gap-2 mb-2">
                <Package className="size-4 text-blue-600" />
                Quantity
              </Label>
              <Input
                id="quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                min={1}
                className="text-lg"
              />
            </div>

            {/* Customer Type */}
            <div>
              <Label htmlFor="customerType" className="flex items-center gap-2 mb-2">
                <Award className="size-4 text-purple-600" />
                Customer Type
              </Label>
              <Select value={customerType} onValueChange={(value: any) => setCustomerType(value)}>
                <SelectTrigger id="customerType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="distributor">Distributor</SelectItem>
                  <SelectItem value="wholesaler">Wholesaler</SelectItem>
                  <SelectItem value="retailer">Retailer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Results */}
          <div className="grid grid-cols-2 gap-6">
            {/* Price Breakdown */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Calculator className="size-4" />
                Price Breakdown
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                  <span className="text-sm text-muted-foreground">Original Price</span>
                  <span className="font-bold">PKR {priceCalc.originalPrice.toLocaleString()}</span>
                </div>

                <AnimatePresence>
                  {priceCalc.discounts.map((discount, index) => (
                    <motion.div
                      key={discount.ruleName}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-3 rounded-lg bg-emerald-50 border border-emerald-200"
                    >
                      <div>
                        <p className="text-sm font-medium text-emerald-900">{discount.ruleName}</p>
                        <p className="text-xs text-emerald-600">
                          {discount.percentage.toFixed(1)}% off
                        </p>
                      </div>
                      <span className="font-bold text-emerald-700">
                        -PKR {discount.amount.toLocaleString()}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>

                <Separator />

                <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                  <div>
                    <p className="text-sm opacity-90">Final Price</p>
                    <p className="text-xs opacity-75">PKR {pricePerUnit.toFixed(2)} per unit</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold">
                      PKR {priceCalc.finalPrice.toLocaleString()}
                    </p>
                  </div>
                </div>

                {priceCalc.totalSavings > 0 && (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50 border border-amber-200">
                    <span className="text-sm font-medium text-amber-900">Total Savings</span>
                    <div className="text-right">
                      <p className="font-bold text-amber-700">
                        PKR {priceCalc.totalSavings.toLocaleString()}
                      </p>
                      <p className="text-xs text-amber-600">
                        {priceCalc.savingsPercentage.toFixed(1)}% off
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Discount Tiers */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <TrendingDown className="size-4" />
                Available Discount Tiers
              </h3>

              <div className="space-y-2">
                {discountTiers.map((tier, index) => {
                  const isActive = quantity >= tier.quantity;
                  const isNext = !isActive && (index === 0 || quantity < tier.quantity);
                  
                  return (
                    <motion.div
                      key={tier.quantity}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        isActive 
                          ? 'bg-emerald-50 border-emerald-500' 
                          : isNext
                          ? 'bg-blue-50 border-blue-300 border-dashed'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {isActive && <CheckCircle className="size-4 text-emerald-600" />}
                          {isNext && <Zap className="size-4 text-blue-600" />}
                          <div>
                            <p className="text-sm font-medium">
                              {tier.quantity}+ units
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {tier.discount.type === 'percentage' && `${tier.discount.value}% discount`}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          {isActive && (
                            <Badge variant="outline" className="bg-emerald-100 text-emerald-700">
                              Active
                            </Badge>
                          )}
                          {isNext && (
                            <Badge variant="outline" className="bg-blue-100 text-blue-700">
                              Next Tier
                            </Badge>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Smart Suggestion */}
          {suggestion && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6"
            >
              <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="size-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Sparkles className="size-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-blue-900 mb-2">💡 Smart Suggestion</h4>
                      <p className="text-sm text-blue-800 mb-4">
                        Buy <strong>{suggestion.suggested}</strong> units instead of <strong>{quantity}</strong> to unlock 
                        the next discount tier and save <strong>PKR {suggestion.savings.toFixed(0)}</strong> more!
                      </p>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="p-3 rounded-lg bg-white/70">
                          <p className="text-xs text-muted-foreground mb-1">Current Price/Unit</p>
                          <p className="font-bold text-blue-900">
                            PKR {suggestion.currentPricePerUnit.toFixed(2)}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-white/70">
                          <p className="text-xs text-muted-foreground mb-1">Next Tier Price/Unit</p>
                          <p className="font-bold text-emerald-600">
                            PKR {suggestion.suggestedPricePerUnit.toFixed(2)}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-white/70">
                          <p className="text-xs text-muted-foreground mb-1">Extra Savings</p>
                          <p className="font-bold text-amber-600">
                            {suggestion.savingsPercentage.toFixed(1)}%
                          </p>
                        </div>
                      </div>
                      <Button 
                        className="mt-4 w-full"
                        onClick={() => setQuantity(suggestion.suggested)}
                      >
                        Apply Suggestion
                        <ArrowRight className="size-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Quick Reference Table */}
      <Card>
        <CardHeader>
          <CardTitle>Bulk Pricing Reference</CardTitle>
          <CardDescription>Quick comparison across quantities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">Quantity</th>
                  <th className="text-right p-3">Unit Price</th>
                  <th className="text-right p-3">Total Price</th>
                  <th className="text-right p-3">Savings</th>
                  <th className="text-right p-3">Discount %</th>
                </tr>
              </thead>
              <tbody>
                {[1, 10, 25, 50, 100, 200].map(qty => {
                  const calc = calculatePrice(basePrice, qty, customerType, undefined, defaultPricingRules);
                  const unitPrice = calc.finalPrice / qty;
                  
                  return (
                    <tr 
                      key={qty}
                      className={`border-b hover:bg-slate-50 transition-colors ${
                        qty === quantity ? 'bg-indigo-50' : ''
                      }`}
                    >
                      <td className="p-3 font-medium">{qty} units</td>
                      <td className="text-right p-3">PKR {unitPrice.toFixed(2)}</td>
                      <td className="text-right p-3 font-bold">PKR {calc.finalPrice.toLocaleString()}</td>
                      <td className="text-right p-3 text-emerald-600">
                        {calc.totalSavings > 0 ? `PKR ${calc.totalSavings.toLocaleString()}` : '-'}
                      </td>
                      <td className="text-right p-3">
                        {calc.savingsPercentage > 0 ? (
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700">
                            {calc.savingsPercentage.toFixed(1)}%
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
