import { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import {
  Tag,
  Percent,
  Gift,
  TrendingUp,
  Plus,
  Search,
  Download,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Calendar,
  Package
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
}

interface PromotionsProps {
  user: User;
  company: Company;
}

interface Promotion {
  id: string;
  name: string;
  type: 'discount_percentage' | 'discount_fixed' | 'buy_x_get_y' | 'bundle' | 'free_product';
  description: string;
  value: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'scheduled' | 'expired' | 'paused';
  applicableProducts?: string;
  minOrderValue?: number;
  usage: number;
}

const INITIAL_PROMOTIONS: Promotion[] = [
  { 
    id: 'PROMO-001', 
    name: 'Ramadan Special 10% Off', 
    type: 'discount_percentage', 
    description: 'Special discount for Ramadan on all beverage products',
    value: '10%',
    startDate: '01/03/2024',
    endDate: '31/03/2024',
    status: 'active',
    applicableProducts: 'Beverages',
    minOrderValue: 5000,
    usage: 124
  },
  { 
    id: 'PROMO-002', 
    name: 'Buy 10 Get 1 Free - Tapal Tea', 
    type: 'buy_x_get_y', 
    description: 'Purchase 10 packs of Tapal Tea and get 1 free',
    value: 'Buy 10 Get 1',
    startDate: '15/11/2024',
    endDate: '30/11/2024',
    status: 'active',
    applicableProducts: 'Tapal Tea 900g',
    usage: 45
  },
  { 
    id: 'PROMO-003', 
    name: 'PKR 500 Off on Orders Above 20K', 
    type: 'discount_fixed', 
    description: 'Flat PKR 500 discount on orders exceeding PKR 20,000',
    value: 'PKR 500',
    startDate: '01/11/2024',
    endDate: '30/11/2024',
    status: 'active',
    minOrderValue: 20000,
    usage: 87
  },
  { 
    id: 'PROMO-004', 
    name: 'New Year Mega Sale', 
    type: 'discount_percentage', 
    description: '15% discount on all products',
    value: '15%',
    startDate: '01/12/2024',
    endDate: '07/12/2024',
    status: 'scheduled',
    usage: 0
  },
];

const STATUS_CONFIG = {
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: CheckCircle },
  scheduled: { label: 'Scheduled', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Calendar },
  expired: { label: 'Expired', color: 'bg-gray-100 text-gray-800 border-gray-200', icon: XCircle },
  paused: { label: 'Paused', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: XCircle },
};

const TYPE_CONFIG = {
  discount_percentage: { label: 'Percentage Discount', icon: Percent },
  discount_fixed: { label: 'Fixed Amount Off', icon: Tag },
  buy_x_get_y: { label: 'Buy X Get Y Free', icon: Gift },
  bundle: { label: 'Bundle Offer', icon: Package },
  free_product: { label: 'Free Product', icon: Gift },
};

export function Promotions({ user, company }: PromotionsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [promotions, setPromotions] = useState<Promotion[]>(INITIAL_PROMOTIONS);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null);

  const filteredPromotions = promotions.filter(promo =>
    promo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    promo.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: promotions.length,
    active: promotions.filter(p => p.status === 'active').length,
    scheduled: promotions.filter(p => p.status === 'scheduled').length,
    totalUsage: promotions.reduce((sum, p) => sum + p.usage, 0),
  };

  const handleCreatePromotion = () => {
    setIsCreateDialogOpen(true);
  };

  const handleEditPromotion = (promo: Promotion) => {
    setSelectedPromotion(promo);
    setIsEditDialogOpen(true);
  };

  const handleDeletePromotion = (id: string) => {
    setPromotions(promotions.filter(p => p.id !== id));
    toast.success('Promotion deleted successfully!');
  };

  const handleToggleStatus = (id: string) => {
    setPromotions(promotions.map(p =>
      p.id === id ? { ...p, status: p.status === 'active' ? 'paused' : 'active' } : p
    ));
    toast.success('Promotion status updated!');
  };

  const confirmCreate = () => {
    toast.success('Promotion created successfully!');
    setIsCreateDialogOpen(false);
  };

  const confirmEdit = () => {
    toast.success('Promotion updated successfully!');
    setIsEditDialogOpen(false);
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl tracking-tight">Promotions & Schemes</h1>
          <p className="text-muted-foreground mt-2">Manage discounts, offers, and promotional campaigns</p>
        </motion.div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11" onClick={() => toast.success('Exporting promotion data...')}>
            <Download className="size-4 mr-2" />
            Export
          </Button>
          <Button 
            className="h-11 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/30"
            onClick={handleCreatePromotion}
          >
            <Plus className="size-4 mr-2" />
            Create Promotion
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Tag className="size-5" />
              <span className="text-sm opacity-90">Total Promotions</span>
            </div>
            <div className="text-3xl">{stats.total}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <CheckCircle className="size-4" />
              <span className="text-xs font-medium">Active</span>
            </div>
            <div className="text-3xl text-emerald-600">{stats.active}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Calendar className="size-4" />
              <span className="text-xs font-medium">Scheduled</span>
            </div>
            <div className="text-3xl">{stats.scheduled}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <TrendingUp className="size-4" />
              <span className="text-xs font-medium">Total Usage</span>
            </div>
            <div className="text-3xl">{stats.totalUsage}</div>
          </CardContent>
        </Card>
      </div>

      {/* Promotions List */}
      <Card className="shadow-lg border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Promotions</CardTitle>
              <CardDescription>Active and scheduled promotional campaigns</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                placeholder="Search promotions..." 
                className="pl-10 w-64 h-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Promo ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPromotions.map((promo, index) => (
                  <motion.tr
                    key={promo.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-secondary/50 transition-colors"
                  >
                    <TableCell>
                      <Badge variant="outline" className="font-mono">{promo.id}</Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{promo.name}</div>
                        <div className="text-xs text-muted-foreground">{promo.description}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                        {TYPE_CONFIG[promo.type].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{promo.value}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {promo.startDate} - {promo.endDate}
                    </TableCell>
                    <TableCell>{promo.usage} times</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={STATUS_CONFIG[promo.status].color}>
                        {STATUS_CONFIG[promo.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {promo.status === 'active' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="text-amber-600 hover:bg-amber-50"
                            onClick={() => handleToggleStatus(promo.id)}
                          >
                            Pause
                          </Button>
                        )}
                        {promo.status === 'paused' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="text-emerald-600 hover:bg-emerald-50"
                            onClick={() => handleToggleStatus(promo.id)}
                          >
                            Activate
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleEditPromotion(promo)}
                        >
                          <Edit className="size-3 mr-1" />
                          Edit
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="hover:bg-red-50 hover:text-red-700"
                          onClick={() => handleDeletePromotion(promo.id)}
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Promotion Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Promotion</DialogTitle>
            <DialogDescription>Set up a new promotional campaign or discount scheme</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Promotion Name</Label>
              <Input placeholder="e.g., Summer Sale 2024" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea placeholder="Brief description of the promotion" rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Promotion Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="discount_percentage">Percentage Discount</SelectItem>
                    <SelectItem value="discount_fixed">Fixed Amount Off</SelectItem>
                    <SelectItem value="buy_x_get_y">Buy X Get Y Free</SelectItem>
                    <SelectItem value="bundle">Bundle Offer</SelectItem>
                    <SelectItem value="free_product">Free Product</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Discount Value</Label>
                <Input placeholder="e.g., 10% or PKR 500" />
              </div>
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="date" />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input type="date" />
              </div>
              <div className="space-y-2">
                <Label>Applicable Products (Optional)</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="All products" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Products</SelectItem>
                    <SelectItem value="beverages">Beverages</SelectItem>
                    <SelectItem value="oils">Oils & Ghee</SelectItem>
                    <SelectItem value="spices">Spices</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Minimum Order Value (Optional)</Label>
                <Input type="number" placeholder="PKR" />
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600" onClick={confirmCreate}>
                Create Promotion
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Promotion Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Promotion - {selectedPromotion?.id}</DialogTitle>
            <DialogDescription>Update promotional campaign details</DialogDescription>
          </DialogHeader>
          {selectedPromotion && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Promotion Name</Label>
                <Input defaultValue={selectedPromotion.name} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea defaultValue={selectedPromotion.description} rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input type="date" defaultValue={selectedPromotion.startDate} />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input type="date" defaultValue={selectedPromotion.endDate} />
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600" onClick={confirmEdit}>
                  Update Promotion
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
