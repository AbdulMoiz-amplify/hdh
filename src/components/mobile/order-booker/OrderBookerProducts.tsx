import { useState } from 'react';
import { Card, CardContent } from '../../ui/card';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Search, Filter, Package, DollarSign, Building2, Barcode } from 'lucide-react';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
}

interface OrderBookerProductsProps {
  user: User;
  company: Company;
}

const PRODUCTS_DATA = [
  { id: 'PRD-001', code: 'AN-001', name: 'Rice - Basmati 5kg', company: 'al_noor', category: 'Grocery', distPrice: 850, wholesalePrice: 920, retailPrice: 1050, stock: 'in_stock' },
  { id: 'PRD-002', code: 'AN-002', name: 'Cooking Oil - 5L', company: 'al_noor', category: 'Grocery', distPrice: 1200, wholesalePrice: 1280, retailPrice: 1380, stock: 'in_stock' },
  { id: 'PRD-003', code: 'FL-001', name: 'Coca Cola - 1.5L', company: 'falak', category: 'Beverages', distPrice: 95, wholesalePrice: 110, retailPrice: 130, stock: 'in_stock' },
  { id: 'PRD-004', code: 'FL-002', name: 'Pepsi - 1.5L', company: 'falak', category: 'Beverages', distPrice: 92, wholesalePrice: 108, retailPrice: 128, stock: 'low_stock' },
  { id: 'PRD-005', code: 'AN-003', name: 'Sugar - 1kg', company: 'al_noor', category: 'Grocery', distPrice: 120, wholesalePrice: 135, retailPrice: 148, stock: 'in_stock' },
  { id: 'PRD-006', code: 'FL-003', name: 'Sprite - 1.5L', company: 'falak', category: 'Beverages', distPrice: 95, wholesalePrice: 110, retailPrice: 130, stock: 'out_of_stock' },
];

export function OrderBookerProducts({ user, company }: OrderBookerProductsProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const getStockBadge = (stock: string) => {
    switch (stock) {
      case 'in_stock':
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 text-xs">In Stock</Badge>;
      case 'low_stock':
        return <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200 text-xs">Low Stock</Badge>;
      case 'out_of_stock':
        return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200 text-xs">Out of Stock</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
          <Input
            placeholder="Search or scan product..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" size="icon">
          <Barcode className="size-4" />
        </Button>
        <Button variant="outline" size="icon">
          <Filter className="size-4" />
        </Button>
      </div>

      {/* Products List */}
      <div className="space-y-3">
        <h2 className="text-sm text-gray-600">Products Catalog</h2>
        {PRODUCTS_DATA.map(product => (
          <Card key={product.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs">{product.code}</Badge>
                    <Badge 
                      variant="outline"
                      className={product.company === 'al_noor' 
                        ? 'bg-blue-50 text-blue-700 border-blue-200 text-xs' 
                        : 'bg-green-50 text-green-700 border-green-200 text-xs'
                      }
                    >
                      <Building2 className="size-3 mr-1" />
                      {product.company === 'al_noor' ? 'Al Noor' : 'Falak'}
                    </Badge>
                  </div>
                  <p className="text-sm">{product.name}</p>
                  <p className="text-xs text-gray-500 mt-1">{product.category}</p>
                </div>
                {getStockBadge(product.stock)}
              </div>

              <div className="grid grid-cols-3 gap-2 p-2 bg-gray-50 rounded-lg text-xs">
                <div>
                  <p className="text-gray-600">Distribution</p>
                  <p>PKR {product.distPrice}</p>
                </div>
                <div>
                  <p className="text-gray-600">Wholesale</p>
                  <p>PKR {product.wholesalePrice}</p>
                </div>
                <div>
                  <p className="text-gray-600">Retail</p>
                  <p>PKR {product.retailPrice}</p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  disabled={product.stock === 'out_of_stock'}
                >
                  <Package className="size-3 mr-2" />
                  Add to Order
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
