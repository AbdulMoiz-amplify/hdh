import { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Separator } from '../ui/separator';
import {
  Users,
  Package,
  MapPin,
  Building2,
  Plus,
  Search,
  Download,
  Edit,
  Trash2,
  Eye,
  UserPlus,
  PackagePlus,
  CheckCircle,
  XCircle,
  Phone,
  Mail,
  CreditCard,
  MapPinned,
  Save,
  X,
  Upload
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';
import { ImportDialog } from '../ImportDialog';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
}

interface MasterDataProps {
  user: User;
  company: Company;
}

interface Customer {
  id: string;
  name: string;
  shopName: string;
  route: string;
  area: string;
  creditLimit: number;
  balance: number;
  status: 'active' | 'inactive';
  phone: string;
  email?: string;
  cnic?: string;
  address?: string;
  priceGroup?: 'distribution' | 'wholesale' | 'retail';
}

interface Product {
  id: string;
  name: string;
  code: string;
  category: string;
  distPrice: number;
  wholePrice: number;
  retailPrice: number;
  unit: string;
  status: 'active' | 'inactive';
  description?: string;
  minStock?: number;
  maxStock?: number;
  barcode?: string;
}

interface Route {
  id: string;
  name: string;
  area: string;
  customers: number;
  active: boolean;
  orderBooker?: string;
  deliveryBoy?: string;
}

interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number;
  manager: string;
  status: 'active' | 'inactive';
  type: 'main' | 'branch';
}

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'C-001', name: 'Zahid Ahmed', shopName: 'Zahid Traders', route: 'RT-001', area: 'Gulshan', creditLimit: 500000, balance: 125000, status: 'active', phone: '0300-1234567', email: 'zahid@example.com', cnic: '42101-1234567-1', address: 'Shop 12, Main Market, Gulshan-e-Iqbal', priceGroup: 'wholesale' },
  { id: 'C-002', name: 'Ahmed Ali', shopName: 'Ahmed Store', route: 'RT-001', area: 'Bahadurabad', creditLimit: 300000, balance: 45000, status: 'active', phone: '0321-9876543', email: 'ahmed@example.com', cnic: '42101-9876543-2', address: 'Plot 45, Bahadurabad', priceGroup: 'distribution' },
  { id: 'C-003', name: 'Bilal Hassan', shopName: 'Bilal Mart', route: 'RT-002', area: 'North Nazimabad', creditLimit: 400000, balance: 280000, status: 'active', phone: '0333-5556677', email: 'bilal@example.com', cnic: '42101-5556677-3', address: 'Block A, North Nazimabad', priceGroup: 'wholesale' },
  { id: 'C-004', name: 'Khan Traders', shopName: 'Khan General Store', route: 'RT-001', area: 'Clifton', creditLimit: 250000, balance: 15000, status: 'active', phone: '0345-1112233', priceGroup: 'retail' },
  { id: 'C-005', name: 'City Mart', shopName: 'City Store', route: 'RT-002', area: 'DHA', creditLimit: 600000, balance: 520000, status: 'inactive', phone: '0322-4445566', priceGroup: 'distribution' },
];

const INITIAL_PRODUCTS: Product[] = [
  { id: 'P-001', name: 'Tapal Tea 900g', code: 'AN-TEA-001', category: 'Beverages', distPrice: 750, wholePrice: 820, retailPrice: 850, unit: 'Pack', status: 'active', description: 'Premium quality tea', minStock: 50, maxStock: 500, barcode: '8964000110027' },
  { id: 'P-002', name: 'National Salt 800g', code: 'AN-SPICE-002', category: 'Spices', distPrice: 40, wholePrice: 43, retailPrice: 45, unit: 'Pack', status: 'active', description: 'Iodized salt', minStock: 100, maxStock: 1000, barcode: '8964000110034' },
  { id: 'P-003', name: 'Dalda Oil 1L', code: 'AN-OIL-003', category: 'Oils & Ghee', distPrice: 620, wholePrice: 660, retailPrice: 680, unit: 'Bottle', status: 'active', description: 'Cooking oil', minStock: 30, maxStock: 300, barcode: '8964000110041' },
  { id: 'P-004', name: 'Coca Cola 1.5L', code: 'FL-BEV-001', category: 'Beverages', distPrice: 80, wholePrice: 90, retailPrice: 95, unit: 'Bottle', status: 'active', description: 'Carbonated soft drink', minStock: 100, maxStock: 1000, barcode: '8964000110058' },
  { id: 'P-005', name: 'Rice Basmati 5kg', code: 'AN-RICE-001', category: 'Rice', distPrice: 850, wholePrice: 920, retailPrice: 950, unit: 'Bag', status: 'active', description: 'Premium basmati rice', minStock: 25, maxStock: 250, barcode: '8964000110065' },
];

const ROUTES_DATA: Route[] = [
  { id: 'RT-001', name: 'Route 001', area: 'Gulshan, Bahadurabad, Clifton', customers: 45, active: true, orderBooker: 'Kamran Ali', deliveryBoy: 'Hassan Ahmed' },
  { id: 'RT-002', name: 'Route 002', area: 'North Nazimabad, DHA', customers: 38, active: true, orderBooker: 'Salman Khan', deliveryBoy: 'Ali Raza' },
  { id: 'RT-003', name: 'Route 003', area: 'Saddar, Tariq Road', customers: 52, active: true, orderBooker: 'Imran Sheikh', deliveryBoy: 'Usman Malik' },
];

const WAREHOUSES_DATA: Warehouse[] = [
  { id: 'WH-001', name: 'Main Warehouse - Karachi', location: 'Site Area, Karachi', capacity: 50000, manager: 'Rashid Mahmood', status: 'active', type: 'main' },
  { id: 'WH-002', name: 'Branch Warehouse - Gulshan', location: 'Gulshan-e-Iqbal', capacity: 15000, manager: 'Asif Khan', status: 'active', type: 'branch' },
  { id: 'WH-003', name: 'Branch Warehouse - North', location: 'North Nazimabad', capacity: 12000, manager: 'Fahad Ahmed', status: 'active', type: 'branch' },
];

export function MasterData({ user, company }: MasterDataProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [routes, setRoutes] = useState<Route[]>(ROUTES_DATA);
  const [warehouses, setWarehouses] = useState<Warehouse[]>(WAREHOUSES_DATA);
  
  // Dialog states
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [isRouteDialogOpen, setIsRouteDialogOpen] = useState(false);
  const [isWarehouseDialogOpen, setIsWarehouseDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'view' | 'create' | 'edit'>('view');
  
  // Import dialog states
  const [isCustomerImportOpen, setIsCustomerImportOpen] = useState(false);
  const [isProductImportOpen, setIsProductImportOpen] = useState(false);
  const [isRouteImportOpen, setIsRouteImportOpen] = useState(false);
  const [isWarehouseImportOpen, setIsWarehouseImportOpen] = useState(false);
  
  // Selected items
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);

  // Form states
  const [customerForm, setCustomerForm] = useState<Partial<Customer>>({});
  const [productForm, setProductForm] = useState<Partial<Product>>({});
  const [routeForm, setRouteForm] = useState<Partial<Route>>({});
  const [warehouseForm, setWarehouseForm] = useState<Partial<Warehouse>>({});

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.shopName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  // Customer handlers
  const handleViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setCustomerForm(customer);
    setViewMode('view');
    setIsCustomerDialogOpen(true);
  };

  const handleCreateCustomer = () => {
    setSelectedCustomer(null);
    setCustomerForm({ status: 'active', priceGroup: 'wholesale' });
    setViewMode('create');
    setIsCustomerDialogOpen(true);
  };

  const handleEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setCustomerForm(customer);
    setViewMode('edit');
    setIsCustomerDialogOpen(true);
  };

  const handleSaveCustomer = () => {
    if (viewMode === 'create') {
      const newCustomer: Customer = {
        id: `C-${String(customers.length + 1).padStart(3, '0')}`,
        name: customerForm.name || '',
        shopName: customerForm.shopName || '',
        route: customerForm.route || '',
        area: customerForm.area || '',
        creditLimit: customerForm.creditLimit || 0,
        balance: 0,
        status: customerForm.status || 'active',
        phone: customerForm.phone || '',
        email: customerForm.email,
        cnic: customerForm.cnic,
        address: customerForm.address,
        priceGroup: customerForm.priceGroup || 'wholesale',
      };
      setCustomers([...customers, newCustomer]);
      toast.success('Customer created successfully');
    } else if (viewMode === 'edit' && selectedCustomer) {
      setCustomers(customers.map(c => c.id === selectedCustomer.id ? { ...c, ...customerForm } : c));
      toast.success('Customer updated successfully');
    }
    setIsCustomerDialogOpen(false);
  };

  const handleDeleteCustomer = (customerId: string) => {
    if (confirm('Are you sure you want to delete this customer?')) {
      setCustomers(customers.filter(c => c.id !== customerId));
      toast.success('Customer deleted successfully');
      setIsCustomerDialogOpen(false);
    }
  };

  // Product handlers
  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product);
    setProductForm(product);
    setViewMode('view');
    setIsProductDialogOpen(true);
  };

  const handleCreateProduct = () => {
    setSelectedProduct(null);
    setProductForm({ status: 'active', unit: 'Pack' });
    setViewMode('create');
    setIsProductDialogOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setProductForm(product);
    setViewMode('edit');
    setIsProductDialogOpen(true);
  };

  const handleSaveProduct = () => {
    if (viewMode === 'create') {
      const newProduct: Product = {
        id: `P-${String(products.length + 1).padStart(3, '0')}`,
        name: productForm.name || '',
        code: productForm.code || '',
        category: productForm.category || '',
        distPrice: productForm.distPrice || 0,
        wholePrice: productForm.wholePrice || 0,
        retailPrice: productForm.retailPrice || 0,
        unit: productForm.unit || 'Pack',
        status: productForm.status || 'active',
        description: productForm.description,
        minStock: productForm.minStock,
        maxStock: productForm.maxStock,
        barcode: productForm.barcode,
      };
      setProducts([...products, newProduct]);
      toast.success('Product created successfully');
    } else if (viewMode === 'edit' && selectedProduct) {
      setProducts(products.map(p => p.id === selectedProduct.id ? { ...p, ...productForm } : p));
      toast.success('Product updated successfully');
    }
    setIsProductDialogOpen(false);
  };

  const handleDeleteProduct = (productId: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      setProducts(products.filter(p => p.id !== productId));
      toast.success('Product deleted successfully');
      setIsProductDialogOpen(false);
    }
  };

  // Route handlers
  const handleViewRoute = (route: Route) => {
    setSelectedRoute(route);
    setRouteForm(route);
    setViewMode('view');
    setIsRouteDialogOpen(true);
  };

  const handleCreateRoute = () => {
    setSelectedRoute(null);
    setRouteForm({ active: true });
    setViewMode('create');
    setIsRouteDialogOpen(true);
  };

  const handleSaveRoute = () => {
    if (viewMode === 'create') {
      const newRoute: Route = {
        id: `RT-${String(routes.length + 1).padStart(3, '0')}`,
        name: routeForm.name || '',
        area: routeForm.area || '',
        customers: 0,
        active: routeForm.active ?? true,
        orderBooker: routeForm.orderBooker,
        deliveryBoy: routeForm.deliveryBoy,
      };
      setRoutes([...routes, newRoute]);
      toast.success('Route created successfully');
    } else if (viewMode === 'edit' && selectedRoute) {
      setRoutes(routes.map(r => r.id === selectedRoute.id ? { ...r, ...routeForm } : r));
      toast.success('Route updated successfully');
    }
    setIsRouteDialogOpen(false);
  };

  // Warehouse handlers
  const handleViewWarehouse = (warehouse: Warehouse) => {
    setSelectedWarehouse(warehouse);
    setWarehouseForm(warehouse);
    setViewMode('view');
    setIsWarehouseDialogOpen(true);
  };

  const handleCreateWarehouse = () => {
    setSelectedWarehouse(null);
    setWarehouseForm({ status: 'active', type: 'branch' });
    setViewMode('create');
    setIsWarehouseDialogOpen(true);
  };

  const handleSaveWarehouse = () => {
    if (viewMode === 'create') {
      const newWarehouse: Warehouse = {
        id: `WH-${String(warehouses.length + 1).padStart(3, '0')}`,
        name: warehouseForm.name || '',
        location: warehouseForm.location || '',
        capacity: warehouseForm.capacity || 0,
        manager: warehouseForm.manager || '',
        status: warehouseForm.status || 'active',
        type: warehouseForm.type || 'branch',
      };
      setWarehouses([...warehouses, newWarehouse]);
      toast.success('Warehouse created successfully');
    } else if (viewMode === 'edit' && selectedWarehouse) {
      setWarehouses(warehouses.map(w => w.id === selectedWarehouse.id ? { ...w, ...warehouseForm } : w));
      toast.success('Warehouse updated successfully');
    }
    setIsWarehouseDialogOpen(false);
  };

  // Import handlers
  const handleImportCustomers = async (data: any[]) => {
    try {
      const newCustomers: Customer[] = data.map((row, index) => ({
        id: `C-${String(customers.length + index + 1).padStart(3, '0')}`,
        name: row['Customer Name'] || '',
        shopName: row['Shop Name'] || '',
        route: row['Route'] || '',
        area: row['Area'] || '',
        creditLimit: Number(row['Credit Limit']) || 0,
        balance: 0,
        status: (row['Status'] || 'active') as 'active' | 'inactive',
        phone: row['Phone'] || '',
        email: row['Email'],
        cnic: row['CNIC'],
        address: row['Address'],
        priceGroup: (row['Price Group'] || 'wholesale') as 'distribution' | 'wholesale' | 'retail',
      }));
      
      setCustomers([...customers, ...newCustomers]);
      toast.success(`Successfully imported ${newCustomers.length} customers`);
      return { success: true, message: `Imported ${newCustomers.length} customers successfully` };
    } catch (error) {
      return { success: false, message: 'Failed to import customers', errors: [String(error)] };
    }
  };

  const handleImportProducts = async (data: any[]) => {
    try {
      const newProducts: Product[] = data.map((row, index) => ({
        id: `P-${String(products.length + index + 1).padStart(3, '0')}`,
        name: row['Product Name'] || '',
        code: row['Product Code'] || '',
        category: row['Category'] || '',
        distPrice: Number(row['Distribution Price']) || 0,
        wholePrice: Number(row['Wholesale Price']) || 0,
        retailPrice: Number(row['Retail Price']) || 0,
        unit: row['Unit'] || 'Pack',
        status: (row['Status'] || 'active') as 'active' | 'inactive',
        description: row['Description'],
        minStock: Number(row['Min Stock']),
        maxStock: Number(row['Max Stock']),
        barcode: row['Barcode'],
      }));
      
      setProducts([...products, ...newProducts]);
      toast.success(`Successfully imported ${newProducts.length} products`);
      return { success: true, message: `Imported ${newProducts.length} products successfully` };
    } catch (error) {
      return { success: false, message: 'Failed to import products', errors: [String(error)] };
    }
  };

  const handleImportRoutes = async (data: any[]) => {
    try {
      const newRoutes: Route[] = data.map((row, index) => ({
        id: `RT-${String(routes.length + index + 1).padStart(3, '0')}`,
        name: row['Route Name'] || '',
        area: row['Coverage Area'] || '',
        customers: 0,
        active: row['Status'] === 'Active',
        orderBooker: row['Order Booker'],
        deliveryBoy: row['Delivery Boy'],
      }));
      
      setRoutes([...routes, ...newRoutes]);
      toast.success(`Successfully imported ${newRoutes.length} routes`);
      return { success: true, message: `Imported ${newRoutes.length} routes successfully` };
    } catch (error) {
      return { success: false, message: 'Failed to import routes', errors: [String(error)] };
    }
  };

  const handleImportWarehouses = async (data: any[]) => {
    try {
      const newWarehouses: Warehouse[] = data.map((row, index) => ({
        id: `WH-${String(warehouses.length + index + 1).padStart(3, '0')}`,
        name: row['Warehouse Name'] || '',
        location: row['Location'] || '',
        capacity: Number(row['Capacity']) || 0,
        manager: row['Manager'] || '',
        status: (row['Status'] || 'active') as 'active' | 'inactive',
        type: (row['Type'] || 'branch') as 'main' | 'branch',
      }));
      
      setWarehouses([...warehouses, ...newWarehouses]);
      toast.success(`Successfully imported ${newWarehouses.length} warehouses`);
      return { success: true, message: `Imported ${newWarehouses.length} warehouses successfully` };
    } catch (error) {
      return { success: false, message: 'Failed to import warehouses', errors: [String(error)] };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl mb-2">Master Data</h1>
        <p className="text-gray-600">Manage customers, products, routes, and warehouses</p>
      </div>

      <Tabs defaultValue="customers" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="customers">
            <Users className="size-4 mr-2" />
            Customers
          </TabsTrigger>
          <TabsTrigger value="products">
            <Package className="size-4 mr-2" />
            Products
          </TabsTrigger>
          <TabsTrigger value="routes">
            <MapPin className="size-4 mr-2" />
            Routes
          </TabsTrigger>
          <TabsTrigger value="warehouses">
            <Building2 className="size-4 mr-2" />
            Warehouses
          </TabsTrigger>
        </TabsList>

        {/* Customers Tab */}
        <TabsContent value="customers" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Customers</CardTitle>
                  <CardDescription>Manage your customer database</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="size-4 mr-2" />
                    Export
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIsCustomerImportOpen(true)}
                  >
                    <Upload className="size-4 mr-2" />
                    Import
                  </Button>
                  <Button
                    size="sm"
                    className={`bg-gradient-to-r ${gradientColor} text-white`}
                    onClick={handleCreateCustomer}
                  >
                    <UserPlus className="size-4 mr-2" />
                    Add Customer
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                  <Input
                    placeholder="Search customers..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Customer Name</TableHead>
                        <TableHead>Shop Name</TableHead>
                        <TableHead>Route</TableHead>
                        <TableHead>Area</TableHead>
                        <TableHead>Credit Limit</TableHead>
                        <TableHead>Balance</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCustomers.map((customer) => (
                        <TableRow
                          key={customer.id}
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => handleViewCustomer(customer)}
                        >
                          <TableCell>{customer.id}</TableCell>
                          <TableCell>{customer.name}</TableCell>
                          <TableCell>{customer.shopName}</TableCell>
                          <TableCell>{customer.route}</TableCell>
                          <TableCell>{customer.area}</TableCell>
                          <TableCell>PKR {customer.creditLimit.toLocaleString()}</TableCell>
                          <TableCell>PKR {customer.balance.toLocaleString()}</TableCell>
                          <TableCell>
                            <Badge variant={customer.status === 'active' ? 'default' : 'secondary'}>
                              {customer.status}
                            </Badge>
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditCustomer(customer)}
                              >
                                <Edit className="size-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteCustomer(customer.id)}
                              >
                                <Trash2 className="size-4 text-red-500" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Products Tab */}
        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Products</CardTitle>
                  <CardDescription>Manage your product catalog</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="size-4 mr-2" />
                    Export
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIsProductImportOpen(true)}
                  >
                    <Upload className="size-4 mr-2" />
                    Import
                  </Button>
                  <Button
                    size="sm"
                    className={`bg-gradient-to-r ${gradientColor} text-white`}
                    onClick={handleCreateProduct}
                  >
                    <PackagePlus className="size-4 mr-2" />
                    Add Product
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                  <Input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Code</TableHead>
                        <TableHead>Product Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Dist. Price</TableHead>
                        <TableHead>Whole. Price</TableHead>
                        <TableHead>Retail Price</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProducts.map((product) => (
                        <TableRow
                          key={product.id}
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => handleViewProduct(product)}
                        >
                          <TableCell>{product.code}</TableCell>
                          <TableCell>{product.name}</TableCell>
                          <TableCell>{product.category}</TableCell>
                          <TableCell>PKR {product.distPrice}</TableCell>
                          <TableCell>PKR {product.wholePrice}</TableCell>
                          <TableCell>PKR {product.retailPrice}</TableCell>
                          <TableCell>{product.unit}</TableCell>
                          <TableCell>
                            <Badge variant={product.status === 'active' ? 'default' : 'secondary'}>
                              {product.status}
                            </Badge>
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditProduct(product)}
                              >
                                <Edit className="size-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteProduct(product.id)}
                              >
                                <Trash2 className="size-4 text-red-500" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Routes Tab */}
        <TabsContent value="routes" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Routes</CardTitle>
                  <CardDescription>Manage delivery routes</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIsRouteImportOpen(true)}
                  >
                    <Upload className="size-4 mr-2" />
                    Import
                  </Button>
                  <Button
                    size="sm"
                    className={`bg-gradient-to-r ${gradientColor} text-white`}
                    onClick={handleCreateRoute}
                  >
                    <Plus className="size-4 mr-2" />
                    Add Route
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Route ID</TableHead>
                      <TableHead>Route Name</TableHead>
                      <TableHead>Coverage Area</TableHead>
                      <TableHead>Order Booker</TableHead>
                      <TableHead>Delivery Boy</TableHead>
                      <TableHead>Customers</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {routes.map((route) => (
                      <TableRow
                        key={route.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => handleViewRoute(route)}
                      >
                        <TableCell>{route.id}</TableCell>
                        <TableCell>{route.name}</TableCell>
                        <TableCell>{route.area}</TableCell>
                        <TableCell>{route.orderBooker || '-'}</TableCell>
                        <TableCell>{route.deliveryBoy || '-'}</TableCell>
                        <TableCell>{route.customers}</TableCell>
                        <TableCell>
                          <Badge variant={route.active ? 'default' : 'secondary'}>
                            {route.active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Warehouses Tab */}
        <TabsContent value="warehouses" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Warehouses</CardTitle>
                  <CardDescription>Manage warehouse locations</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIsWarehouseImportOpen(true)}
                  >
                    <Upload className="size-4 mr-2" />
                    Import
                  </Button>
                  <Button
                    size="sm"
                    className={`bg-gradient-to-r ${gradientColor} text-white`}
                    onClick={handleCreateWarehouse}
                  >
                    <Plus className="size-4 mr-2" />
                    Add Warehouse
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Warehouse Name</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Capacity (sq ft)</TableHead>
                      <TableHead>Manager</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {warehouses.map((warehouse) => (
                      <TableRow
                        key={warehouse.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => handleViewWarehouse(warehouse)}
                      >
                        <TableCell>{warehouse.id}</TableCell>
                        <TableCell>{warehouse.name}</TableCell>
                        <TableCell>{warehouse.location}</TableCell>
                        <TableCell>
                          <Badge variant={warehouse.type === 'main' ? 'default' : 'secondary'}>
                            {warehouse.type}
                          </Badge>
                        </TableCell>
                        <TableCell>{warehouse.capacity.toLocaleString()}</TableCell>
                        <TableCell>{warehouse.manager}</TableCell>
                        <TableCell>
                          <Badge variant={warehouse.status === 'active' ? 'default' : 'secondary'}>
                            {warehouse.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Customer Dialog */}
      <Dialog open={isCustomerDialogOpen} onOpenChange={setIsCustomerDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {viewMode === 'view' ? 'Customer Details' : viewMode === 'create' ? 'Add New Customer' : 'Edit Customer'}
            </DialogTitle>
            <DialogDescription>
              {viewMode === 'view' ? 'View customer information' : viewMode === 'create' ? 'Create a new customer' : 'Update customer information'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Customer Name *</Label>
                <Input
                  value={customerForm.name || ''}
                  onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="Enter customer name"
                />
              </div>
              <div className="space-y-2">
                <Label>Shop Name *</Label>
                <Input
                  value={customerForm.shopName || ''}
                  onChange={(e) => setCustomerForm({ ...customerForm, shopName: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="Enter shop name"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phone *</Label>
                <Input
                  value={customerForm.phone || ''}
                  onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="03XX-XXXXXXX"
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={customerForm.email || ''}
                  onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="customer@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>CNIC</Label>
                <Input
                  value={customerForm.cnic || ''}
                  onChange={(e) => setCustomerForm({ ...customerForm, cnic: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="42101-XXXXXXX-X"
                />
              </div>
              <div className="space-y-2">
                <Label>Area *</Label>
                <Input
                  value={customerForm.area || ''}
                  onChange={(e) => setCustomerForm({ ...customerForm, area: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="Enter area"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Address</Label>
              <Textarea
                value={customerForm.address || ''}
                onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })}
                disabled={viewMode === 'view'}
                placeholder="Enter complete address"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Route *</Label>
                <Select
                  value={customerForm.route}
                  onValueChange={(value) => setCustomerForm({ ...customerForm, route: value })}
                  disabled={viewMode === 'view'}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select route" />
                  </SelectTrigger>
                  <SelectContent>
                    {routes.map((route) => (
                      <SelectItem key={route.id} value={route.id}>{route.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Price Group *</Label>
                <Select
                  value={customerForm.priceGroup}
                  onValueChange={(value: any) => setCustomerForm({ ...customerForm, priceGroup: value })}
                  disabled={viewMode === 'view'}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="distribution">Distribution</SelectItem>
                    <SelectItem value="wholesale">Wholesale</SelectItem>
                    <SelectItem value="retail">Retail</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status *</Label>
                <Select
                  value={customerForm.status}
                  onValueChange={(value: any) => setCustomerForm({ ...customerForm, status: value })}
                  disabled={viewMode === 'view'}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Credit Limit (PKR) *</Label>
                <Input
                  type="number"
                  value={customerForm.creditLimit || ''}
                  onChange={(e) => setCustomerForm({ ...customerForm, creditLimit: Number(e.target.value) })}
                  disabled={viewMode === 'view'}
                  placeholder="0"
                />
              </div>
              {viewMode === 'view' && (
                <div className="space-y-2">
                  <Label>Current Balance (PKR)</Label>
                  <Input
                    value={customerForm.balance?.toLocaleString() || '0'}
                    disabled
                  />
                </div>
              )}
            </div>

            {viewMode === 'view' && selectedCustomer && (
              <div className="pt-4 border-t">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Available Credit:</span>
                    <p className="text-lg">PKR {((selectedCustomer.creditLimit || 0) - (selectedCustomer.balance || 0)).toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Credit Utilization:</span>
                    <p className="text-lg">{(((selectedCustomer.balance || 0) / (selectedCustomer.creditLimit || 1)) * 100).toFixed(1)}%</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            {viewMode === 'view' ? (
              <>
                <Button variant="outline" onClick={() => setIsCustomerDialogOpen(false)}>
                  Close
                </Button>
                <Button onClick={() => { setViewMode('edit'); }}>
                  <Edit className="size-4 mr-2" />
                  Edit
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setIsCustomerDialogOpen(false)}>
                  <X className="size-4 mr-2" />
                  Cancel
                </Button>
                <Button onClick={handleSaveCustomer} className={`bg-gradient-to-r ${gradientColor} text-white`}>
                  <Save className="size-4 mr-2" />
                  Save
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Product Dialog */}
      <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {viewMode === 'view' ? 'Product Details' : viewMode === 'create' ? 'Add New Product' : 'Edit Product'}
            </DialogTitle>
            <DialogDescription>
              {viewMode === 'view' ? 'View product information' : viewMode === 'create' ? 'Create a new product' : 'Update product information'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Product Name *</Label>
                <Input
                  value={productForm.name || ''}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="Enter product name"
                />
              </div>
              <div className="space-y-2">
                <Label>Product Code *</Label>
                <Input
                  value={productForm.code || ''}
                  onChange={(e) => setProductForm({ ...productForm, code: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="AN-XXX-XXX"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Category *</Label>
                <Select
                  value={productForm.category}
                  onValueChange={(value) => setProductForm({ ...productForm, category: value })}
                  disabled={viewMode === 'view'}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Beverages">Beverages</SelectItem>
                    <SelectItem value="Spices">Spices</SelectItem>
                    <SelectItem value="Oils & Ghee">Oils & Ghee</SelectItem>
                    <SelectItem value="Rice">Rice</SelectItem>
                    <SelectItem value="Flour">Flour</SelectItem>
                    <SelectItem value="Pulses">Pulses</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Unit *</Label>
                <Select
                  value={productForm.unit}
                  onValueChange={(value) => setProductForm({ ...productForm, unit: value })}
                  disabled={viewMode === 'view'}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pack">Pack</SelectItem>
                    <SelectItem value="Bottle">Bottle</SelectItem>
                    <SelectItem value="Bag">Bag</SelectItem>
                    <SelectItem value="Box">Box</SelectItem>
                    <SelectItem value="Carton">Carton</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status *</Label>
                <Select
                  value={productForm.status}
                  onValueChange={(value: any) => setProductForm({ ...productForm, status: value })}
                  disabled={viewMode === 'view'}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={productForm.description || ''}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                disabled={viewMode === 'view'}
                placeholder="Enter product description"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Barcode</Label>
                <Input
                  value={productForm.barcode || ''}
                  onChange={(e) => setProductForm({ ...productForm, barcode: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="Enter barcode"
                />
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="mb-3">Pricing (PKR)</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Distribution Price *</Label>
                  <Input
                    type="number"
                    value={productForm.distPrice || ''}
                    onChange={(e) => setProductForm({ ...productForm, distPrice: Number(e.target.value) })}
                    disabled={viewMode === 'view'}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Wholesale Price *</Label>
                  <Input
                    type="number"
                    value={productForm.wholePrice || ''}
                    onChange={(e) => setProductForm({ ...productForm, wholePrice: Number(e.target.value) })}
                    disabled={viewMode === 'view'}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Retail Price *</Label>
                  <Input
                    type="number"
                    value={productForm.retailPrice || ''}
                    onChange={(e) => setProductForm({ ...productForm, retailPrice: Number(e.target.value) })}
                    disabled={viewMode === 'view'}
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="mb-3">Stock Levels</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Minimum Stock</Label>
                  <Input
                    type="number"
                    value={productForm.minStock || ''}
                    onChange={(e) => setProductForm({ ...productForm, minStock: Number(e.target.value) })}
                    disabled={viewMode === 'view'}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Maximum Stock</Label>
                  <Input
                    type="number"
                    value={productForm.maxStock || ''}
                    onChange={(e) => setProductForm({ ...productForm, maxStock: Number(e.target.value) })}
                    disabled={viewMode === 'view'}
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            {viewMode === 'view' ? (
              <>
                <Button variant="outline" onClick={() => setIsProductDialogOpen(false)}>
                  Close
                </Button>
                <Button onClick={() => { setViewMode('edit'); }}>
                  <Edit className="size-4 mr-2" />
                  Edit
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setIsProductDialogOpen(false)}>
                  <X className="size-4 mr-2" />
                  Cancel
                </Button>
                <Button onClick={handleSaveProduct} className={`bg-gradient-to-r ${gradientColor} text-white`}>
                  <Save className="size-4 mr-2" />
                  Save
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Route Dialog */}
      <Dialog open={isRouteDialogOpen} onOpenChange={setIsRouteDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {viewMode === 'view' ? 'Route Details' : viewMode === 'create' ? 'Add New Route' : 'Edit Route'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Route Name *</Label>
                <Input
                  value={routeForm.name || ''}
                  onChange={(e) => setRouteForm({ ...routeForm, name: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="Route 001"
                />
              </div>
              <div className="space-y-2">
                <Label>Status *</Label>
                <Select
                  value={routeForm.active ? 'active' : 'inactive'}
                  onValueChange={(value) => setRouteForm({ ...routeForm, active: value === 'active' })}
                  disabled={viewMode === 'view'}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Coverage Area *</Label>
              <Textarea
                value={routeForm.area || ''}
                onChange={(e) => setRouteForm({ ...routeForm, area: e.target.value })}
                disabled={viewMode === 'view'}
                placeholder="e.g., Gulshan, Bahadurabad, Clifton"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Order Booker</Label>
                <Input
                  value={routeForm.orderBooker || ''}
                  onChange={(e) => setRouteForm({ ...routeForm, orderBooker: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="Assign order booker"
                />
              </div>
              <div className="space-y-2">
                <Label>Delivery Boy</Label>
                <Input
                  value={routeForm.deliveryBoy || ''}
                  onChange={(e) => setRouteForm({ ...routeForm, deliveryBoy: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="Assign delivery boy"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            {viewMode === 'view' ? (
              <>
                <Button variant="outline" onClick={() => setIsRouteDialogOpen(false)}>
                  Close
                </Button>
                <Button onClick={() => { setViewMode('edit'); }}>
                  <Edit className="size-4 mr-2" />
                  Edit
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setIsRouteDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveRoute} className={`bg-gradient-to-r ${gradientColor} text-white`}>
                  <Save className="size-4 mr-2" />
                  Save
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Warehouse Dialog */}
      <Dialog open={isWarehouseDialogOpen} onOpenChange={setIsWarehouseDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {viewMode === 'view' ? 'Warehouse Details' : viewMode === 'create' ? 'Add New Warehouse' : 'Edit Warehouse'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Warehouse Name *</Label>
                <Input
                  value={warehouseForm.name || ''}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, name: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="Main Warehouse - Karachi"
                />
              </div>
              <div className="space-y-2">
                <Label>Type *</Label>
                <Select
                  value={warehouseForm.type}
                  onValueChange={(value: any) => setWarehouseForm({ ...warehouseForm, type: value })}
                  disabled={viewMode === 'view'}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="main">Main</SelectItem>
                    <SelectItem value="branch">Branch</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Location *</Label>
              <Input
                value={warehouseForm.location || ''}
                onChange={(e) => setWarehouseForm({ ...warehouseForm, location: e.target.value })}
                disabled={viewMode === 'view'}
                placeholder="Site Area, Karachi"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Capacity (sq ft) *</Label>
                <Input
                  type="number"
                  value={warehouseForm.capacity || ''}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, capacity: Number(e.target.value) })}
                  disabled={viewMode === 'view'}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label>Manager *</Label>
                <Input
                  value={warehouseForm.manager || ''}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, manager: e.target.value })}
                  disabled={viewMode === 'view'}
                  placeholder="Manager name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status *</Label>
              <Select
                value={warehouseForm.status}
                onValueChange={(value: any) => setWarehouseForm({ ...warehouseForm, status: value })}
                disabled={viewMode === 'view'}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            {viewMode === 'view' ? (
              <>
                <Button variant="outline" onClick={() => setIsWarehouseDialogOpen(false)}>
                  Close
                </Button>
                <Button onClick={() => { setViewMode('edit'); }}>
                  <Edit className="size-4 mr-2" />
                  Edit
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setIsWarehouseDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveWarehouse} className={`bg-gradient-to-r ${gradientColor} text-white`}>
                  <Save className="size-4 mr-2" />
                  Save
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Dialogs */}
      <ImportDialog
        open={isCustomerImportOpen}
        onOpenChange={setIsCustomerImportOpen}
        title="Import Customers"
        description="Upload a CSV file to import multiple customers at once"
        templateColumns={['Customer Name', 'Shop Name', 'Phone', 'Email', 'CNIC', 'Area', 'Address', 'Route', 'Price Group', 'Credit Limit', 'Status']}
        templateData={[
          { 'Customer Name': 'John Doe', 'Shop Name': 'John Store', 'Phone': '0300-1234567', 'Email': 'john@example.com', 'CNIC': '42101-1234567-1', 'Area': 'Gulshan', 'Address': 'Shop 1, Main Market', 'Route': 'RT-001', 'Price Group': 'wholesale', 'Credit Limit': '500000', 'Status': 'active' }
        ]}
        onImport={handleImportCustomers}
        validateRow={(row, index) => {
          const errors: string[] = [];
          if (!row['Customer Name']) errors.push('Customer Name is required');
          if (!row['Shop Name']) errors.push('Shop Name is required');
          if (!row['Phone']) errors.push('Phone is required');
          if (!row['Area']) errors.push('Area is required');
          if (!row['Route']) errors.push('Route is required');
          if (!row['Credit Limit'] || isNaN(Number(row['Credit Limit']))) errors.push('Valid Credit Limit is required');
          return { valid: errors.length === 0, errors };
        }}
      />

      <ImportDialog
        open={isProductImportOpen}
        onOpenChange={setIsProductImportOpen}
        title="Import Products"
        description="Upload a CSV file to import multiple products at once"
        templateColumns={['Product Name', 'Product Code', 'Category', 'Distribution Price', 'Wholesale Price', 'Retail Price', 'Unit', 'Description', 'Barcode', 'Min Stock', 'Max Stock', 'Status']}
        templateData={[
          { 'Product Name': 'Tapal Tea 900g', 'Product Code': 'AN-TEA-001', 'Category': 'Beverages', 'Distribution Price': '750', 'Wholesale Price': '820', 'Retail Price': '850', 'Unit': 'Pack', 'Description': 'Premium quality tea', 'Barcode': '8964000110027', 'Min Stock': '50', 'Max Stock': '500', 'Status': 'active' }
        ]}
        onImport={handleImportProducts}
        validateRow={(row, index) => {
          const errors: string[] = [];
          if (!row['Product Name']) errors.push('Product Name is required');
          if (!row['Product Code']) errors.push('Product Code is required');
          if (!row['Category']) errors.push('Category is required');
          if (!row['Distribution Price'] || isNaN(Number(row['Distribution Price']))) errors.push('Valid Distribution Price is required');
          if (!row['Wholesale Price'] || isNaN(Number(row['Wholesale Price']))) errors.push('Valid Wholesale Price is required');
          if (!row['Retail Price'] || isNaN(Number(row['Retail Price']))) errors.push('Valid Retail Price is required');
          if (!row['Unit']) errors.push('Unit is required');
          return { valid: errors.length === 0, errors };
        }}
      />

      <ImportDialog
        open={isRouteImportOpen}
        onOpenChange={setIsRouteImportOpen}
        title="Import Routes"
        description="Upload a CSV file to import multiple routes at once"
        templateColumns={['Route Name', 'Coverage Area', 'Order Booker', 'Delivery Boy', 'Status']}
        templateData={[
          { 'Route Name': 'Route 001', 'Coverage Area': 'Gulshan, Bahadurabad, Clifton', 'Order Booker': 'Kamran Ali', 'Delivery Boy': 'Hassan Ahmed', 'Status': 'Active' }
        ]}
        onImport={handleImportRoutes}
        validateRow={(row, index) => {
          const errors: string[] = [];
          if (!row['Route Name']) errors.push('Route Name is required');
          if (!row['Coverage Area']) errors.push('Coverage Area is required');
          return { valid: errors.length === 0, errors };
        }}
      />

      <ImportDialog
        open={isWarehouseImportOpen}
        onOpenChange={setIsWarehouseImportOpen}
        title="Import Warehouses"
        description="Upload a CSV file to import multiple warehouses at once"
        templateColumns={['Warehouse Name', 'Location', 'Type', 'Capacity', 'Manager', 'Status']}
        templateData={[
          { 'Warehouse Name': 'Main Warehouse - Karachi', 'Location': 'Site Area, Karachi', 'Type': 'main', 'Capacity': '50000', 'Manager': 'Rashid Mahmood', 'Status': 'active' }
        ]}
        onImport={handleImportWarehouses}
        validateRow={(row, index) => {
          const errors: string[] = [];
          if (!row['Warehouse Name']) errors.push('Warehouse Name is required');
          if (!row['Location']) errors.push('Location is required');
          if (!row['Capacity'] || isNaN(Number(row['Capacity']))) errors.push('Valid Capacity is required');
          if (!row['Manager']) errors.push('Manager is required');
          return { valid: errors.length === 0, errors };
        }}
      />
    </div>
  );
}