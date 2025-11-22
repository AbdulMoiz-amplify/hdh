import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Gift, Plus, Edit, Trash2, Tag, TrendingUp, Users, Package, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';
import { useDataStore } from '../../lib/data-store';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
  name?: string;
}

interface PromotionsProps {
  user: User;
  company: Company;
}

interface Promotion {
  id: string;
  name: string;
  type: 'discount' | 'buy_x_get_y' | 'bundle' | 'free_shipping';
  discountPercent?: number;
  discountAmount?: number;
  minPurchase?: number;
  products: string[];
  company: Company;
  active: boolean;
  startDate: string;
  endDate: string;
  description?: string;
  createdBy: string;
  createdAt: string;
}

export function PromotionsIntegrated({ user, company }: PromotionsProps) {
  const { products } = useDataStore();

  const [promotions, setPromotions] = useState<Promotion[]>([
    {
      id: 'PROMO-001',
      name: 'Summer Sale - 10% Off',
      type: 'discount',
      discountPercent: 10,
      minPurchase: 5000,
      products: [],
      company: 'al_noor',
      active: true,
      startDate: '01/06/2025',
      endDate: '31/08/2025',
      description: 'Get 10% off on purchases above PKR 5,000',
      createdBy: 'Admin',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'PROMO-002',
      name: 'Buy 2 Get 1 Free - Beverages',
      type: 'buy_x_get_y',
      products: ['BEV-001', 'BEV-002'],
      company: 'falak',
      active: true,
      startDate: '01/01/2025',
      endDate: '31/12/2025',
      description: 'Buy 2 beverage items, get 1 free',
      createdBy: 'Admin',
      createdAt: new Date().toISOString(),
    },
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedPromo, setSelectedPromo] = useState<Promotion | null>(null);
  const [promoForm, setPromoForm] = useState({
    name: '',
    type: 'discount' as const,
    discountPercent: 0,
    discountAmount: 0,
    minPurchase: 0,
    startDate: '',
    endDate: '',
    description: '',
  });

  const companyPromotions = promotions.filter(p => p.company === company);
  const activePromotions = companyPromotions.filter(p => p.active);
  const inactivePromotions = companyPromotions.filter(p => !p.active);

  const handleCreatePromotion = () => {
    setFormMode('create');
    setSelectedPromo(null);
    setPromoForm({
      name: '',
      type: 'discount',
      discountPercent: 0,
      discountAmount: 0,
      minPurchase: 0,
      startDate: '',
      endDate: '',
      description: '',
    });
    setIsDialogOpen(true);
  };

  const handleSavePromotion = () => {
    if (!promoForm.name || !promoForm.startDate || !promoForm.endDate) {
      toast.error('Please fill all required fields');
      return;
    }

    if (formMode === 'create') {
      const newPromo: Promotion = {
        id: `PROMO-${Date.now()}`,
        name: promoForm.name,
        type: promoForm.type,
        discountPercent: promoForm.discountPercent,
        discountAmount: promoForm.discountAmount,
        minPurchase: promoForm.minPurchase,
        products: [],
        company,
        active: true,
        startDate: promoForm.startDate,
        endDate: promoForm.endDate,
        description: promoForm.description,
        createdBy: user.name || user.id,
        createdAt: new Date().toISOString(),
      };

      setPromotions([...promotions, newPromo]);
      toast.success('Promotion created successfully!');
    }

    setIsDialogOpen(false);
  };

  const handleTogglePromotion = (promoId: string, currentStatus: boolean) => {
    setPromotions(promotions.map(p =>
      p.id === promoId ? { ...p, active: !currentStatus } : p
    ));
    toast.success(`Promotion ${!currentStatus ? 'activated' : 'deactivated'}`);
  };

  const handleDeletePromotion = (promoId: string) => {
    if (confirm('Are you sure you want to delete this promotion?')) {
      setPromotions(promotions.filter(p => p.id !== promoId));
      toast.success('Promotion deleted successfully!');
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl tracking-tight">Promotions & Campaigns</h1>
          <p className="text-muted-foreground mt-2">Manage discounts and promotional offers</p>
        </motion.div>
        <Button onClick={handleCreatePromotion}>
          <Plus className="size-4 mr-2" />
          Create Promotion
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Active Promotions</p>
                <p className="text-3xl font-bold text-emerald-600">{activePromotions.length}</p>
              </div>
              <Gift className="size-8 text-emerald-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Inactive Promotions</p>
                <p className="text-3xl font-bold text-red-600">{inactivePromotions.length}</p>
              </div>
              <Tag className="size-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-indigo-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Promotions</p>
                <p className="text-3xl font-bold">{companyPromotions.length}</p>
              </div>
              <TrendingUp className="size-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Products</p>
                <p className="text-3xl font-bold">{products.filter(p => p.company === company).length}</p>
              </div>
              <Package className="size-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Promotions Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Promotions</CardTitle>
          <CardDescription>Manage promotional offers and discounts</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Min Purchase</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {companyPromotions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    No promotions found
                  </TableCell>
                </TableRow>
              ) : (
                companyPromotions.map((promo) => (
                  <TableRow key={promo.id} className="hover:bg-slate-50">
                    <TableCell className="font-medium">{promo.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {promo.type.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {promo.discountPercent && `${promo.discountPercent}%`}
                      {promo.discountAmount && `PKR ${promo.discountAmount}`}
                    </TableCell>
                    <TableCell>
                      {promo.minPurchase ? `PKR ${promo.minPurchase.toLocaleString()}` : '-'}
                    </TableCell>
                    <TableCell>{promo.startDate}</TableCell>
                    <TableCell>{promo.endDate}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={promo.active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}
                      >
                        {promo.active ? (
                          <>
                            <CheckCircle className="size-3 mr-1" />
                            Active
                          </>
                        ) : (
                          <>
                            <XCircle className="size-3 mr-1" />
                            Inactive
                          </>
                        )}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleTogglePromotion(promo.id, promo.active)}
                        >
                          {promo.active ? (
                            <XCircle className="size-4 text-red-600" />
                          ) : (
                            <CheckCircle className="size-4 text-emerald-600" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeletePromotion(promo.id)}
                        >
                          <Trash2 className="size-4 text-red-600" />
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

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {formMode === 'create' ? 'Create New Promotion' : 'Edit Promotion'}
            </DialogTitle>
            <DialogDescription>
              Set up promotional offers and discounts
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label>Promotion Name *</Label>
              <Input
                value={promoForm.name}
                onChange={(e) => setPromoForm({ ...promoForm, name: e.target.value })}
                placeholder="e.g., Summer Sale 2025"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Type *</Label>
                <Select value={promoForm.type} onValueChange={(value: any) => setPromoForm({ ...promoForm, type: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="discount">Percentage Discount</SelectItem>
                    <SelectItem value="buy_x_get_y">Buy X Get Y</SelectItem>
                    <SelectItem value="bundle">Bundle Offer</SelectItem>
                    <SelectItem value="free_shipping">Free Shipping</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {promoForm.type === 'discount' && (
                <div>
                  <Label>Discount Percentage (%)</Label>
                  <Input
                    type="number"
                    value={promoForm.discountPercent}
                    onChange={(e) => setPromoForm({ ...promoForm, discountPercent: Number(e.target.value) })}
                    placeholder="10"
                  />
                </div>
              )}
            </div>

            <div>
              <Label>Minimum Purchase (PKR)</Label>
              <Input
                type="number"
                value={promoForm.minPurchase}
                onChange={(e) => setPromoForm({ ...promoForm, minPurchase: Number(e.target.value) })}
                placeholder="0"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Start Date *</Label>
                <Input
                  type="date"
                  value={promoForm.startDate}
                  onChange={(e) => setPromoForm({ ...promoForm, startDate: e.target.value })}
                />
              </div>
              <div>
                <Label>End Date *</Label>
                <Input
                  type="date"
                  value={promoForm.endDate}
                  onChange={(e) => setPromoForm({ ...promoForm, endDate: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                value={promoForm.description}
                onChange={(e) => setPromoForm({ ...promoForm, description: e.target.value })}
                placeholder="Enter promotion details..."
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSavePromotion}>
              {formMode === 'create' ? 'Create Promotion' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
