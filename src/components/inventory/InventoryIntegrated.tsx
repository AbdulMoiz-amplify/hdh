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
import { useDataStore } from '../../lib/data-store';
import { Textarea } from '../ui/textarea';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
  name?: string;
}

interface InventoryProps {
  user: User;
  company: Company;
}

export function InventoryIntegrated({ user, company }: InventoryProps) {
  const {
    products,
    stock,
    getProductById,
    getStockByProduct,
    addStockAdjustment,
    addStockTransfer,
    stockTransfers,
    stockAdjustments,
  } = useDataStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedWarehouse, setSelectedWarehouse] = useState('');
  const [adjustmentQty, setAdjustmentQty] = useState(0);
  const [adjustmentReason, setAdjustmentReason] = useState<'damage' | 'expiry' | 'found' | 'theft' | 'correction' | 'other'>('correction');
  const [adjustmentNotes, setAdjustmentNotes] = useState('');

  // Filter stock by company
  const companyStock = stock.filter(s => s.company === company);
  
  // Get unique warehouses for this company
  const warehouses = [...new Set(companyStock.map(s => s.warehouse))];

  // Prepare stock items with product details
  const stockItems = companyStock.map(stockItem => {
    const product = getProductById(stockItem.productId);
    const availableQty = stockItem.quantity - stockItem.reserved;
    let status: 'in_stock' | 'low_stock' | 'out_of_stock' = 'in_stock';
    
    if (availableQty === 0) {
      status = 'out_of_stock';
    } else if (availableQty <= stockItem.minLevel) {
      status = 'low_stock';
    }

    return {
      id: `${stockItem.productId}-${stockItem.warehouse}`,
      productId: stockItem.productId,
      product: product?.name || 'Unknown Product',
      code: product?.code || 'N/A',
      warehouse: stockItem.warehouse,
      branch: stockItem.branch,
      quantity: stockItem.quantity,
      reserved: stockItem.reserved,
      available: availableQty,
      minLevel: stockItem.minLevel,
      maxLevel: stockItem.maxLevel,
      status,
      lastUpdated: stockItem.lastUpdated,
    };
  });

  // Filter stock items
  const filteredStock = stockItems.filter(item =>
    item.product.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.warehouse.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate stats
  const stats = {
    totalProducts: [...new Set(companyStock.map(s => s.productId))].length,
    totalQuantity: companyStock.reduce((sum, item) => sum + item.quantity, 0),
    totalReserved: companyStock.reduce((sum, item) => sum + item.reserved, 0),
    totalAvailable: companyStock.reduce((sum, item) => sum + (item.quantity - item.reserved), 0),
    inStock: stockItems.filter(item => item.status === 'in_stock').length,
    lowStock: stockItems.filter(item => item.status === 'low_stock').length,
    outOfStock: stockItems.filter(item => item.status === 'out_of_stock').length,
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

  const handleAdjustStock = (item: typeof stockItems[0]) => {
    setSelectedProductId(item.productId);
    setSelectedWarehouse(item.warehouse);
    setAdjustmentQty(0);
    setAdjustmentReason('correction');
    setAdjustmentNotes('');
    setIsAdjustDialogOpen(true);
  };

  const confirmAdjustment = () => {
    if (!selectedProductId || !selectedWarehouse || adjustmentQty === 0) {
      toast.error('Please fill all fields');
      return;
    }

    const product = getProductById(selectedProductId);
    if (!product) {
      toast.error('Product not found');
      return;
    }

    const adjustment = {
      id: `ADJ-${Date.now()}`,
      adjustmentNo: `ADJ-${Date.now()}`,
      date: new Date().toLocaleDateString('en-GB'),
      company,
      warehouse: selectedWarehouse,
      productId: selectedProductId,
      productName: product.name,
      quantityChange: adjustmentQty,
      reason: adjustmentReason,
      notes: adjustmentNotes,
      createdBy: user.name || user.id,
    };

    addStockAdjustment(adjustment);
    
    toast.success(`Stock adjusted: ${adjustmentQty > 0 ? '+' : ''}${adjustmentQty} ${product.name}`);
    setIsAdjustDialogOpen(false);
  };

  const confirmTransfer = () => {
    toast.success('Stock transfer initiated successfully!');
    setIsTransferDialogOpen(false);
  };

  // Get recent transfers for this company
  const recentTransfers = stockTransfers
    .filter(t => t.company === company)
    .slice(0, 10);

  // Get recent adjustments for this company
  const recentAdjustments = stockAdjustments
    .filter(a => a.company === company)
    .slice(0, 10);

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl tracking-tight">Inventory & Stock Management</h1>
          <p className="text-muted-foreground mt-2">Real-time stock levels with automatic POS sync</p>
        </motion.div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setIsTransferDialogOpen(true)}>
            <ArrowRightLeft className="size-4 mr-2" />
            Transfer Stock
          </Button>
          <Button variant="outline">
            <Upload className="size-4 mr-2" />
            Import
          </Button>
          <Button variant="outline">
            <Download className="size-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Products</p>
                  <p className="text-3xl font-bold">{stats.totalProducts}</p>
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
                  <p className="text-sm text-muted-foreground mb-1">Available Stock</p>
                  <p className="text-3xl font-bold text-emerald-600">{stats.totalAvailable.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">Total: {stats.totalQuantity.toLocaleString()}</p>
                </div>
                <div className="size-12 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="size-6 text-emerald-600" />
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
                  <p className="text-sm text-muted-foreground mb-1">Low Stock Items</p>
                  <p className="text-3xl font-bold text-amber-600">{stats.lowStock}</p>
                </div>
                <div className="size-12 bg-gradient-to-br from-amber-100 to-orange-100 rounded-xl flex items-center justify-center">
                  <AlertTriangle className="size-6 text-amber-600" />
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
                  <p className="text-sm text-muted-foreground mb-1">Out of Stock</p>
                  <p className="text-3xl font-bold text-red-600">{stats.outOfStock}</p>
                </div>
                <div className="size-12 bg-gradient-to-br from-red-100 to-pink-100 rounded-xl flex items-center justify-center">
                  <XCircle className="size-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="stock" className="space-y-6">
        <TabsList className="bg-slate-100">
          <TabsTrigger value="stock">
            <Package className="size-4 mr-2" />
            Current Stock
          </TabsTrigger>
          <TabsTrigger value="transfers">
            <ArrowRightLeft className="size-4 mr-2" />
            Stock Transfers
          </TabsTrigger>
          <TabsTrigger value="adjustments">
            <Edit className="size-4 mr-2" />
            Adjustments
          </TabsTrigger>
        </TabsList>

        {/* Current Stock Tab */}
        <TabsContent value="stock" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Stock Levels</CardTitle>
                  <CardDescription>Real-time inventory across all locations</CardDescription>
                </div>
                <div className="relative w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by product, code, or warehouse..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Warehouse</TableHead>
                    <TableHead className="text-right">Total Qty</TableHead>
                    <TableHead className="text-right">Reserved</TableHead>
                    <TableHead className="text-right">Available</TableHead>
                    <TableHead className="text-right">Min Level</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStock.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-muted-foreground">
                        No stock items found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredStock.map((item) => (
                      <TableRow key={item.id} className="hover:bg-slate-50">
                        <TableCell className="font-medium">{item.product}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono text-xs">{item.code}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Warehouse className="size-4 text-muted-foreground" />
                            {item.warehouse}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono">{item.quantity.toLocaleString()}</TableCell>
                        <TableCell className="text-right font-mono text-amber-600">{item.reserved.toLocaleString()}</TableCell>
                        <TableCell className="text-right font-mono font-bold">{item.available.toLocaleString()}</TableCell>
                        <TableCell className="text-right font-mono text-muted-foreground">{item.minLevel.toLocaleString()}</TableCell>
                        <TableCell>{getStockStatus(item.status)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleAdjustStock(item)}
                            >
                              <Edit className="size-4 mr-1" />
                              Adjust
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Stock Transfers Tab */}
        <TabsContent value="transfers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Stock Transfers</CardTitle>
              <CardDescription>Transfer history and pending movements</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transfer ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>To</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTransfers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No transfers found
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentTransfers.map((transfer) => (
                      <TableRow key={transfer.id}>
                        <TableCell className="font-mono">{transfer.transferNo}</TableCell>
                        <TableCell>{transfer.date}</TableCell>
                        <TableCell>{transfer.fromWarehouse}</TableCell>
                        <TableCell>{transfer.toWarehouse}</TableCell>
                        <TableCell>{transfer.items.length}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {transfer.status.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Adjustments Tab */}
        <TabsContent value="adjustments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Stock Adjustments</CardTitle>
              <CardDescription>Manual stock corrections and adjustments</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Adjustment ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Warehouse</TableHead>
                    <TableHead className="text-right">Change</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>User</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentAdjustments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        No adjustments found
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentAdjustments.map((adjustment) => (
                      <TableRow key={adjustment.id}>
                        <TableCell className="font-mono">{adjustment.adjustmentNo}</TableCell>
                        <TableCell>{adjustment.date}</TableCell>
                        <TableCell>{adjustment.productName}</TableCell>
                        <TableCell>{adjustment.warehouse}</TableCell>
                        <TableCell className={`text-right font-mono font-bold ${adjustment.quantityChange > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {adjustment.quantityChange > 0 ? '+' : ''}{adjustment.quantityChange}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {adjustment.reason}
                          </Badge>
                        </TableCell>
                        <TableCell>{adjustment.createdBy}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Stock Adjustment Dialog */}
      <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Stock Level</DialogTitle>
            <DialogDescription>
              Make manual adjustments to stock quantity
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label>Product</Label>
              <Input value={getProductById(selectedProductId)?.name || ''} disabled />
            </div>

            <div>
              <Label>Warehouse</Label>
              <Input value={selectedWarehouse} disabled />
            </div>

            <div>
              <Label>Quantity Change</Label>
              <Input
                type="number"
                value={adjustmentQty || ''}
                onChange={(e) => setAdjustmentQty(Number(e.target.value))}
                placeholder="Enter +/- quantity..."
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use negative numbers to reduce stock, positive to increase
              </p>
            </div>

            <div>
              <Label>Reason</Label>
              <Select value={adjustmentReason} onValueChange={(value: any) => setAdjustmentReason(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="damage">Damage</SelectItem>
                  <SelectItem value="expiry">Expiry</SelectItem>
                  <SelectItem value="found">Found Stock</SelectItem>
                  <SelectItem value="theft">Theft/Loss</SelectItem>
                  <SelectItem value="correction">Correction</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Notes</Label>
              <Textarea
                value={adjustmentNotes}
                onChange={(e) => setAdjustmentNotes(e.target.value)}
                placeholder="Additional notes..."
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAdjustDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmAdjustment}>
              Confirm Adjustment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Stock Transfer Dialog (placeholder) */}
      <Dialog open={isTransferDialogOpen} onOpenChange={setIsTransferDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Stock Transfer</DialogTitle>
            <DialogDescription>
              Transfer stock between warehouses
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <p className="text-sm text-muted-foreground">Stock transfer functionality coming soon...</p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTransferDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
