import { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import {
  Package,
  AlertTriangle,
  TrendingDown,
  ArrowRightLeft,
  FileText,
  Plus,
  Search,
  Download,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Edit,
  Warehouse,
  Upload
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
}

interface InventoryProps {
  user: User;
  company: Company;
}

interface StockItem {
  id: string;
  product: string;
  code: string;
  warehouse: string;
  quantity: number;
  reserved: number;
  minLevel: number;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
}

const INITIAL_STOCK: StockItem[] = [
  { id: '1', product: 'Rice - Basmati 5kg', code: 'AN-001', warehouse: 'Main WH', quantity: 450, reserved: 50, minLevel: 100, status: 'in_stock' },
  { id: '2', product: 'Cooking Oil - 5L', code: 'AN-002', warehouse: 'Main WH', quantity: 85, reserved: 20, minLevel: 100, status: 'low_stock' },
  { id: '3', product: 'Coca Cola - 1.5L', code: 'FL-001', warehouse: 'Beverage WH', quantity: 1200, reserved: 150, minLevel: 300, status: 'in_stock' },
  { id: '4', product: 'Pepsi - 1.5L', code: 'FL-002', warehouse: 'Beverage WH', quantity: 45, reserved: 15, minLevel: 300, status: 'low_stock' },
  { id: '5', product: 'Sprite - 1.5L', code: 'FL-003', warehouse: 'Beverage WH', quantity: 0, reserved: 0, minLevel: 300, status: 'out_of_stock' },
  { id: '6', product: 'National Salt 800g', code: 'AN-003', warehouse: 'Main WH', quantity: 320, reserved: 40, minLevel: 100, status: 'in_stock' },
  { id: '7', product: 'Tapal Tea 900g', code: 'AN-004', warehouse: 'Main WH', quantity: 180, reserved: 30, minLevel: 150, status: 'in_stock' },
];

const TRANSFERS_DATA = [
  { id: 'TRF-001', date: '17/11/2024', from: 'Main WH (Al Noor)', to: 'Mart-01 (Al Noor)', items: 12, status: 'completed' },
  { id: 'TRF-002', date: '17/11/2024', from: 'Beverage WH (Falak)', to: 'Main WH (Al Noor)', items: 8, status: 'pending' },
  { id: 'TRF-003', date: '16/11/2024', from: 'Main WH (Al Noor)', to: 'Beverage WH (Falak)', items: 5, status: 'in_transit' },
];

const ADJUSTMENTS_DATA = [
  { id: 'ADJ-001', date: '17/11/2024', product: 'Rice - Basmati 5kg', warehouse: 'Main WH', change: -10, reason: 'Damage', user: 'Admin' },
  { id: 'ADJ-002', date: '16/11/2024', product: 'Coca Cola - 1.5L', warehouse: 'Beverage WH', change: -25, reason: 'Expiry', user: 'Executive' },
  { id: 'ADJ-003', date: '16/11/2024', product: 'National Salt 800g', warehouse: 'Main WH', change: 15, reason: 'Found Stock', user: 'Admin' },
];

export function Inventory({ user, company }: InventoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [stock, setStock] = useState<StockItem[]>(INITIAL_STOCK);
  const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
  const [isProductImportOpen, setIsProductImportOpen] = useState(false);
  const [isPurchaseDialogOpen, setIsPurchaseDialogOpen] = useState(false);
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);

  const filteredStock = stock.filter(item =>
    item.product.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: stock.reduce((sum, item) => sum + item.quantity, 0),
    inStock: stock.filter(item => item.status === 'in_stock').length,
    lowStock: stock.filter(item => item.status === 'low_stock').length,
    outOfStock: stock.filter(item => item.status === 'out_of_stock').length,
    reserved: stock.reduce((sum, item) => sum + item.reserved, 0),
  };

  const getStockStatus = (status: string) => {
    switch (status) {
      case 'in_stock':
        return <Badge variant="outline" className="bg-emerald-100 text-emerald-800 border-emerald-200">In Stock</Badge>;
      case 'low_stock':
        return <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">Low Stock</Badge>;
      case 'out_of_stock':
        return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">Out of Stock</Badge>;
      default:
        return null;
    }
  };

  const handleAdjustStock = (item: StockItem) => {
    setSelectedItem(item);
    setIsAdjustDialogOpen(true);
  };

  const handleCreateTransfer = () => {
    setIsTransferDialogOpen(true);
  };

  const handleCreatePurchase = () => {
    setIsPurchaseDialogOpen(true);
  };

  const confirmAdjustment = () => {
    toast.success('Stock adjustment recorded successfully!');
    setIsAdjustDialogOpen(false);
  };

  const confirmTransfer = () => {
    toast.success('Stock transfer initiated successfully!');
    setIsTransferDialogOpen(false);
  };

  const confirmPurchase = () => {
    toast.success('Purchase receipt created successfully!');
    setIsPurchaseDialogOpen(false);
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl tracking-tight">Inventory & Stock Management</h1>
          <p className="text-muted-foreground mt-2">Monitor stock levels, transfers, and adjustments</p>
        </motion.div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11" onClick={() => toast.success('Exporting inventory data...')}>
            <Download className="size-4 mr-2" />
            Export
          </Button>
          <Button 
            className="h-11 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/30"
            onClick={handleCreatePurchase}
          >
            <Plus className="size-4 mr-2" />
            Purchase Receipt
          </Button>
          <Button 
            variant="outline"
            className="h-11"
            onClick={() => setIsProductImportOpen(true)}
          >
            <Upload className="size-4 mr-2" />
            Import
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Package className="size-5" />
              <span className="text-sm opacity-90">Total Units</span>
            </div>
            <div className="text-3xl">{stats.total.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <CheckCircle className="size-4" />
              <span className="text-xs font-medium">In Stock</span>
            </div>
            <div className="text-3xl">{stats.inStock}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <AlertTriangle className="size-4" />
              <span className="text-xs font-medium">Low Stock</span>
            </div>
            <div className="text-3xl text-amber-600">{stats.lowStock}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <XCircle className="size-4" />
              <span className="text-xs font-medium">Out of Stock</span>
            </div>
            <div className="text-3xl text-red-600">{stats.outOfStock}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <ArrowRightLeft className="size-4" />
              <span className="text-xs font-medium">Reserved</span>
            </div>
            <div className="text-3xl">{stats.reserved}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="stock" className="space-y-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="stock">Stock Levels</TabsTrigger>
          <TabsTrigger value="transfers">Transfers</TabsTrigger>
          <TabsTrigger value="adjustments">Adjustments</TabsTrigger>
          <TabsTrigger value="receipts">Purchase Receipts</TabsTrigger>
        </TabsList>

        {/* Stock Levels Tab */}
        <TabsContent value="stock">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Stock Levels</CardTitle>
                  <CardDescription>Current inventory across all warehouses</CardDescription>
                </div>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search products..." 
                      className="pl-10 w-64 h-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Product</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Warehouse</TableHead>
                      <TableHead>Available</TableHead>
                      <TableHead>Reserved</TableHead>
                      <TableHead>Min Level</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStock.map((item, index) => (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-secondary/50 transition-colors"
                      >
                        <TableCell className="font-medium">{item.product}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono">{item.code}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
                            {item.warehouse}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">{item.quantity}</TableCell>
                        <TableCell className="text-muted-foreground">{item.reserved}</TableCell>
                        <TableCell className="text-muted-foreground">{item.minLevel}</TableCell>
                        <TableCell>{getStockStatus(item.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleAdjustStock(item)}
                              className="hover:bg-indigo-50 hover:text-indigo-700"
                            >
                              <Edit className="size-3 mr-1" />
                              Adjust
                            </Button>
                            {user.role === 'admin' && item.quantity < 0 && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="text-amber-600 hover:bg-amber-50"
                                onClick={() => toast.success('Negative stock override approved')}
                              >
                                <AlertCircle className="size-3 mr-1" />
                                Override
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Transfers Tab */}
        <TabsContent value="transfers">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Stock Transfers</CardTitle>
                  <CardDescription>Inter-warehouse stock movements</CardDescription>
                </div>
                <Button 
                  className="bg-gradient-to-r from-indigo-600 to-purple-600"
                  onClick={handleCreateTransfer}
                >
                  <Plus className="size-4 mr-2" />
                  New Transfer
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Transfer ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>From</TableHead>
                      <TableHead>To</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {TRANSFERS_DATA.map((transfer) => (
                      <TableRow key={transfer.id} className="hover:bg-secondary/50">
                        <TableCell><Badge variant="outline" className="font-mono">{transfer.id}</Badge></TableCell>
                        <TableCell className="text-muted-foreground">{transfer.date}</TableCell>
                        <TableCell>{transfer.from}</TableCell>
                        <TableCell>{transfer.to}</TableCell>
                        <TableCell>{transfer.items} items</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={
                            transfer.status === 'completed' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                            transfer.status === 'in_transit' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                            'bg-amber-100 text-amber-800 border-amber-200'
                          }>
                            {transfer.status === 'completed' ? 'Completed' :
                             transfer.status === 'in_transit' ? 'In Transit' : 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" className="hover:bg-indigo-50">
                            <Eye className="size-3 mr-1" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Adjustments Tab */}
        <TabsContent value="adjustments">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <CardTitle>Stock Adjustments</CardTitle>
              <CardDescription>Manual stock adjustments and corrections</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Adjustment ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Warehouse</TableHead>
                      <TableHead>Change</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>User</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ADJUSTMENTS_DATA.map((adj) => (
                      <TableRow key={adj.id} className="hover:bg-secondary/50">
                        <TableCell><Badge variant="outline" className="font-mono">{adj.id}</Badge></TableCell>
                        <TableCell className="text-muted-foreground">{adj.date}</TableCell>
                        <TableCell className="font-medium">{adj.product}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
                            {adj.warehouse}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={adj.change > 0 ? 
                            'bg-emerald-100 text-emerald-800 border-emerald-200' : 
                            'bg-red-100 text-red-800 border-red-200'
                          }>
                            {adj.change > 0 ? '+' : ''}{adj.change}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{adj.reason}</TableCell>
                        <TableCell className="text-muted-foreground">{adj.user}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Purchase Receipts Tab */}
        <TabsContent value="receipts">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Purchase Receipts</CardTitle>
                  <CardDescription>Incoming stock from suppliers</CardDescription>
                </div>
                <Button 
                  className="bg-gradient-to-r from-indigo-600 to-purple-600"
                  onClick={handleCreatePurchase}
                >
                  <Plus className="size-4 mr-2" />
                  New Receipt
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Package className="size-12 mx-auto mb-4 opacity-50" />
                <p>Purchase receipts will be displayed here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Stock Adjustment Dialog */}
      <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Stock - {selectedItem?.product}</DialogTitle>
            <DialogDescription>Make manual adjustments to stock levels</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Current Quantity</Label>
              <Input value={selectedItem?.quantity || 0} disabled />
            </div>
            <div className="space-y-2">
              <Label>Adjustment Quantity</Label>
              <Input type="number" placeholder="Enter +/- quantity" />
            </div>
            <div className="space-y-2">
              <Label>Reason</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="damage">Damage</SelectItem>
                  <SelectItem value="expiry">Expiry</SelectItem>
                  <SelectItem value="found">Found Stock</SelectItem>
                  <SelectItem value="loss">Loss/Theft</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setIsAdjustDialogOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600" onClick={confirmAdjustment}>
                Confirm Adjustment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Stock Transfer Dialog */}
      <Dialog open={isTransferDialogOpen} onOpenChange={setIsTransferDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Stock Transfer</DialogTitle>
            <DialogDescription>Transfer stock between warehouses</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>From Warehouse</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select warehouse" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="main">Main WH</SelectItem>
                    <SelectItem value="beverage">Beverage WH</SelectItem>
                    <SelectItem value="mart01">Mart-01</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>To Warehouse</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select warehouse" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="main">Main WH</SelectItem>
                    <SelectItem value="beverage">Beverage WH</SelectItem>
                    <SelectItem value="mart01">Mart-01</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setIsTransferDialogOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600" onClick={confirmTransfer}>
                Create Transfer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Purchase Receipt Dialog */}
      <Dialog open={isPurchaseDialogOpen} onOpenChange={setIsPurchaseDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Purchase Receipt</DialogTitle>
            <DialogDescription>Record incoming stock from suppliers</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Supplier</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="supplier1">Metro Wholesale</SelectItem>
                    <SelectItem value="supplier2">National Foods</SelectItem>
                    <SelectItem value="supplier3">Beverage Distributors</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Warehouse</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select warehouse" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="main">Main WH</SelectItem>
                    <SelectItem value="beverage">Beverage WH</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setIsPurchaseDialogOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600" onClick={confirmPurchase}>
                Create Receipt
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}