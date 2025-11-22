import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { AdvancedSearch } from './AdvancedSearch';
import { BulkActions, useBulkSelection, SelectableRow } from './BulkActions';
import { DataExport } from './DataExport';
import { SmartSort } from './SmartSort';
import { useDataQuery, SearchConfig } from '../../lib/search-engine';
import { useDataStore } from '../../lib/data-store';
import { Package, ShoppingCart, TrendingUp, DollarSign } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';

type Company = 'al_noor' | 'falak';

interface SearchDemoProps {
  company: Company;
}

export function SearchDemo({ company }: SearchDemoProps) {
  const { orders, stock, products } = useDataStore();
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'inventory'>('orders');

  // Get company-specific data
  const companyOrders = orders.filter(o => o.company === company);
  const companyStock = stock.filter(s => s.company === company);
  const companyProducts = products.filter(p => p.company === company);

  // Orders search & filter
  const ordersQuery = useDataQuery({
    data: companyOrders,
    searchConfig: {
      fields: ['orderNo', 'customerName', 'status'],
      fuzzy: true,
      minScore: 0.3
    }
  });

  // Products search & filter
  const productsQuery = useDataQuery({
    data: companyProducts,
    searchConfig: {
      fields: ['name', 'code', 'category'],
      fuzzy: true,
      minScore: 0.3
    }
  });

  // Inventory search & filter
  const inventoryQuery = useDataQuery({
    data: companyStock,
    searchConfig: {
      fields: ['productName', 'warehouse', 'branch'],
      fuzzy: true,
      minScore: 0.3
    }
  });

  // Bulk selection
  const orderSelection = useBulkSelection(ordersQuery.results);
  const productSelection = useBulkSelection(productsQuery.results);
  const inventorySelection = useBulkSelection(inventoryQuery.results);

  // Get current query based on tab
  const getCurrentQuery = () => {
    switch (activeTab) {
      case 'orders': return ordersQuery;
      case 'products': return productsQuery;
      case 'inventory': return inventoryQuery;
    }
  };

  const getCurrentSelection = () => {
    switch (activeTab) {
      case 'orders': return orderSelection;
      case 'products': return productSelection;
      case 'inventory': return inventorySelection;
    }
  };

  const query = getCurrentQuery();
  const selection = getCurrentSelection();

  // Field definitions for export
  const getExportFields = () => {
    switch (activeTab) {
      case 'orders':
        return [
          { key: 'orderNo', label: 'Order No' },
          { key: 'customerName', label: 'Customer' },
          { key: 'date', label: 'Date' },
          { key: 'status', label: 'Status' },
          { key: 'total', label: 'Total' },
          { key: 'priceGroup', label: 'Price Group' }
        ];
      case 'products':
        return [
          { key: 'code', label: 'Code' },
          { key: 'name', label: 'Name' },
          { key: 'category', label: 'Category' },
          { key: 'distributorPrice', label: 'Distributor Price' },
          { key: 'wholesalePrice', label: 'Wholesale Price' },
          { key: 'retailPrice', label: 'Retail Price' }
        ];
      case 'inventory':
        return [
          { key: 'productName', label: 'Product' },
          { key: 'warehouse', label: 'Warehouse' },
          { key: 'branch', label: 'Branch' },
          { key: 'quantity', label: 'Quantity' },
          { key: 'minLevel', label: 'Min Level' },
          { key: 'maxLevel', label: 'Max Level' }
        ];
    }
  };

  // Sort field definitions
  const getSortFields = () => {
    switch (activeTab) {
      case 'orders':
        return [
          { key: 'orderNo', label: 'Order No', type: 'text' as const },
          { key: 'customerName', label: 'Customer', type: 'text' as const },
          { key: 'date', label: 'Date', type: 'date' as const },
          { key: 'total', label: 'Total', type: 'number' as const }
        ];
      case 'products':
        return [
          { key: 'name', label: 'Name', type: 'text' as const },
          { key: 'code', label: 'Code', type: 'text' as const },
          { key: 'category', label: 'Category', type: 'text' as const },
          { key: 'retailPrice', label: 'Price', type: 'number' as const }
        ];
      case 'inventory':
        return [
          { key: 'productName', label: 'Product', type: 'text' as const },
          { key: 'quantity', label: 'Quantity', type: 'number' as const },
          { key: 'warehouse', label: 'Warehouse', type: 'text' as const }
        ];
    }
  };

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-t-4 border-t-indigo-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Advanced Search & Data Management</CardTitle>
              <CardDescription>
                Search, filter, sort, and export your data with powerful tools
              </CardDescription>
            </div>
            <Badge variant="outline" className={`bg-gradient-to-r ${gradientColor} text-white border-0`}>
              Phase 5
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Tab navigation */}
      <div className="flex gap-2">
        {(['orders', 'products', 'inventory'] as const).map((tab) => {
          const icons = {
            orders: ShoppingCart,
            products: Package,
            inventory: TrendingUp
          };
          const Icon = icons[tab];
          
          return (
            <Button
              key={tab}
              variant={activeTab === tab ? 'default' : 'outline'}
              onClick={() => setActiveTab(tab)}
              className="capitalize"
            >
              <Icon className="size-4 mr-2" />
              {tab}
            </Button>
          );
        })}
      </div>

      {/* Search bar */}
      <AdvancedSearch
        value={query.searchQuery}
        onChange={query.setSearchQuery}
        onFilter={(filters) => {
          query.clearFilters();
          filters.forEach(f => query.addFilter(f));
        }}
        filters={query.filters}
        placeholder={`Search ${activeTab}...`}
        showPresets={true}
        recentSearches={['ORD-001', 'Basmati Rice', 'Pending orders']}
        suggestions={['High value orders', 'Low stock items', 'This month']}
      />

      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Sort */}
          <SmartSort
            currentSort={query.sort}
            onSortChange={query.updateSort}
            availableFields={getSortFields()}
            multiSort={true}
          />

          {/* Results count */}
          <Badge variant="outline" className="text-base px-3 py-1">
            {query.totalResults} results
            {query.hasActiveFilters && ' (filtered)'}
            {query.hasActiveSearch && ' (searched)'}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {/* Export */}
          <DataExport
            data={query.results}
            availableFields={getExportFields()}
          />
        </div>
      </div>

      {/* Bulk actions */}
      <BulkActions
        selectedIds={selection.selectedIds}
        totalItems={query.results.length}
        onSelectAll={selection.selectAll}
        onClearSelection={selection.clearSelection}
        position="sticky"
      />

      {/* Results */}
      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {query.results.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Package className="size-12 mx-auto mb-3 opacity-50" />
                <p>No results found</p>
                <p className="text-sm">Try adjusting your search or filters</p>
              </div>
            ) : (
              query.results.map((item: any, index: number) => (
                <SelectableRow
                  key={item.id}
                  id={item.id}
                  isSelected={selection.isSelected(item.id)}
                  onToggle={selection.toggleSelection}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className="p-4"
                  >
                    {activeTab === 'orders' && (
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{item.orderNo}</div>
                          <div className="text-sm text-muted-foreground">{item.customerName}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">PKR {item.total.toLocaleString()}</div>
                          <Badge variant="outline">{item.status}</Badge>
                        </div>
                      </div>
                    )}

                    {activeTab === 'products' && (
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-sm text-muted-foreground">{item.code} • {item.category}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">PKR {item.retailPrice.toLocaleString()}</div>
                          <div className="text-xs text-muted-foreground">Retail Price</div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'inventory' && (
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{item.productName}</div>
                          <div className="text-sm text-muted-foreground">{item.warehouse} • {item.branch}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{item.quantity} units</div>
                          <Badge 
                            variant={item.quantity <= item.minLevel ? 'destructive' : 'outline'}
                          >
                            {item.quantity <= item.minLevel ? 'Low Stock' : 'In Stock'}
                          </Badge>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </SelectableRow>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
