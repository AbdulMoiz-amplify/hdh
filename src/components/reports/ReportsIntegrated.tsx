import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { TrendingUp, Package, Users, DollarSign, Download, Calendar, BarChart3, PieChart } from 'lucide-react';
import { motion } from 'motion/react';
import { useDataStore } from '../../lib/data-store';
import { generateSalesReport, generateStockReport } from '../../lib/enhancements-utils';

type Company = 'al_noor' | 'falak';

interface ReportsProps {
  company: Company;
}

export function ReportsIntegrated({ company }: ReportsProps) {
  const { products, customers, orders, posTransactions, stock } = useDataStore();
  const [reportType, setReportType] = useState<'sales' | 'stock'>('sales');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Filter data by company
  const companyProducts = products.filter(p => p.company === company);
  const companyCustomers = customers.filter(c => c.company === company);
  const companyOrders = orders.filter(o => o.company === company);
  const companyPOS = posTransactions.filter(t => t.company === company);
  const companyStock = stock.filter(s => s.company === company);

  // Generate reports
  const salesReport = generateSalesReport(
    companyOrders,
    companyPOS,
    companyProducts,
    companyCustomers,
    startDate,
    endDate
  );

  const stockReport = generateStockReport(companyProducts, companyStock);

  const handleExport = () => {
    // In production, this would generate and download a file
    const reportData = reportType === 'sales' ? salesReport : stockReport;
    console.log('Exporting report:', reportData);
    
    // Create CSV content
    let csvContent = '';
    if (reportType === 'sales') {
      csvContent = `Sales Report - ${salesReport.period}\n\n`;
      csvContent += `Total Sales,PKR ${salesReport.totalSales.toLocaleString()}\n`;
      csvContent += `Total Orders,${salesReport.totalOrders}\n`;
      csvContent += `Total Customers,${salesReport.totalCustomers}\n`;
      csvContent += `Average Order Value,PKR ${salesReport.averageOrderValue.toLocaleString()}\n\n`;
      csvContent += `Top Products\n`;
      csvContent += `Product,Quantity Sold,Revenue\n`;
      salesReport.topProducts.forEach(p => {
        csvContent += `${p.productName},${p.quantitySold},PKR ${p.revenue.toLocaleString()}\n`;
      });
    } else {
      csvContent = `Stock Report\n\n`;
      csvContent += `Total Products,${stockReport.totalProducts}\n`;
      csvContent += `Total Stock Value,PKR ${stockReport.totalStockValue.toLocaleString()}\n`;
      csvContent += `Low Stock Items,${stockReport.lowStockItems}\n`;
      csvContent += `Out of Stock Items,${stockReport.outOfStockItems}\n\n`;
      csvContent += `Product,Warehouse,Available,Min Level,Value,Status\n`;
      stockReport.itemDetails.forEach(item => {
        csvContent += `${item.productName},${item.warehouse},${item.available},${item.minLevel},PKR ${item.value.toLocaleString()},${item.status}\n`;
      });
    }

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportType}-report-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl tracking-tight">Business Reports</h1>
          <p className="text-muted-foreground mt-2">Comprehensive business insights and analytics</p>
        </motion.div>
        <Button onClick={handleExport}>
          <Download className="size-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Report Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Report Parameters</CardTitle>
          <CardDescription>Configure your report settings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Report Type</Label>
              <Select value={reportType} onValueChange={(v) => setReportType(v as 'sales' | 'stock')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="size-4" />
                      Sales Report
                    </div>
                  </SelectItem>
                  <SelectItem value="stock">
                    <div className="flex items-center gap-2">
                      <Package className="size-4" />
                      Stock Report
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Content */}
      <Tabs value={reportType} onValueChange={(v) => setReportType(v as 'sales' | 'stock')}>
        <TabsList>
          <TabsTrigger value="sales">
            <TrendingUp className="size-4 mr-2" />
            Sales Report
          </TabsTrigger>
          <TabsTrigger value="stock">
            <Package className="size-4 mr-2" />
            Stock Report
          </TabsTrigger>
        </TabsList>

        {/* Sales Report */}
        <TabsContent value="sales" className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-4 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Sales</p>
                    <p className="text-2xl font-bold text-emerald-600">
                      PKR {salesReport.totalSales.toLocaleString()}
                    </p>
                  </div>
                  <DollarSign className="size-8 text-emerald-600 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
                    <p className="text-2xl font-bold">{salesReport.totalOrders}</p>
                  </div>
                  <BarChart3 className="size-8 text-indigo-600 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Customers</p>
                    <p className="text-2xl font-bold">{salesReport.totalCustomers}</p>
                  </div>
                  <Users className="size-8 text-purple-600 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Avg Order Value</p>
                    <p className="text-2xl font-bold">
                      PKR {Math.round(salesReport.averageOrderValue).toLocaleString()}
                    </p>
                  </div>
                  <PieChart className="size-8 text-amber-600 opacity-20" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sales by Business Type */}
          <Card>
            <CardHeader>
              <CardTitle>Sales by Business Type</CardTitle>
              <CardDescription>Revenue breakdown by customer type</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Business Type</TableHead>
                    <TableHead className="text-right">Orders</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Avg Order</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(salesReport.byBusinessType).map(([type, data]) => (
                    <TableRow key={type}>
                      <TableCell className="capitalize font-medium">{type}</TableCell>
                      <TableCell className="text-right">{data.orders}</TableCell>
                      <TableCell className="text-right font-bold">
                        PKR {data.sales.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        PKR {data.orders > 0 ? Math.round(data.sales / data.orders).toLocaleString() : 0}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle>Top Selling Products</CardTitle>
              <CardDescription>Best performing products by revenue</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Quantity Sold</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salesReport.topProducts.map((product, index) => (
                    <TableRow key={product.productId}>
                      <TableCell>
                        <Badge variant="outline">{index + 1}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">{product.productName}</TableCell>
                      <TableCell className="text-right font-mono">{product.quantitySold}</TableCell>
                      <TableCell className="text-right font-bold text-emerald-600">
                        PKR {product.revenue.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Top Customers */}
          <Card>
            <CardHeader>
              <CardTitle>Top Customers</CardTitle>
              <CardDescription>Highest spending customers</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead className="text-right">Orders</TableHead>
                    <TableHead className="text-right">Total Spent</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salesReport.topCustomers.map((customer, index) => (
                    <TableRow key={customer.customerId}>
                      <TableCell>
                        <Badge variant="outline">{index + 1}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">{customer.customerName}</TableCell>
                      <TableCell className="text-right font-mono">{customer.orderCount}</TableCell>
                      <TableCell className="text-right font-bold text-emerald-600">
                        PKR {customer.totalSpent.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Stock Report */}
        <TabsContent value="stock" className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-4 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Products</p>
                    <p className="text-2xl font-bold">{stockReport.totalProducts}</p>
                  </div>
                  <Package className="size-8 text-indigo-600 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Stock Value</p>
                    <p className="text-2xl font-bold text-emerald-600">
                      PKR {Math.round(stockReport.totalStockValue).toLocaleString()}
                    </p>
                  </div>
                  <DollarSign className="size-8 text-emerald-600 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Low Stock</p>
                    <p className="text-2xl font-bold text-amber-600">{stockReport.lowStockItems}</p>
                  </div>
                  <TrendingUp className="size-8 text-amber-600 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Out of Stock</p>
                    <p className="text-2xl font-bold text-red-600">{stockReport.outOfStockItems}</p>
                  </div>
                  <Package className="size-8 text-red-600 opacity-20" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stock by Warehouse */}
          <Card>
            <CardHeader>
              <CardTitle>Stock by Warehouse</CardTitle>
              <CardDescription>Inventory distribution across warehouses</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Warehouse</TableHead>
                    <TableHead className="text-right">Total Items</TableHead>
                    <TableHead className="text-right">Stock Value</TableHead>
                    <TableHead className="text-right">Low Stock</TableHead>
                    <TableHead className="text-right">Out of Stock</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(stockReport.byWarehouse).map(([warehouse, data]) => (
                    <TableRow key={warehouse}>
                      <TableCell className="font-medium">{warehouse}</TableCell>
                      <TableCell className="text-right">{data.totalItems}</TableCell>
                      <TableCell className="text-right font-bold">
                        PKR {Math.round(data.stockValue).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="bg-amber-50 text-amber-700">
                          {data.lowStock}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="bg-red-50 text-red-700">
                          {data.outOfStock}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Detailed Stock Items */}
          <Card>
            <CardHeader>
              <CardTitle>Stock Details</CardTitle>
              <CardDescription>Complete inventory breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Warehouse</TableHead>
                    <TableHead className="text-right">Available</TableHead>
                    <TableHead className="text-right">Reserved</TableHead>
                    <TableHead className="text-right">Min Level</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stockReport.itemDetails.slice(0, 50).map((item) => (
                    <TableRow key={`${item.productId}-${item.warehouse}`}>
                      <TableCell className="font-medium">{item.productName}</TableCell>
                      <TableCell>{item.warehouse}</TableCell>
                      <TableCell className="text-right font-mono">{item.available}</TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">
                        {item.reserved}
                      </TableCell>
                      <TableCell className="text-right font-mono">{item.minLevel}</TableCell>
                      <TableCell className="text-right font-bold">
                        PKR {Math.round(item.value).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        {item.status === 'out' && (
                          <Badge className="bg-red-600 text-white">Out</Badge>
                        )}
                        {item.status === 'low' && (
                          <Badge className="bg-amber-600 text-white">Low</Badge>
                        )}
                        {item.status === 'good' && (
                          <Badge className="bg-green-600 text-white">Good</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
