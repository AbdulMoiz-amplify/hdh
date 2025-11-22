/**
 * PHASE 3 - ORDER TEMPLATES & QUICK REORDER
 * Save and reuse common orders
 */

export interface OrderTemplate {
  id: string;
  name: string;
  description?: string;
  company: 'al_noor' | 'falak';
  customerId?: string; // Optional - can be customer-specific
  customerName?: string;
  priceGroup: 'distributor' | 'wholesaler' | 'retailer';
  items: TemplateItem[];
  totalAmount: number;
  createdBy: string;
  createdDate: string; // DD/MM/YYYY
  lastUsed?: string; // DD/MM/YYYY
  useCount: number;
  favorite: boolean;
  tags: string[];
}

export interface TemplateItem {
  productId: string;
  productName: string;
  category: string;
  quantity: number;
  unit: string;
  price: number;
  total: number;
}

/**
 * Create template from order
 */
export function createTemplateFromOrder(
  order: any,
  name: string,
  description?: string,
  userId?: string
): OrderTemplate {
  const today = new Date().toLocaleDateString('en-GB');
  
  return {
    id: `template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name,
    description,
    company: order.company,
    customerId: order.customerId,
    customerName: order.customerName,
    priceGroup: order.priceGroup,
    items: order.items.map((item: any) => ({
      productId: item.productId,
      productName: item.productName,
      category: item.category || 'General',
      quantity: item.quantity,
      unit: item.unit,
      price: item.price,
      total: item.total
    })),
    totalAmount: order.total,
    createdBy: userId || order.createdBy,
    createdDate: today,
    useCount: 0,
    favorite: false,
    tags: []
  };
}

/**
 * Default templates for common orders
 */
export const defaultTemplates: OrderTemplate[] = [
  {
    id: 'template-monthly-grocery',
    name: 'Monthly Grocery Essentials',
    description: 'Common monthly grocery stock for general stores',
    company: 'al_noor',
    priceGroup: 'wholesaler',
    items: [
      {
        productId: 'prod-rice-001',
        productName: 'Basmati Rice - Super',
        category: 'Grains',
        quantity: 50,
        unit: 'kg',
        price: 180,
        total: 9000
      },
      {
        productId: 'prod-flour-001',
        productName: 'Wheat Flour - Premium',
        category: 'Grains',
        quantity: 100,
        unit: 'kg',
        price: 75,
        total: 7500
      },
      {
        productId: 'prod-sugar-001',
        productName: 'White Sugar',
        category: 'Grocery',
        quantity: 40,
        unit: 'kg',
        price: 110,
        total: 4400
      },
      {
        productId: 'prod-oil-001',
        productName: 'Cooking Oil - 5L',
        category: 'Oils',
        quantity: 20,
        unit: 'bottle',
        price: 850,
        total: 17000
      },
      {
        productId: 'prod-tea-001',
        productName: 'Black Tea - Premium',
        category: 'Beverages',
        quantity: 25,
        unit: 'kg',
        price: 650,
        total: 16250
      }
    ],
    totalAmount: 54150,
    createdBy: 'system',
    createdDate: '01/11/2024',
    useCount: 0,
    favorite: true,
    tags: ['grocery', 'monthly', 'essentials']
  },
  {
    id: 'template-beverage-pack',
    name: 'Beverage Starter Pack',
    description: 'Popular beverages for retail shops',
    company: 'falak',
    priceGroup: 'retailer',
    items: [
      {
        productId: 'bev-cola-001',
        productName: 'Cola - 1.5L',
        category: 'Soft Drinks',
        quantity: 48,
        unit: 'bottle',
        price: 120,
        total: 5760
      },
      {
        productId: 'bev-juice-001',
        productName: 'Mango Juice - 1L',
        category: 'Juices',
        quantity: 36,
        unit: 'pack',
        price: 150,
        total: 5400
      },
      {
        productId: 'bev-water-001',
        productName: 'Mineral Water - 1.5L',
        category: 'Water',
        quantity: 60,
        unit: 'bottle',
        price: 50,
        total: 3000
      },
      {
        productId: 'bev-energy-001',
        productName: 'Energy Drink - 250ml',
        category: 'Energy Drinks',
        quantity: 24,
        unit: 'can',
        price: 180,
        total: 4320
      }
    ],
    totalAmount: 18480,
    createdBy: 'system',
    createdDate: '01/11/2024',
    useCount: 0,
    favorite: true,
    tags: ['beverages', 'retail', 'popular']
  },
  {
    id: 'template-snacks-combo',
    name: 'Snacks Combo Pack',
    description: 'Popular snacks for wholesalers',
    company: 'al_noor',
    priceGroup: 'distributor',
    items: [
      {
        productId: 'snk-chips-001',
        productName: 'Potato Chips - Family Pack',
        category: 'Snacks',
        quantity: 100,
        unit: 'pack',
        price: 85,
        total: 8500
      },
      {
        productId: 'snk-biscuit-001',
        productName: 'Cream Biscuits - Assorted',
        category: 'Biscuits',
        quantity: 120,
        unit: 'pack',
        price: 45,
        total: 5400
      },
      {
        productId: 'snk-chocolate-001',
        productName: 'Chocolate Bars - Mixed',
        category: 'Confectionery',
        quantity: 80,
        unit: 'pack',
        price: 95,
        total: 7600
      }
    ],
    totalAmount: 21500,
    createdBy: 'system',
    createdDate: '01/11/2024',
    useCount: 0,
    favorite: false,
    tags: ['snacks', 'wholesale', 'popular']
  }
];

/**
 * Find templates by criteria
 */
export function findTemplates(
  templates: OrderTemplate[],
  filters: {
    company?: 'al_noor' | 'falak';
    customerId?: string;
    priceGroup?: string;
    favorite?: boolean;
    search?: string;
  }
): OrderTemplate[] {
  return templates.filter(template => {
    if (filters.company && template.company !== filters.company) return false;
    if (filters.customerId && template.customerId !== filters.customerId) return false;
    if (filters.priceGroup && template.priceGroup !== filters.priceGroup) return false;
    if (filters.favorite !== undefined && template.favorite !== filters.favorite) return false;
    if (filters.search) {
      const search = filters.search.toLowerCase();
      return (
        template.name.toLowerCase().includes(search) ||
        (template.description?.toLowerCase().includes(search)) ||
        template.tags.some(tag => tag.toLowerCase().includes(search))
      );
    }
    return true;
  });
}

/**
 * Get most used templates
 */
export function getMostUsedTemplates(
  templates: OrderTemplate[],
  limit: number = 5
): OrderTemplate[] {
  return [...templates]
    .sort((a, b) => b.useCount - a.useCount)
    .slice(0, limit);
}

/**
 * Get recently used templates
 */
export function getRecentTemplates(
  templates: OrderTemplate[],
  limit: number = 5
): OrderTemplate[] {
  return [...templates]
    .filter(t => t.lastUsed)
    .sort((a, b) => {
      if (!a.lastUsed || !b.lastUsed) return 0;
      const [dayA, monthA, yearA] = a.lastUsed.split('/');
      const [dayB, monthB, yearB] = b.lastUsed.split('/');
      const dateA = new Date(parseInt(yearA), parseInt(monthA) - 1, parseInt(dayA));
      const dateB = new Date(parseInt(yearB), parseInt(monthB) - 1, parseInt(dayB));
      return dateB.getTime() - dateA.getTime();
    })
    .slice(0, limit);
}

/**
 * Update template usage
 */
export function markTemplateAsUsed(template: OrderTemplate): OrderTemplate {
  return {
    ...template,
    lastUsed: new Date().toLocaleDateString('en-GB'),
    useCount: template.useCount + 1
  };
}

/**
 * Suggest templates based on customer history
 */
export function suggestTemplatesForCustomer(
  customerId: string,
  customerOrders: any[],
  allTemplates: OrderTemplate[]
): OrderTemplate[] {
  // Get customer's most common products
  const productFrequency: Record<string, number> = {};
  
  customerOrders.forEach(order => {
    order.items.forEach((item: any) => {
      productFrequency[item.productId] = (productFrequency[item.productId] || 0) + 1;
    });
  });

  // Find templates with matching products
  const scoredTemplates = allTemplates.map(template => {
    let score = 0;
    template.items.forEach(item => {
      if (productFrequency[item.productId]) {
        score += productFrequency[item.productId];
      }
    });
    return { template, score };
  });

  return scoredTemplates
    .filter(st => st.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(st => st.template);
}
