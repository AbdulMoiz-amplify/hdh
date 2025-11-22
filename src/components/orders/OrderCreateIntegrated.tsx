import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  ShoppingCart, Plus, Minus, Trash2, AlertCircle, 
  CheckCircle, Package, CreditCard, Calculator, Printer
} from 'lucide-react';
import { useDataStore } from '../../lib/data-store';
import { useIntegration, useOrderFlow, useCreditFlow, usePricingFlow, formatPKR } from '../../lib/integration-engine';
import { toast } from 'sonner@2.0.3';
import { Alert, AlertDescription } from '../ui/alert';

type Company = 'al_noor' | 'falak';
type PriceTier = 'distribution' | 'wholesale' | 'retail';

interface OrderCreateIntegratedProps {
  company: Company;
  userId: string;
  onOrderCreated?: (orderId: string) => void;
}

interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export function OrderCreateIntegrated({ 
  company, 
  userId,
  onOrderCreated 
}: OrderCreateIntegratedProps) {
  const { customers, products } = useDataStore();
  const { createOrder } = useOrderFlow();
  const { checkCredit } = useCreditFlow();
  const { calculatePrice } = usePricingFlow();
  
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [priceTier, setPriceTier] = useState<PriceTier>('wholesale');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Credit check result
  const [creditCheck, setCreditCheck] = useState<any>(null);
  
  // Filter customers by company
  const companyCustomers = customers.filter(c => c.company === company);
  
  // Calculate totals
  const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);
  const tax = subtotal * 0.17; // 17% GST
  const grandTotal = subtotal + tax;
  
  // Check credit when customer or total changes
  useEffect(() => {
    if (selectedCustomer && grandTotal > 0) {
      const result = checkCredit(selectedCustomer, grandTotal);
      setCreditCheck(result);
    } else {
      setCreditCheck(null);
    }
  }, [selectedCustomer, grandTotal, checkCredit]);
  
  const handleAddProduct = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    // Check if already in cart
    const existing = orderItems.find(item => item.productId === productId);
    if (existing) {
      handleUpdateQuantity(productId, existing.quantity + 1);
      return;
    }
    
    // Calculate price with tier
    const unitPrice = calculatePrice(productId, 1, priceTier);
    
    const newItem: OrderItem = {
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity: 1,
      unitPrice,
      total: unitPrice
    };
    
    setOrderItems([...orderItems, newItem]);
    toast.success(`Added ${product.name}`);
  };
  
  const handleUpdateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      handleRemoveItem(productId);
      return;
    }
    
    setOrderItems(orderItems.map(item => {
      if (item.productId === productId) {
        // Recalculate price with new quantity (volume discounts)
        const unitPrice = calculatePrice(productId, newQuantity, priceTier) / newQuantity;
        return {
          ...item,
          quantity: newQuantity,
          unitPrice,
          total: unitPrice * newQuantity
        };
      }
      return item;
    }));
  };
  
  const handleRemoveItem = (productId: string) => {
    const item = orderItems.find(i => i.productId === productId);
    setOrderItems(orderItems.filter(item => item.productId !== productId));
    if (item) {
      toast.info(`Removed ${item.productName}`);
    }
  };
  
  const handleCreateOrder = async () => {
    // Validation
    if (!selectedCustomer) {
      toast.error('Please select a customer');
      return;
    }
    
    if (orderItems.length === 0) {
      toast.error('Please add at least one product');
      return;
    }
    
    if (creditCheck && !creditCheck.allowed) {
      toast.error('Credit limit exceeded', {
        description: creditCheck.message
      });
      return;
    }
    
    setIsProcessing(true);
    
    try {
      // Create order using integration engine
      const result = await createOrder({
        company,
        customerId: selectedCustomer,
        items: orderItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          priceTier
        })),
        notes,
        createdBy: userId
      });
      
      if (result.success) {
        // Show warnings if any
        if (result.warnings && result.warnings.length > 0) {
          result.warnings.forEach(warning => {
            toast.warning(warning);
          });
        }
        
        // Success
        toast.success('Order created successfully!', {
          description: `Order ${result.orderId} created with invoice ${result.invoiceId}`,
          action: result.invoiceId ? {
            label: 'Print Invoice',
            onClick: () => {
              // Open print dialog
              console.log('Print invoice:', result.invoiceId);
            }
          } : undefined
        });
        
        // Reset form
        setOrderItems([]);
        setSelectedCustomer('');
        setNotes('');
        setCreditCheck(null);
        
        // Callback
        if (onOrderCreated && result.orderId) {
          onOrderCreated(result.orderId);
        }
      } else {
        toast.error('Failed to create order', {
          description: result.message
        });
      }
    } catch (error) {
      toast.error('Error creating order', {
        description: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  const selectedCustomerData = companyCustomers.find(c => c.id === selectedCustomer);
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="size-5" />
            Create New Order
          </CardTitle>
          <CardDescription>
            Fully integrated order creation with stock, credit, and pricing
          </CardDescription>
        </CardHeader>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Order Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer & Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Customer Selection */}
              <div className="space-y-2">
                <Label>Customer *</Label>
                <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {companyCustomers.map(customer => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name} ({customer.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {/* Price Tier */}
              <div className="space-y-2">
                <Label>Price Tier *</Label>
                <Select value={priceTier} onValueChange={(v) => setPriceTier(v as PriceTier)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="distribution">
                      Distribution (Best Price)
                    </SelectItem>
                    <SelectItem value="wholesale">
                      Wholesale
                    </SelectItem>
                    <SelectItem value="retail">
                      Retail (List Price)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {/* Product Selection */}
              <div className="space-y-2">
                <Label>Add Products</Label>
                <Select onValueChange={handleAddProduct}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select product to add" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map(product => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} ({product.sku})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
          
          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="size-5" />
                Order Items ({orderItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {orderItems.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No items added yet. Select products above.
                </div>
              ) : (
                <div className="space-y-3">
                  {orderItems.map(item => (
                    <Card key={item.productId}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="font-medium">{item.productName}</div>
                            <div className="text-sm text-muted-foreground">
                              SKU: {item.sku} • {formatPKR(item.unitPrice)}/unit
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                            >
                              <Minus className="size-4" />
                            </Button>
                            
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => handleUpdateQuantity(item.productId, parseInt(e.target.value) || 0)}
                              className="w-20 text-center"
                              min="1"
                            />
                            
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                            >
                              <Plus className="size-4" />
                            </Button>
                            
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleRemoveItem(item.productId)}
                            >
                              <Trash2 className="size-4 text-red-600" />
                            </Button>
                          </div>
                          
                          <div className="text-right font-medium min-w-32">
                            {formatPKR(item.total)}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any notes for this order..."
                className="w-full min-h-24 p-3 rounded-lg border resize-none"
              />
            </CardContent>
          </Card>
        </div>
        
        {/* Right Column - Summary & Actions */}
        <div className="space-y-6">
          {/* Customer Info */}
          {selectedCustomerData && (
            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50">
              <CardHeader>
                <CardTitle className="text-lg">Customer Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-sm text-muted-foreground">Name</div>
                  <div className="font-medium">{selectedCustomerData.name}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Code</div>
                  <div className="font-medium">{selectedCustomerData.code}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Phone</div>
                  <div className="font-medium">{selectedCustomerData.phone}</div>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Credit Check */}
          {creditCheck && (
            <Alert variant={creditCheck.allowed ? 'default' : 'destructive'}>
              <CreditCard className="size-4" />
              <AlertDescription>
                <div className="space-y-1">
                  <div className="font-medium">
                    {creditCheck.allowed ? 'Credit Check Passed' : 'Credit Limit Exceeded'}
                  </div>
                  <div className="text-sm">
                    Available: {formatPKR(creditCheck.availableCredit)}
                  </div>
                  <div className="text-sm">
                    Limit: {formatPKR(creditCheck.creditLimit)}
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}
          
          {/* Order Summary */}
          <Card className="bg-gradient-to-br from-purple-50 to-indigo-50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calculator className="size-5" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal:</span>
                <span className="font-medium">{formatPKR(subtotal)}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-muted-foreground">GST (17%):</span>
                <span className="font-medium">{formatPKR(tax)}</span>
              </div>
              
              <div className="pt-3 border-t flex justify-between">
                <span className="font-bold">Grand Total:</span>
                <span className="font-bold text-xl">{formatPKR(grandTotal)}</span>
              </div>
              
              <div className="pt-3 space-y-2">
                <Badge variant="outline" className="w-full justify-center py-2">
                  Price Tier: {priceTier.charAt(0).toUpperCase() + priceTier.slice(1)}
                </Badge>
                <Badge variant="outline" className="w-full justify-center py-2">
                  {orderItems.length} Items
                </Badge>
              </div>
            </CardContent>
          </Card>
          
          {/* Actions */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <Button
                onClick={handleCreateOrder}
                disabled={isProcessing || orderItems.length === 0 || !selectedCustomer || (creditCheck && !creditCheck.allowed)}
                className="w-full"
                size="lg"
              >
                {isProcessing ? (
                  <>Processing...</>
                ) : (
                  <>
                    <CheckCircle className="size-5 mr-2" />
                    Create Order
                  </>
                )}
              </Button>
              
              <div className="text-xs text-center text-muted-foreground">
                This will:
                <ul className="mt-2 space-y-1">
                  <li>• Check & update stock levels</li>
                  <li>• Verify credit limits</li>
                  <li>• Generate invoice</li>
                  <li>• Send notifications</li>
                  <li>• Update analytics</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
