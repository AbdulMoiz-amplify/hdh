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
import { ScrollArea } from '../ui/scroll-area';
import {
  Users, Package, Plus, Search, Edit, Trash2, Eye, CheckCircle, XCircle,
  Phone, Mail, CreditCard, MapPin, Save, X, TrendingUp, DollarSign
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';
import { useDataStore } from '../../lib/data-store';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
  name?: string;
}

interface MasterDataProps {
  user: User;
  company: Company;
}

type FormMode = 'create' | 'edit' | 'view';

export function MasterDataIntegrated({ user, company }: MasterDataProps) {
  const {
    products,
    customers,
    addProduct: addProductToStore,
    updateProduct: updateProductInStore,
    addCustomer: addCustomerToStore,
    updateCustomer: updateCustomerInStore,
    addStock,
  } = useDataStore();

  const [activeTab, setActiveTab] = useState('products');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Product Dialog State
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [productFormMode, setProductFormMode] = useState<FormMode>('create');
  const [selectedProduct, setSelectedProduct] = useState<typeof products[0] | null>(null);
  const [productForm, setProductForm] = useState({
    code: '',
    name: '',
    category: '',
    distributionPrice: 0,
    wholesalePrice: 0,
    retailPrice: 0,
    unit: 'Piece',
    tax: 0,
    minStock: 10,
    description: '',
  });

  // Customer Dialog State
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const [customerFormMode, setCustomerFormMode] = useState<FormMode>('create');
  const [selectedCustomer, setSelectedCustomer] = useState<typeof customers[0] | null>(null);
  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    area: '',
    route: '',
    priceGroup: 'retail' as const,
    creditLimit: 0,
    cnic: '',
  });

  // Filter by company
  const companyProducts = products.filter(p => p.company === company);
  const companyCustomers = customers.filter(c => c.company === company);

  // Search products
  const filteredProducts = companyProducts.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Search customers
  const filteredCustomers = companyCustomers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery) ||
    (c.area && c.area.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  // Product CRUD Operations
  const handleCreateProduct = () => {
    setProductFormMode('create');
    setSelectedProduct(null);
    setProductForm({
      code: '',
      name: '',
      category: '',
      distributionPrice: 0,
      wholesalePrice: 0,
      retailPrice: 0,
      unit: 'Piece',
      tax: 0,
      minStock: 10,
      description: '',
    });
    setIsProductDialogOpen(true);
  };

  const handleEditProduct = (product: typeof products[0]) => {
    setProductFormMode('edit');
    setSelectedProduct(product);
    setProductForm({
      code: product.code,
      name: product.name,
      category: product.category,
      distributionPrice: product.distributionPrice,
      wholesalePrice: product.wholesalePrice,
      retailPrice: product.retailPrice,
      unit: product.unit,
      tax: product.tax,
      minStock: product.minStock,
      description: product.description || '',
    });
    setIsProductDialogOpen(true);
  };

  const handleSaveProduct = () => {
    // Validation
    if (!productForm.name || !productForm.code || !productForm.category) {
      toast.error('Please fill all required fields');
      return;
    }

    if (productFormMode === 'create') {
      // Check for duplicate code
      if (products.find(p => p.code === productForm.code)) {
        toast.error('Product code already exists');
        return;
      }

      const newProduct = {
        id: `PROD-${Date.now()}`,
        code: productForm.code,
        name: productForm.name,
        category: productForm.category,
        distributionPrice: productForm.distributionPrice,
        wholesalePrice: productForm.wholesalePrice,
        retailPrice: productForm.retailPrice,
        unit: productForm.unit,
        tax: productForm.tax,
        minStock: productForm.minStock,
        description: productForm.description,
        company,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: user.name || user.id,
      };

      addProductToStore(newProduct);
      
      // Add initial stock (0) for all warehouses
      const warehouses = company === 'al_noor' 
        ? ['Main WH', 'Branch A', 'Branch B']
        : ['Beverage WH', 'Branch C'];
      
      warehouses.forEach(warehouse => {
        addStock({
          id: `STK-${newProduct.id}-${warehouse}-${Date.now()}`,
          productId: newProduct.id,
          productCode: newProduct.code,
          productName: newProduct.name,
          company,
          warehouse,
          quantity: 0,
          reserved: 0,
          minLevel: productForm.minStock,
          lastUpdated: new Date().toISOString(),
        });
      });

      toast.success('Product created successfully!');
    } else if (productFormMode === 'edit' && selectedProduct) {
      updateProductInStore(selectedProduct.id, {
        code: productForm.code,
        name: productForm.name,
        category: productForm.category,
        distributionPrice: productForm.distributionPrice,
        wholesalePrice: productForm.wholesalePrice,
        retailPrice: productForm.retailPrice,
        unit: productForm.unit,
        tax: productForm.tax,
        minStock: productForm.minStock,
        description: productForm.description,
      });
      toast.success('Product updated successfully!');
    }

    setIsProductDialogOpen(false);
  };

  const handleToggleProduct = (productId: string, currentStatus: boolean) => {
    updateProductInStore(productId, { active: !currentStatus });
    toast.success(`Product ${!currentStatus ? 'activated' : 'deactivated'}`);
  };

  // Customer CRUD Operations
  const handleCreateCustomer = () => {
    setCustomerFormMode('create');
    setSelectedCustomer(null);
    setCustomerForm({
      name: '',
      phone: '',
      email: '',
      address: '',
      area: '',
      route: '',
      priceGroup: 'retail',
      creditLimit: 0,
      cnic: '',
    });
    setIsCustomerDialogOpen(true);
  };

  const handleEditCustomer = (customer: typeof customers[0]) => {
    setCustomerFormMode('edit');
    setSelectedCustomer(customer);
    setCustomerForm({
      name: customer.name,
      phone: customer.phone,
      email: customer.email || '',
      address: customer.address || '',
      area: customer.area || '',
      route: customer.route || '',
      priceGroup: customer.priceGroup,
      creditLimit: customer.creditLimit,
      cnic: customer.cnic || '',
    });
    setIsCustomerDialogOpen(true);
  };

  const handleSaveCustomer = () => {
    // Validation
    if (!customerForm.name || !customerForm.phone) {
      toast.error('Please fill all required fields');
      return;
    }

    if (customerFormMode === 'create') {
      const newCustomer = {
        id: `CUST-${Date.now()}`,
        type: 'registered' as const,
        name: customerForm.name,
        phone: customerForm.phone,
        email: customerForm.email,
        address: customerForm.address,
        area: customerForm.area,
        route: customerForm.route,
        priceGroup: customerForm.priceGroup,
        creditLimit: customerForm.creditLimit,
        balance: 0,
        cnic: customerForm.cnic,
        company,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: user.name || user.id,
      };

      addCustomerToStore(newCustomer);
      toast.success('Customer created successfully!');
    } else if (customerFormMode === 'edit' && selectedCustomer) {
      updateCustomerInStore(selectedCustomer.id, {
        name: customerForm.name,
        phone: customerForm.phone,
        email: customerForm.email,
        address: customerForm.address,
        area: customerForm.area,
        route: customerForm.route,
        priceGroup: customerForm.priceGroup,
        creditLimit: customerForm.creditLimit,
        cnic: customerForm.cnic,
      });
      toast.success('Customer updated successfully!');
    }

    setIsCustomerDialogOpen(false);
  };

  const handleToggleCustomer = (customerId: string, currentStatus: boolean) => {
    updateCustomerInStore(customerId, { active: !currentStatus });
    toast.success(`Customer ${!currentStatus ? 'activated' : 'deactivated'}`);
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl tracking-tight">Master Data Management</h1>
          <p className="text-muted-foreground mt-2">Manage products, customers, and core data</p>
        </motion.div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Products</p>
                  <p className="text-3xl font-bold">{companyProducts.length}</p>
                  <p className="text-xs text-emerald-600 mt-1">
                    {companyProducts.filter(p => p.active).length} active
                  </p>
                </div>
                <div className="size-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
                  <Package className="size-6 text-indigo-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Customers</p>
                  <p className="text-3xl font-bold">{companyCustomers.filter(c => c.type === 'registered').length}</p>
                  <p className="text-xs text-emerald-600 mt-1">
                    {companyCustomers.filter(c => c.active).length} active
                  </p>
                </div>
                <div className="size-12 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl flex items-center justify-center">
                  <Users className="size-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Credit Customers</p>
                  <p className="text-3xl font-bold">{companyCustomers.filter(c => c.creditLimit > 0).length}</p>
                  <p className="text-xs text-amber-600 mt-1">
                    PKR {(companyCustomers.reduce((sum, c) => sum + c.creditLimit, 0) / 1000).toFixed(0)}K limit
                  </p>
                </div>
                <div className="size-12 bg-gradient-to-br from-amber-100 to-orange-100 rounded-xl flex items-center justify-center">
                  <CreditCard className="size-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Outstanding</p>
                  <p className="text-2xl font-bold text-red-600">
                    PKR {(companyCustomers.reduce((sum, c) => sum + c.balance, 0) / 1000).toFixed(0)}K
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {companyCustomers.filter(c => c.balance > 0).length} customers
                  </p>
                </div>
                <div className="size-12 bg-gradient-to-br from-red-100 to-pink-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="size-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="products">
                  <Package className="size-4 mr-2" />
                  Products
                </TabsTrigger>
                <TabsTrigger value="customers">
                  <Users className="size-4 mr-2" />
                  Customers
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="flex items-center gap-3">
              <div className="relative w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              {activeTab === 'products' ? (
                <Button onClick={handleCreateProduct}>
                  <Plus className="size-4 mr-2" />
                  Add Product
                </Button>
              ) : (
                <Button onClick={handleCreateCustomer}>
                  <Plus className="size-4 mr-2" />
                  Add Customer
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="products" className="mt-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Dist. Price</TableHead>
                    <TableHead className="text-right">Wholesale</TableHead>
                    <TableHead className="text-right">Retail</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground">
                        No products found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map((product) => (
                      <TableRow key={product.id} className="hover:bg-slate-50">
                        <TableCell className="font-mono">{product.code}</TableCell>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{product.category}</Badge>
                        </TableCell>
                        <TableCell className="text-right">PKR {product.distributionPrice.toLocaleString()}</TableCell>
                        <TableCell className="text-right">PKR {product.wholesalePrice.toLocaleString()}</TableCell>
                        <TableCell className="text-right">PKR {product.retailPrice.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={product.active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}
                          >
                            {product.active ? <CheckCircle className="size-3 mr-1" /> : <XCircle className="size-3 mr-1" />}
                            {product.active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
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
                              onClick={() => handleToggleProduct(product.id, product.active)}
                            >
                              {product.active ? <XCircle className="size-4 text-red-600" /> : <CheckCircle className="size-4 text-emerald-600" />}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="customers" className="mt-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Area</TableHead>
                    <TableHead>Price Group</TableHead>
                    <TableHead className="text-right">Credit Limit</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.filter(c => c.type === 'registered').length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground">
                        No customers found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredCustomers.filter(c => c.type === 'registered').map((customer) => (
                      <TableRow key={customer.id} className="hover:bg-slate-50">
                        <TableCell className="font-medium">{customer.name}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Phone className="size-3 text-muted-foreground" />
                            {customer.phone}
                          </div>
                        </TableCell>
                        <TableCell>
                          {customer.area && (
                            <div className="flex items-center gap-2">
                              <MapPin className="size-3 text-muted-foreground" />
                              {customer.area}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">{customer.priceGroup}</Badge>
                        </TableCell>
                        <TableCell className="text-right">PKR {customer.creditLimit.toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          <span className={customer.balance > 0 ? 'text-red-600 font-bold' : ''}>
                            PKR {customer.balance.toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={customer.active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}
                          >
                            {customer.active ? <CheckCircle className="size-3 mr-1" /> : <XCircle className="size-3 mr-1" />}
                            {customer.active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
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
                              onClick={() => handleToggleCustomer(customer.id, customer.active)}
                            >
                              {customer.active ? <XCircle className="size-4 text-red-600" /> : <CheckCircle className="size-4 text-emerald-600" />}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Product Dialog */}
      <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {productFormMode === 'create' ? 'Add New Product' : 'Edit Product'}
            </DialogTitle>
            <DialogDescription>
              {productFormMode === 'create' ? 'Create a new product in the system' : 'Update product information'}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Product Code *</Label>
                  <Input
                    value={productForm.code}
                    onChange={(e) => setProductForm({ ...productForm, code: e.target.value })}
                    placeholder="e.g., TT-001"
                    disabled={productFormMode === 'edit'}
                  />
                </div>
                <div>
                  <Label>Category *</Label>
                  <Input
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    placeholder="e.g., Tea & Coffee"
                  />
                </div>
              </div>

              <div>
                <Label>Product Name *</Label>
                <Input
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="e.g., Tapal Tea 900g"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Distribution Price *</Label>
                  <Input
                    type="number"
                    value={productForm.distributionPrice}
                    onChange={(e) => setProductForm({ ...productForm, distributionPrice: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label>Wholesale Price *</Label>
                  <Input
                    type="number"
                    value={productForm.wholesalePrice}
                    onChange={(e) => setProductForm({ ...productForm, wholesalePrice: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label>Retail Price *</Label>
                  <Input
                    type="number"
                    value={productForm.retailPrice}
                    onChange={(e) => setProductForm({ ...productForm, retailPrice: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Unit *</Label>
                  <Select value={productForm.unit} onValueChange={(value) => setProductForm({ ...productForm, unit: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Piece">Piece</SelectItem>
                      <SelectItem value="Box">Box</SelectItem>
                      <SelectItem value="Carton">Carton</SelectItem>
                      <SelectItem value="Pack">Pack</SelectItem>
                      <SelectItem value="Kg">Kg</SelectItem>
                      <SelectItem value="Liter">Liter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Tax (%)</Label>
                  <Input
                    type="number"
                    value={productForm.tax}
                    onChange={(e) => setProductForm({ ...productForm, tax: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label>Min Stock Level</Label>
                  <Input
                    type="number"
                    value={productForm.minStock}
                    onChange={(e) => setProductForm({ ...productForm, minStock: Number(e.target.value) })}
                    placeholder="10"
                  />
                </div>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="Product description..."
                  rows={3}
                />
              </div>
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsProductDialogOpen(false)}>
              <X className="size-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={handleSaveProduct}>
              <Save className="size-4 mr-2" />
              {productFormMode === 'create' ? 'Create Product' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Customer Dialog */}
      <Dialog open={isCustomerDialogOpen} onOpenChange={setIsCustomerDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {customerFormMode === 'create' ? 'Add New Customer' : 'Edit Customer'}
            </DialogTitle>
            <DialogDescription>
              {customerFormMode === 'create' ? 'Create a new customer in the system' : 'Update customer information'}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Customer Name *</Label>
                  <Input
                    value={customerForm.name}
                    onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                    placeholder="e.g., Zahid Traders"
                  />
                </div>
                <div>
                  <Label>Phone Number *</Label>
                  <Input
                    value={customerForm.phone}
                    onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                    placeholder="03XX-XXXXXXX"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={customerForm.email}
                    onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                    placeholder="customer@example.com"
                  />
                </div>
                <div>
                  <Label>CNIC</Label>
                  <Input
                    value={customerForm.cnic}
                    onChange={(e) => setCustomerForm({ ...customerForm, cnic: e.target.value })}
                    placeholder="XXXXX-XXXXXXX-X"
                  />
                </div>
              </div>

              <div>
                <Label>Address</Label>
                <Textarea
                  value={customerForm.address}
                  onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })}
                  placeholder="Complete address..."
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Area</Label>
                  <Input
                    value={customerForm.area}
                    onChange={(e) => setCustomerForm({ ...customerForm, area: e.target.value })}
                    placeholder="e.g., Gulshan"
                  />
                </div>
                <div>
                  <Label>Route</Label>
                  <Input
                    value={customerForm.route}
                    onChange={(e) => setCustomerForm({ ...customerForm, route: e.target.value })}
                    placeholder="e.g., RT-001"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Price Group *</Label>
                  <Select value={customerForm.priceGroup} onValueChange={(value: any) => setCustomerForm({ ...customerForm, priceGroup: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="retail">Retail</SelectItem>
                      <SelectItem value="wholesale">Wholesale</SelectItem>
                      <SelectItem value="distribution">Distribution</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Credit Limit (PKR)</Label>
                  <Input
                    type="number"
                    value={customerForm.creditLimit}
                    onChange={(e) => setCustomerForm({ ...customerForm, creditLimit: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCustomerDialogOpen(false)}>
              <X className="size-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={handleSaveCustomer}>
              <Save className="size-4 mr-2" />
              {customerFormMode === 'create' ? 'Create Customer' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}