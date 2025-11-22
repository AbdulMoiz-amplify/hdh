/**
 * PHASE 3 - PRICING ENGINE
 * Dynamic pricing rules, bulk discounts, and promotional pricing
 */

export interface PricingRule {
  id: string;
  name: string;
  type: 'bulk_discount' | 'customer_tier' | 'product_category' | 'time_based' | 'clearance';
  active: boolean;
  priority: number; // Higher priority rules apply first
  conditions: PricingCondition[];
  discount: Discount;
  validFrom?: string; // DD/MM/YYYY
  validTo?: string; // DD/MM/YYYY
  company: 'al_noor' | 'falak';
}

export interface PricingCondition {
  field: 'quantity' | 'amount' | 'customer_type' | 'product_category' | 'time' | 'day';
  operator: 'gte' | 'lte' | 'eq' | 'in';
  value: string | number | string[];
}

export interface Discount {
  type: 'percentage' | 'fixed_amount' | 'fixed_price';
  value: number;
  maxDiscount?: number; // Maximum discount amount (for percentage)
}

export interface PriceCalculation {
  basePrice: number;
  originalPrice: number;
  finalPrice: number;
  discounts: AppliedDiscount[];
  totalSavings: number;
  savingsPercentage: number;
}

export interface AppliedDiscount {
  ruleName: string;
  amount: number;
  percentage: number;
}

// Default pricing rules for Al Noor Traders
export const defaultPricingRules: PricingRule[] = [
  // Bulk Discount Rules
  {
    id: 'bulk-10',
    name: 'Bulk Discount - 10+ units',
    type: 'bulk_discount',
    active: true,
    priority: 10,
    conditions: [
      { field: 'quantity', operator: 'gte', value: 10 }
    ],
    discount: { type: 'percentage', value: 5, maxDiscount: 1000 },
    company: 'al_noor'
  },
  {
    id: 'bulk-25',
    name: 'Bulk Discount - 25+ units',
    type: 'bulk_discount',
    active: true,
    priority: 20,
    conditions: [
      { field: 'quantity', operator: 'gte', value: 25 }
    ],
    discount: { type: 'percentage', value: 10, maxDiscount: 5000 },
    company: 'al_noor'
  },
  {
    id: 'bulk-50',
    name: 'Bulk Discount - 50+ units',
    type: 'bulk_discount',
    active: true,
    priority: 30,
    conditions: [
      { field: 'quantity', operator: 'gte', value: 50 }
    ],
    discount: { type: 'percentage', value: 15, maxDiscount: 10000 },
    company: 'al_noor'
  },
  {
    id: 'bulk-100',
    name: 'Bulk Discount - 100+ units',
    type: 'bulk_discount',
    active: true,
    priority: 40,
    conditions: [
      { field: 'quantity', operator: 'gte', value: 100 }
    ],
    discount: { type: 'percentage', value: 20, maxDiscount: 25000 },
    company: 'al_noor'
  },
  // Customer Tier Discounts
  {
    id: 'distributor-tier',
    name: 'Distributor Tier Pricing',
    type: 'customer_tier',
    active: true,
    priority: 5,
    conditions: [
      { field: 'customer_type', operator: 'eq', value: 'distributor' }
    ],
    discount: { type: 'percentage', value: 3 },
    company: 'al_noor'
  },
  // Time-based promotions
  {
    id: 'happy-hour',
    name: 'Happy Hour Discount',
    type: 'time_based',
    active: false, // Can be activated during specific times
    priority: 15,
    conditions: [
      { field: 'time', operator: 'in', value: ['14:00-16:00'] }
    ],
    discount: { type: 'percentage', value: 8 },
    company: 'al_noor'
  },
];

/**
 * Calculate price with all applicable discounts
 */
export function calculatePrice(
  basePrice: number,
  quantity: number,
  customerType: 'distributor' | 'wholesaler' | 'retailer',
  productCategory?: string,
  rules: PricingRule[] = defaultPricingRules
): PriceCalculation {
  const originalPrice = basePrice * quantity;
  let currentPrice = originalPrice;
  const appliedDiscounts: AppliedDiscount[] = [];

  // Sort rules by priority (highest first)
  const sortedRules = [...rules]
    .filter(r => r.active)
    .sort((a, b) => b.priority - a.priority);

  // Apply rules
  for (const rule of sortedRules) {
    if (isRuleApplicable(rule, quantity, customerType, productCategory)) {
      const discountAmount = calculateDiscount(currentPrice, rule.discount);
      
      appliedDiscounts.push({
        ruleName: rule.name,
        amount: discountAmount,
        percentage: (discountAmount / originalPrice) * 100
      });

      currentPrice -= discountAmount;
    }
  }

  const totalSavings = originalPrice - currentPrice;
  const savingsPercentage = (totalSavings / originalPrice) * 100;

  return {
    basePrice,
    originalPrice,
    finalPrice: Math.max(0, currentPrice),
    discounts: appliedDiscounts,
    totalSavings,
    savingsPercentage
  };
}

/**
 * Check if a pricing rule is applicable
 */
function isRuleApplicable(
  rule: PricingRule,
  quantity: number,
  customerType: string,
  productCategory?: string
): boolean {
  // Check date validity
  if (rule.validFrom || rule.validTo) {
    const today = new Date();
    if (rule.validFrom) {
      const [day, month, year] = rule.validFrom.split('/');
      const validFrom = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      if (today < validFrom) return false;
    }
    if (rule.validTo) {
      const [day, month, year] = rule.validTo.split('/');
      const validTo = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      if (today > validTo) return false;
    }
  }

  // Check all conditions
  return rule.conditions.every(condition => {
    switch (condition.field) {
      case 'quantity':
        return evaluateCondition(quantity, condition.operator, condition.value);
      case 'customer_type':
        return evaluateCondition(customerType, condition.operator, condition.value);
      case 'product_category':
        return productCategory ? evaluateCondition(productCategory, condition.operator, condition.value) : false;
      default:
        return true;
    }
  });
}

/**
 * Evaluate a condition
 */
function evaluateCondition(
  actualValue: string | number,
  operator: string,
  expectedValue: string | number | string[]
): boolean {
  switch (operator) {
    case 'gte':
      return Number(actualValue) >= Number(expectedValue);
    case 'lte':
      return Number(actualValue) <= Number(expectedValue);
    case 'eq':
      return actualValue === expectedValue;
    case 'in':
      return Array.isArray(expectedValue) ? expectedValue.includes(String(actualValue)) : false;
    default:
      return false;
  }
}

/**
 * Calculate discount amount
 */
function calculateDiscount(currentPrice: number, discount: Discount): number {
  let discountAmount = 0;

  switch (discount.type) {
    case 'percentage':
      discountAmount = (currentPrice * discount.value) / 100;
      if (discount.maxDiscount) {
        discountAmount = Math.min(discountAmount, discount.maxDiscount);
      }
      break;
    case 'fixed_amount':
      discountAmount = discount.value;
      break;
    case 'fixed_price':
      discountAmount = Math.max(0, currentPrice - discount.value);
      break;
  }

  return Math.min(discountAmount, currentPrice); // Never discount more than current price
}

/**
 * Get bulk discount tiers
 */
export function getBulkDiscountTiers(rules: PricingRule[] = defaultPricingRules) {
  return rules
    .filter(r => r.type === 'bulk_discount' && r.active)
    .sort((a, b) => {
      const qtyA = a.conditions.find(c => c.field === 'quantity')?.value as number || 0;
      const qtyB = b.conditions.find(c => c.field === 'quantity')?.value as number || 0;
      return qtyA - qtyB;
    })
    .map(r => ({
      quantity: r.conditions.find(c => c.field === 'quantity')?.value as number,
      discount: r.discount,
      name: r.name
    }));
}

/**
 * Suggest optimal quantity for best discount
 */
export function suggestOptimalQuantity(
  basePrice: number,
  currentQuantity: number,
  customerType: 'distributor' | 'wholesaler' | 'retailer',
  rules: PricingRule[] = defaultPricingRules
): {
  suggested: number;
  currentPricePerUnit: number;
  suggestedPricePerUnit: number;
  savings: number;
  savingsPercentage: number;
} | null {
  const tiers = getBulkDiscountTiers(rules);
  
  // Find next tier
  const nextTier = tiers.find(t => t.quantity > currentQuantity);
  
  if (!nextTier) return null; // Already at max tier
  
  const currentCalc = calculatePrice(basePrice, currentQuantity, customerType, undefined, rules);
  const suggestedCalc = calculatePrice(basePrice, nextTier.quantity, customerType, undefined, rules);
  
  const currentPricePerUnit = currentCalc.finalPrice / currentQuantity;
  const suggestedPricePerUnit = suggestedCalc.finalPrice / nextTier.quantity;
  
  const additionalUnits = nextTier.quantity - currentQuantity;
  const additionalCost = suggestedCalc.finalPrice - currentCalc.finalPrice;
  const potentialSavingsPerUnit = currentPricePerUnit - suggestedPricePerUnit;
  
  return {
    suggested: nextTier.quantity,
    currentPricePerUnit,
    suggestedPricePerUnit,
    savings: potentialSavingsPerUnit * nextTier.quantity,
    savingsPercentage: (potentialSavingsPerUnit / currentPricePerUnit) * 100
  };
}

/**
 * Calculate combo/bundle pricing
 */
export interface BundleItem {
  productId: string;
  quantity: number;
  basePrice: number;
}

export function calculateBundlePrice(
  items: BundleItem[],
  bundleDiscount: number = 10 // Default 10% bundle discount
): {
  originalTotal: number;
  bundleTotal: number;
  savings: number;
} {
  const originalTotal = items.reduce((sum, item) => sum + (item.basePrice * item.quantity), 0);
  const bundleTotal = originalTotal * (1 - bundleDiscount / 100);
  const savings = originalTotal - bundleTotal;
  
  return {
    originalTotal,
    bundleTotal,
    savings
  };
}
