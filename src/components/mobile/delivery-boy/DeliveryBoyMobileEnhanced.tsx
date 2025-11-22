import { useState } from 'react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Avatar, AvatarFallback } from '../../ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { ScrollArea } from '../../ui/scroll-area';
import { Separator } from '../../ui/separator';
import {
  Home, Truck, DollarSign, BarChart3, User, LogOut, Package, CheckCircle, XCircle, 
  Calendar, MapPin, ChevronRight, Phone, Navigation, Camera, Clock, AlertCircle,
  TrendingUp, Wallet, CreditCard, Banknote, RefreshCw, MessageSquare, Mail,
  Star, Award, Target, Zap, Route, Building2, Receipt, FileText, Download,
  CheckCheck, Timer, AlertTriangle, Info, Settings, Bell, Search, Filter,
  SortAsc, Eye, Share2, Copy, Edit, Trash2, MoreVertical, ChevronDown,
  ArrowRight, ArrowLeft, PlayCircle, PauseCircle, StopCircle, Image as ImageIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  name: string;
  username: string;
  role: 'delivery_boy';
  companies: Company[];
  routes?: string[];
}

interface DeliveryBoyMobileProps {
  user: User;
  company: Company;
  onCompanyChange: (company: Company) => void;
  onLogout: () => void;
}

interface Delivery {
  id: string;
  shop: string;
  route: string;
  amount: number;
  status: 'pending' | 'delivered' | 'returned' | 'cancelled';
  address: string;
  phone: string;
  items: number;
  orderDate: string;
  invoiceNo?: string;
  priority?: 'normal' | 'urgent';
  paymentMethod?: 'cash' | 'credit' | 'card';
  latitude?: number;
  longitude?: number;
}

interface Collection {
  id: string;
  shop: string;
  amount: number;
  method: 'cash' | 'card' | 'transfer' | 'easypaisa' | 'jazzcash';
  time: string;
  receiptNo: string;
}

type Tab = 'home' | 'deliveries' | 'collections' | 'summary' | 'profile';
type DeliveryFilter = 'all' | 'pending' | 'delivered' | 'returned';

const DELIVERIES_DATA: Delivery[] = [
  { id: 'DEL-001', shop: 'City Mart', route: 'RT-001', amount: 45230, status: 'pending', address: 'Shop 12, Main Road, Saddar, Karachi', phone: '0300-1234567', items: 15, orderDate: '18/11/2024', invoiceNo: 'INV-1001', priority: 'urgent', paymentMethod: 'cash' },
  { id: 'DEL-002', shop: 'Ahmed Store', route: 'RT-001', amount: 28900, status: 'delivered', address: 'Block A, Street 5, Saddar, Karachi', phone: '0321-9876543', items: 8, orderDate: '18/11/2024', invoiceNo: 'INV-1002', paymentMethod: 'credit' },
  { id: 'DEL-003', shop: 'Bilal Mart', route: 'RT-002', amount: 67800, status: 'pending', address: 'Plaza 3, Main Boulevard, Gulshan, Karachi', phone: '0333-5555555', items: 22, orderDate: '18/11/2024', invoiceNo: 'INV-1003', priority: 'normal', paymentMethod: 'cash' },
  { id: 'DEL-004', shop: 'Rainbow Super Store', route: 'RT-001', amount: 92100, status: 'pending', address: 'Corner Shop, Tariq Road, Saddar, Karachi', phone: '0312-7777777', items: 35, orderDate: '18/11/2024', invoiceNo: 'INV-1004', priority: 'urgent', paymentMethod: 'cash' },
  { id: 'DEL-005', shop: 'Green Valley Mart', route: 'RT-002', amount: 34500, status: 'delivered', address: 'Market Area, Gulshan-e-Iqbal, Karachi', phone: '0345-2222222', items: 12, orderDate: '18/11/2024', invoiceNo: 'INV-1005', paymentMethod: 'card' },
  { id: 'DEL-006', shop: 'Fresh Foods', route: 'RT-001', amount: 18900, status: 'returned', address: 'Street 8, Block B, PECHS, Karachi', phone: '0301-8888888', items: 6, orderDate: '18/11/2024', invoiceNo: 'INV-1006', paymentMethod: 'cash' },
];

const COLLECTIONS_DATA: Collection[] = [
  { id: 'COL-001', shop: 'Ahmed Store', amount: 28900, method: 'cash', time: '10:30 AM', receiptNo: 'RCP-1001' },
  { id: 'COL-002', shop: 'Green Valley Mart', amount: 34500, method: 'card', time: '11:45 AM', receiptNo: 'RCP-1002' },
  { id: 'COL-003', shop: 'City Supermarket', amount: 52000, method: 'easypaisa', time: '02:15 PM', receiptNo: 'RCP-1003' },
];

export function DeliveryBoyMobileEnhanced({ user, company, onCompanyChange, onLogout }: DeliveryBoyMobileProps) {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [deliveries, setDeliveries] = useState<Delivery[]>(DELIVERIES_DATA);
  const [collections, setCollections] = useState<Collection[]>(COLLECTIONS_DATA);
  const [deliveryFilter, setDeliveryFilter] = useState<DeliveryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dialog States
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
  const [isDeliveryDialogOpen, setIsDeliveryDialogOpen] = useState(false);
  const [isCollectionDialogOpen, setIsCollectionDialogOpen] = useState(false);
  const [isReturnDialogOpen, setIsReturnDialogOpen] = useState(false);
  const [isProofDialogOpen, setIsProofDialogOpen] = useState(false);
  
  // Form States
  const [collectionAmount, setCollectionAmount] = useState('');
  const [collectionMethod, setCollectionMethod] = useState<'cash' | 'card' | 'transfer' | 'easypaisa' | 'jazzcash'>('cash');
  const [returnReason, setReturnReason] = useState('');
  const [proofImage, setProofImage] = useState<string | null>(null);

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-blue-600 to-purple-600'
    : 'from-emerald-600 via-green-600 to-teal-600';

  const accentColor = company === 'al_noor' ? 'indigo' : 'emerald';

  // Stats Calculations
  const stats = {
    total: deliveries.length,
    pending: deliveries.filter(d => d.status === 'pending').length,
    delivered: deliveries.filter(d => d.status === 'delivered').length,
    returned: deliveries.filter(d => d.status === 'returned').length,
    totalAmount: deliveries.reduce((sum, d) => sum + d.amount, 0),
    collectedAmount: collections.reduce((sum, c) => sum + c.amount, 0),
    completionRate: Math.round((deliveries.filter(d => d.status === 'delivered').length / deliveries.length) * 100),
  };

  // Filter Deliveries
  const filteredDeliveries = deliveries.filter(delivery => {
    const matchesFilter = deliveryFilter === 'all' || delivery.status === deliveryFilter;
    const matchesSearch = delivery.shop.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          delivery.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          delivery.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Mark as Delivered
  const markAsDelivered = (delivery: Delivery) => {
    setSelectedDelivery(delivery);
    setIsDeliveryDialogOpen(true);
  };

  const confirmDelivery = () => {
    if (selectedDelivery) {
      setDeliveries(deliveries.map(d => 
        d.id === selectedDelivery.id ? { ...d, status: 'delivered' as const } : d
      ));
      toast.success(`${selectedDelivery.shop} marked as delivered!`);
      setIsDeliveryDialogOpen(false);
      setSelectedDelivery(null);
      
      // Open collection dialog if cash payment
      if (selectedDelivery.paymentMethod === 'cash') {
        setTimeout(() => {
          setSelectedDelivery(deliveries.find(d => d.id === selectedDelivery.id) || null);
          setCollectionAmount(selectedDelivery.amount.toString());
          setIsCollectionDialogOpen(true);
        }, 500);
      }
    }
  };

  // Mark as Returned
  const markAsReturned = (delivery: Delivery) => {
    setSelectedDelivery(delivery);
    setIsReturnDialogOpen(true);
  };

  const confirmReturn = () => {
    if (selectedDelivery && returnReason.trim()) {
      setDeliveries(deliveries.map(d => 
        d.id === selectedDelivery.id ? { ...d, status: 'returned' as const } : d
      ));
      toast.warning(`${selectedDelivery.shop} marked as returned`);
      setIsReturnDialogOpen(false);
      setSelectedDelivery(null);
      setReturnReason('');
    }
  };

  // Record Collection
  const recordCollection = () => {
    if (selectedDelivery && collectionAmount && parseFloat(collectionAmount) > 0) {
      const newCollection: Collection = {
        id: `COL-${Date.now()}`,
        shop: selectedDelivery.shop,
        amount: parseFloat(collectionAmount),
        method: collectionMethod,
        time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        receiptNo: `RCP-${1000 + collections.length + 1}`,
      };
      
      setCollections([...collections, newCollection]);
      toast.success(`Collection recorded: PKR ${parseFloat(collectionAmount).toLocaleString()}`);
      setIsCollectionDialogOpen(false);
      setCollectionAmount('');
      setSelectedDelivery(null);
    }
  };

  // View Delivery Details
  const viewDeliveryDetails = (delivery: Delivery) => {
    setSelectedDelivery(delivery);
    setIsProofDialogOpen(true);
  };

  // Navigation to Maps
  const navigateToLocation = (delivery: Delivery) => {
    toast.info(`Opening navigation to ${delivery.shop}...`);
  };

  // Call Customer
  const callCustomer = (phone: string) => {
    toast.info(`Calling ${phone}...`);
  };

  // Home Tab Content
  const renderHomeTab = () => (
    <div className="p-4 space-y-4">
      {/* Date & Time */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-800">
          <Calendar className="size-4 text-indigo-600" />
          <span>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Karachi' })}</span>
        </div>
        <Badge className={`${company === 'al_noor' ? 'bg-indigo-600' : 'bg-emerald-600'} text-white shadow-md`}>
          <Clock className="size-3 mr-1" />
          {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
        </Badge>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
          <Card className={`border-2 shadow-lg ${stats.pending > 0 ? 'border-orange-500 bg-white' : 'border-gray-300'}`}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-orange-700 mb-2">
                <Truck className="size-5" />
                <span className="text-sm font-bold">Pending</span>
              </div>
              <p className="text-4xl font-extrabold text-orange-600">{stats.pending}</p>
              <p className="text-xs font-semibold text-gray-800 mt-2">out of {stats.total} deliveries</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
          <Card className="border-2 border-green-500 shadow-lg bg-white">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-green-700 mb-2">
                <CheckCircle className="size-5" />
                <span className="text-sm font-bold">Delivered</span>
              </div>
              <p className="text-4xl font-extrabold text-green-600">{stats.delivered}</p>
              <p className="text-xs font-semibold text-gray-800 mt-2">{stats.completionRate}% complete</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
          <Card className="border-2 border-blue-500 shadow-lg bg-white">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-blue-700 mb-2">
                <DollarSign className="size-5" />
                <span className="text-sm font-bold">Collections</span>
              </div>
              <p className="text-2xl font-extrabold text-blue-600">PKR {(stats.collectedAmount / 1000).toFixed(0)}K</p>
              <p className="text-xs font-semibold text-gray-800 mt-2">{collections.length} transactions</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
          <Card className="border-2 border-purple-500 shadow-lg bg-white">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-purple-700 mb-2">
                <Target className="size-5" />
                <span className="text-sm font-bold">Performance</span>
              </div>
              <div className="flex items-baseline gap-1">
                <p className="text-4xl font-extrabold text-purple-600">{stats.completionRate}%</p>
              </div>
              <div className="w-full bg-gray-300 rounded-full h-2.5 mt-2 shadow-inner">
                <div className="bg-purple-600 h-2.5 rounded-full shadow-sm" style={{ width: `${stats.completionRate}%` }}></div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Priority Deliveries */}
      {deliveries.filter(d => d.status === 'pending' && d.priority === 'urgent').length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="border-2 border-red-500 shadow-lg bg-white">
            <CardHeader className="pb-3 bg-red-50">
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-5 text-red-700" />
                <CardTitle className="text-base font-bold text-red-800">Urgent Deliveries</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 pt-3">
              {deliveries.filter(d => d.status === 'pending' && d.priority === 'urgent').map(delivery => (
                <div 
                  key={delivery.id} 
                  className="p-3 bg-red-50 rounded-lg border-2 border-red-400 cursor-pointer hover:shadow-md transition-all hover:bg-red-100"
                  onClick={() => viewDeliveryDetails(delivery)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-bold text-sm text-gray-900">{delivery.shop}</p>
                      <p className="text-xs font-semibold text-gray-700 flex items-center gap-1 mt-1">
                        <MapPin className="size-3" />
                        {delivery.address.split(',')[0]}
                      </p>
                    </div>
                    <Badge className="bg-red-700 text-white border-0 shadow-md font-bold">
                      URGENT
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm font-bold text-gray-900">PKR {delivery.amount.toLocaleString()}</span>
                    <ChevronRight className="size-4 text-gray-700" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Today's Route */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <Card className="shadow-lg border-2 border-gray-300 bg-white">
          <CardHeader className="pb-3 bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Route className="size-5 text-indigo-700" />
                <CardTitle className="text-base font-bold text-gray-900">Today's Route</CardTitle>
              </div>
              <Badge className={`${company === 'al_noor' ? 'bg-indigo-700' : 'bg-emerald-700'} text-white shadow-md font-bold`}>
                {user.routes?.[0] || 'RT-001'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 pt-3">
            {deliveries.filter(d => d.status === 'pending').slice(0, 3).map((delivery, index) => (
              <motion.div
                key={delivery.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="p-3 bg-gray-100 rounded-lg border-2 border-gray-300 cursor-pointer hover:shadow-md transition-all hover:border-indigo-500"
                onClick={() => viewDeliveryDetails(delivery)}
              >
                <div className="flex items-start gap-3">
                  <div className="flex items-center justify-center size-9 rounded-full bg-indigo-700 text-white font-extrabold text-base shadow-md">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sm text-gray-900">{delivery.shop}</p>
                    <p className="text-xs font-semibold text-gray-700 flex items-center gap-1 mt-1">
                      <MapPin className="size-3" />
                      {delivery.address.split(',').slice(0, 2).join(',')}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className="text-xs bg-gray-800 text-white font-semibold">
                        {delivery.items} items
                      </Badge>
                      <Badge className="text-xs bg-indigo-700 text-white font-semibold">
                        PKR {delivery.amount.toLocaleString()}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="hover:bg-blue-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigateToLocation(delivery);
                    }}
                  >
                    <Navigation className="size-5 text-blue-700" />
                  </Button>
                </div>
              </motion.div>
            ))}
            {stats.pending > 3 && (
              <Button 
                className="w-full font-bold text-indigo-800 border-2 border-indigo-400 hover:bg-indigo-100 bg-white"
                onClick={() => setActiveTab('deliveries')}
              >
                View all {stats.pending} pending deliveries
                <ChevronRight className="size-4 ml-1" />
              </Button>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );

  // Deliveries Tab Content
  const renderDeliveriesTab = () => (
    <div className="p-4 space-y-4">
      {/* Search & Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-500" />
          <Input
            placeholder="Search deliveries..."
            className="pl-10 border-2 border-gray-300 font-medium"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {[
            { id: 'all', label: 'All', count: stats.total },
            { id: 'pending', label: 'Pending', count: stats.pending },
            { id: 'delivered', label: 'Delivered', count: stats.delivered },
            { id: 'returned', label: 'Returned', count: stats.returned },
          ].map(filter => (
            <Button
              key={filter.id}
              variant={deliveryFilter === filter.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setDeliveryFilter(filter.id as DeliveryFilter)}
              className={deliveryFilter === filter.id ? `bg-gradient-to-r ${gradientColor} shadow-lg font-bold` : 'border-2 font-semibold'}
            >
              {filter.label}
              <Badge variant="secondary" className={deliveryFilter === filter.id ? 'ml-2 bg-white/30 text-white font-bold' : 'ml-2 font-bold'}>
                {filter.count}
              </Badge>
            </Button>
          ))}
        </div>
      </div>

      {/* Deliveries List */}
      <ScrollArea className="h-[calc(100vh-320px)]">
        <AnimatePresence>
          {filteredDeliveries.length === 0 ? (
            <div className="text-center py-12">
              <Package className="size-12 mx-auto mb-3 text-gray-500" />
              <p className="text-gray-600 font-semibold">No deliveries found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDeliveries.map((delivery, index) => (
                <motion.div
                  key={delivery.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className={`cursor-pointer hover:shadow-xl transition-all border-2 ${
                    delivery.priority === 'urgent' ? 'border-red-500 bg-white' : 'border-gray-300 bg-white'
                  }`}>
                    <CardContent className="pt-4">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-gray-900">{delivery.shop}</h3>
                            {delivery.priority === 'urgent' && (
                              <Badge className="bg-red-700 text-white border-0 text-xs font-bold">
                                <Zap className="size-3 mr-1" />
                                URGENT
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                            <MapPin className="size-3" />
                            {delivery.address}
                          </p>
                        </div>
                        <Badge 
                          className={
                            delivery.status === 'delivered' ? 'bg-green-700 text-white border-0 font-bold' :
                            delivery.status === 'pending' ? 'bg-orange-600 text-white border-0 font-bold' :
                            delivery.status === 'returned' ? 'bg-red-700 text-white border-0 font-bold' :
                            'bg-gray-700 text-white border-0 font-bold'
                          }
                        >
                          {delivery.status === 'delivered' && <CheckCircle className="size-3 mr-1" />}
                          {delivery.status === 'pending' && <Clock className="size-3 mr-1" />}
                          {delivery.status === 'returned' && <XCircle className="size-3 mr-1" />}
                          {delivery.status.toUpperCase()}
                        </Badge>
                      </div>

                      {/* Details */}
                      <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                        <div className="flex items-center gap-1 font-semibold text-gray-800">
                          <Receipt className="size-3" />
                          {delivery.invoiceNo}
                        </div>
                        <div className="flex items-center gap-1 font-semibold text-gray-800">
                          <Package className="size-3" />
                          {delivery.items} items
                        </div>
                        <div className="flex items-center gap-1 font-semibold text-gray-800">
                          <Phone className="size-3" />
                          {delivery.phone}
                        </div>
                        <div className="flex items-center gap-1 font-semibold text-gray-800">
                          <Wallet className="size-3" />
                          {delivery.paymentMethod?.toUpperCase()}
                        </div>
                      </div>

                      {/* Amount */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-extrabold text-indigo-700">
                          PKR {delivery.amount.toLocaleString()}
                        </span>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="hover:bg-blue-100"
                            onClick={(e) => {
                              e.stopPropagation();
                              callCustomer(delivery.phone);
                            }}
                          >
                            <Phone className="size-4 text-blue-700" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="hover:bg-green-100"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigateToLocation(delivery);
                            }}
                          >
                            <Navigation className="size-4 text-green-700" />
                          </Button>
                        </div>
                      </div>

                      {/* Actions */}
                      {delivery.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            className={`flex-1 bg-gradient-to-r ${gradientColor} shadow-md font-bold`}
                            onClick={() => markAsDelivered(delivery)}
                          >
                            <CheckCircle className="size-4 mr-1" />
                            Mark Delivered
                          </Button>
                          <Button 
                            size="sm" 
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold shadow-md"
                            onClick={() => markAsReturned(delivery)}
                          >
                            <XCircle className="size-4 mr-1" />
                            Return
                          </Button>
                        </div>
                      )}

                      {delivery.status === 'delivered' && (
                        <div className="flex items-center gap-2 text-xs font-bold text-green-800 bg-green-100 p-2 rounded border-2 border-green-300">
                          <CheckCheck className="size-4" />
                          <span>Delivered successfully</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </ScrollArea>
    </div>
  );

  // Collections Tab Content
  const renderCollectionsTab = () => (
    <div className="p-4 space-y-4">
      {/* Total Collections */}
      <Card className="shadow-lg border-2 border-green-500 bg-white">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-green-800">
              <Wallet className="size-6" />
              <span className="text-base font-bold">Total Collections</span>
            </div>
            <Badge className="bg-green-700 text-white font-bold shadow-md">
              {collections.length} transactions
            </Badge>
          </div>
          <div className="text-4xl font-extrabold text-green-700 mb-4">
            PKR {stats.collectedAmount.toLocaleString()}
          </div>
          
          {/* Breakdown by Method */}
          <Separator className="my-3" />
          <div className="space-y-2 text-sm">
            {[
              { method: 'cash', icon: Banknote, color: 'text-green-700', bgColor: 'bg-green-100', borderColor: 'border-green-300' },
              { method: 'card', icon: CreditCard, color: 'text-blue-700', bgColor: 'bg-blue-100', borderColor: 'border-blue-300' },
              { method: 'easypaisa', icon: Wallet, color: 'text-purple-700', bgColor: 'bg-purple-100', borderColor: 'border-purple-300' },
              { method: 'transfer', icon: DollarSign, color: 'text-indigo-700', bgColor: 'bg-indigo-100', borderColor: 'border-indigo-300' },
            ].map(({ method, icon: Icon, color, bgColor, borderColor }) => {
              const amount = collections
                .filter(c => c.method === method)
                .reduce((sum, c) => sum + c.amount, 0);
              const count = collections.filter(c => c.method === method).length;
              
              if (count === 0) return null;
              
              return (
                <div key={method} className={`flex items-center justify-between p-3 ${bgColor} rounded-lg border-2 ${borderColor}`}>
                  <div className="flex items-center gap-2">
                    <Icon className={`size-5 ${color}`} />
                    <span className={`capitalize font-bold ${color}`}>{method}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-900">PKR {amount.toLocaleString()}</div>
                    <div className="text-xs font-semibold text-gray-700">{count} transaction{count > 1 ? 's' : ''}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Collections History */}
      <Card className="shadow-lg border-2 border-gray-300 bg-white">
        <CardHeader className="pb-3 bg-gray-50">
          <CardTitle className="text-base font-bold text-gray-900">Collection History</CardTitle>
        </CardHeader>
        <CardContent className="pt-3">
          <ScrollArea className="h-[400px]">
            {collections.length === 0 ? (
              <div className="text-center py-12">
                <Wallet className="size-12 mx-auto mb-3 text-gray-500" />
                <p className="text-gray-600 font-semibold">No collections yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {collections.map((collection, index) => (
                  <motion.div
                    key={collection.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="bg-gray-100 border-2 border-gray-300">
                      <CardContent className="py-3">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h4 className="font-bold text-sm text-gray-900">{collection.shop}</h4>
                            <p className="text-xs font-semibold text-gray-700 flex items-center gap-1 mt-1">
                              <Clock className="size-3" />
                              {collection.time}
                            </p>
                          </div>
                          <Badge className={
                            collection.method === 'cash' ? 'bg-green-700 text-white border-0 font-bold' :
                            collection.method === 'card' ? 'bg-blue-700 text-white border-0 font-bold' :
                            'bg-purple-700 text-white border-0 font-bold'
                          }>
                            {collection.method.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-extrabold text-green-700">
                            PKR {collection.amount.toLocaleString()}
                          </span>
                          <Badge className="text-xs bg-gray-700 text-white font-semibold">
                            {collection.receiptNo}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );

  // Summary Tab Content
  const renderSummaryTab = () => (
    <div className="p-4 space-y-4">
      {/* Performance Card */}
      <Card className="shadow-lg border-2 border-purple-500 bg-white">
        <CardHeader className="bg-purple-50">
          <div className="flex items-center gap-2">
            <Award className="size-6 text-purple-700" />
            <CardTitle className="font-bold text-gray-900">End of Day Summary</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          {/* Main Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 bg-gray-100 rounded-lg border-2 border-gray-300">
              <p className="text-xs font-bold text-gray-700 mb-1">Total Assigned</p>
              <p className="text-3xl font-extrabold text-gray-900">{stats.total}</p>
              <p className="text-xs font-semibold text-gray-600 mt-1">deliveries</p>
            </div>
            <div className="p-4 bg-green-100 rounded-lg border-2 border-green-400">
              <p className="text-xs font-bold text-green-800 mb-1">Completion Rate</p>
              <p className="text-3xl font-extrabold text-green-700">{stats.completionRate}%</p>
              <div className="w-full bg-gray-300 rounded-full h-2 mt-2">
                <div className="bg-green-700 h-2 rounded-full shadow-sm" style={{ width: `${stats.completionRate}%` }}></div>
              </div>
            </div>
          </div>

          {/* Status Breakdown */}
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-3 bg-green-100 rounded-lg border-2 border-green-400">
              <CheckCircle className="size-6 mx-auto mb-1 text-green-700" />
              <p className="text-2xl font-extrabold text-green-800">{stats.delivered}</p>
              <p className="text-xs font-bold text-green-700">Delivered</p>
            </div>
            <div className="text-center p-3 bg-orange-100 rounded-lg border-2 border-orange-400">
              <Clock className="size-6 mx-auto mb-1 text-orange-700" />
              <p className="text-2xl font-extrabold text-orange-800">{stats.pending}</p>
              <p className="text-xs font-bold text-orange-700">Pending</p>
            </div>
            <div className="text-center p-3 bg-red-100 rounded-lg border-2 border-red-400">
              <XCircle className="size-6 mx-auto mb-1 text-red-700" />
              <p className="text-2xl font-extrabold text-red-800">{stats.returned}</p>
              <p className="text-xs font-bold text-red-700">Returned</p>
            </div>
          </div>

          <Separator />

          {/* Financial Summary */}
          <div className="space-y-2">
            <h4 className="font-bold text-sm mb-2 text-gray-900">Financial Summary</h4>
            <div className="flex justify-between text-sm p-3 bg-gray-100 rounded border-2 border-gray-300">
              <span className="font-bold text-gray-800">Total Delivery Value:</span>
              <span className="font-extrabold text-gray-900">PKR {stats.totalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm p-3 bg-green-100 rounded border-2 border-green-400">
              <span className="font-bold text-green-800">Cash Collected:</span>
              <span className="font-extrabold text-green-700">PKR {stats.collectedAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm p-3 bg-blue-100 rounded border-2 border-blue-300">
              <span className="font-bold text-blue-800">Transactions:</span>
              <span className="font-extrabold text-blue-700">{collections.length}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export Button */}
      <Button className={`w-full bg-gradient-to-r ${gradientColor} shadow-lg font-bold h-12`} size="lg">
        <Download className="size-5 mr-2" />
        Export Daily Report
      </Button>

      {/* Performance Insights */}
      <Card className="shadow-lg border-2 border-gray-300 bg-white">
        <CardHeader className="bg-gray-50">
          <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp className="size-5" />
            Performance Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-3">
          <div className="flex items-start gap-3 p-3 bg-green-100 rounded-lg border-2 border-green-400">
            <Star className="size-6 text-green-700 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-green-900">Great Job!</p>
              <p className="text-xs font-semibold text-green-800">You've completed {stats.completionRate}% of your deliveries today.</p>
            </div>
          </div>
          
          {stats.pending > 0 && (
            <div className="flex items-start gap-3 p-3 bg-orange-100 rounded-lg border-2 border-orange-400">
              <Info className="size-6 text-orange-700 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-orange-900">{stats.pending} Pending</p>
                <p className="text-xs font-semibold text-orange-800">Complete remaining deliveries to improve your rating.</p>
              </div>
            </div>
          )}

          {stats.returned > 0 && (
            <div className="flex items-start gap-3 p-3 bg-red-100 rounded-lg border-2 border-red-400">
              <AlertCircle className="size-6 text-red-700 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-red-900">{stats.returned} Returns</p>
                <p className="text-xs font-semibold text-red-800">Contact support if you need assistance with returns.</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  // Profile Tab Content
  const renderProfileTab = () => (
    <div className="p-4 space-y-4">
      {/* User Info */}
      <Card className="shadow-lg border-2 border-gray-300 bg-white">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="size-20 border-4 border-white shadow-lg">
              <AvatarFallback className={`${company === 'al_noor' ? 'bg-gradient-to-br from-blue-600 to-indigo-700' : 'bg-gradient-to-br from-green-600 to-emerald-700'} text-white text-2xl font-bold`}>
                {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <CardTitle className="text-xl font-bold text-gray-900">{user.name}</CardTitle>
              <Badge className={`${company === 'al_noor' ? 'bg-blue-700' : 'bg-green-700'} text-white border-0 mt-2 font-bold shadow-md`}>
                <Truck className="size-3 mr-1" />
                Delivery Personnel
              </Badge>
              <p className="text-xs font-semibold text-gray-700 mt-1">ID: {user.id}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 gap-3 p-3 bg-gray-100 rounded-lg border-2 border-gray-300">
            <div>
              <p className="text-xs font-bold text-gray-700">Company</p>
              <p className="font-bold text-gray-900">{company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-700">Route</p>
              <p className="font-bold text-gray-900">{user.routes?.[0] || 'RT-001'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Today's Performance */}
      <Card className="shadow-lg border-2 border-gray-300 bg-white">
        <CardHeader className="bg-gray-50">
          <CardTitle className="text-base font-bold text-gray-900">Today's Performance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-3">
          <div className="flex items-center justify-between p-3 bg-green-100 rounded-lg border-2 border-green-400">
            <div className="flex items-center gap-2">
              <CheckCircle className="size-6 text-green-700" />
              <span className="text-sm font-bold text-green-900">Deliveries Completed</span>
            </div>
            <span className="text-3xl font-extrabold text-green-700">{stats.delivered}</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-blue-100 rounded-lg border-2 border-blue-400">
            <div className="flex items-center gap-2">
              <Wallet className="size-6 text-blue-700" />
              <span className="text-sm font-bold text-blue-900">Cash Collected</span>
            </div>
            <span className="text-2xl font-extrabold text-blue-700">PKR {(stats.collectedAmount / 1000).toFixed(0)}K</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-purple-100 rounded-lg border-2 border-purple-400">
            <div className="flex items-center gap-2">
              <Target className="size-6 text-purple-700" />
              <span className="text-sm font-bold text-purple-900">Success Rate</span>
            </div>
            <span className="text-3xl font-extrabold text-purple-700">{stats.completionRate}%</span>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card className="shadow-lg border-2 border-gray-300 bg-white">
        <CardContent className="pt-6 space-y-2">
          <Button className="w-full justify-start h-12 font-bold border-2 bg-white text-gray-900 hover:bg-gray-100">
            <User className="size-4 mr-2" />
            Edit Profile
          </Button>
          <Button className="w-full justify-start h-12 font-bold border-2 bg-white text-gray-900 hover:bg-gray-100">
            <Bell className="size-4 mr-2" />
            Notification Settings
          </Button>
          <Button className="w-full justify-start h-12 font-bold border-2 bg-white text-gray-900 hover:bg-gray-100">
            <Settings className="size-4 mr-2" />
            App Settings
          </Button>
          <Separator className="my-2" />
          <Button 
            className="w-full justify-start h-12 font-bold border-2 bg-white text-red-700 hover:bg-red-50 border-red-300"
            onClick={onLogout}
          >
            <LogOut className="size-4 mr-2" />
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return renderHomeTab();
      case 'deliveries': return renderDeliveriesTab();
      case 'collections': return renderCollectionsTab();
      case 'summary': return renderSummaryTab();
      case 'profile': return renderProfileTab();
      default: return renderHomeTab();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Enhanced Top Bar */}
      <div className={`p-5 bg-gradient-to-r ${gradientColor} text-white shadow-xl`}>
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-xl font-extrabold">DMS - Delivery</h1>
            <p className="text-sm font-semibold opacity-95">
              {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}
            </p>
          </div>
          <Button 
            variant="secondary"
            size="sm"
            className="bg-white/30 hover:bg-white/40 text-white border-white/50 font-bold shadow-md"
            onClick={() => onCompanyChange(company === 'al_noor' ? 'falak' : 'al_noor')}
          >
            Switch
          </Button>
        </div>
        
        {/* Quick Stats Bar */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-2 text-center border border-white/30">
            <p className="text-2xl font-extrabold">{stats.pending}</p>
            <p className="text-xs font-bold opacity-90">Pending</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-2 text-center border border-white/30">
            <p className="text-2xl font-extrabold">{stats.delivered}</p>
            <p className="text-xs font-bold opacity-90">Delivered</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-2 text-center border border-white/30">
            <p className="text-2xl font-extrabold">{stats.completionRate}%</p>
            <p className="text-xs font-bold opacity-90">Complete</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Enhanced Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-300 shadow-2xl">
        <div className="grid grid-cols-5">
          {[
            { id: 'home', label: 'Home', icon: Home },
            { id: 'deliveries', label: 'Deliveries', icon: Truck, badge: stats.pending },
            { id: 'collections', label: 'Cash', icon: DollarSign, badge: collections.length },
            { id: 'summary', label: 'Summary', icon: BarChart3 },
            { id: 'profile', label: 'Profile', icon: User },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`relative flex flex-col items-center gap-1 py-3 transition-all ${
                activeTab === tab.id 
                  ? company === 'al_noor' 
                    ? 'text-indigo-700 bg-indigo-50' 
                    : 'text-emerald-700 bg-emerald-50'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <div className="relative">
                <tab.icon className="size-6" />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className={`absolute -top-2 -right-2 size-5 flex items-center justify-center text-xs font-extrabold text-white rounded-full shadow-md ${
                    company === 'al_noor' ? 'bg-indigo-700' : 'bg-emerald-700'
                  }`}>
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold">{tab.label}</span>
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeTab"
                  className={`absolute bottom-0 left-0 right-0 h-1 ${
                    company === 'al_noor' ? 'bg-indigo-700' : 'bg-emerald-700'
                  }`}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Delivery Confirmation Dialog */}
      <Dialog open={isDeliveryDialogOpen} onOpenChange={setIsDeliveryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-bold text-xl">Confirm Delivery</DialogTitle>
            <DialogDescription className="font-semibold">
              Mark this delivery as completed?
            </DialogDescription>
          </DialogHeader>
          {selectedDelivery && (
            <div className="space-y-3">
              <Card className="bg-gray-100 border-2 border-gray-300">
                <CardContent className="pt-4">
                  <h3 className="font-bold mb-2 text-gray-900">{selectedDelivery.shop}</h3>
                  <div className="space-y-1 text-sm font-semibold text-gray-800">
                    <p>Invoice: {selectedDelivery.invoiceNo}</p>
                    <p>Amount: PKR {selectedDelivery.amount.toLocaleString()}</p>
                    <p>Items: {selectedDelivery.items}</p>
                    <p>Payment: {selectedDelivery.paymentMethod?.toUpperCase()}</p>
                  </div>
                </CardContent>
              </Card>
              <p className="text-sm font-semibold text-gray-700">
                {selectedDelivery.paymentMethod === 'cash' 
                  ? "You'll be prompted to record cash collection after confirming."
                  : "This delivery will be marked as delivered."}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeliveryDialogOpen(false)} className="font-bold">
              Cancel
            </Button>
            <Button className={`bg-gradient-to-r ${gradientColor} font-bold shadow-md`} onClick={confirmDelivery}>
              <CheckCircle className="size-4 mr-2" />
              Confirm Delivery
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Collection Recording Dialog */}
      <Dialog open={isCollectionDialogOpen} onOpenChange={setIsCollectionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-bold text-xl">Record Collection</DialogTitle>
            <DialogDescription className="font-semibold">
              Record cash/payment collection from {selectedDelivery?.shop}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="font-bold">Collection Amount</Label>
              <Input
                type="number"
                placeholder="0.00"
                value={collectionAmount}
                onChange={(e) => setCollectionAmount(e.target.value)}
                className="text-lg font-semibold border-2"
              />
            </div>
            <div className="space-y-2">
              <Label className="font-bold">Payment Method</Label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'cash', label: 'Cash', icon: Banknote },
                  { id: 'card', label: 'Card', icon: CreditCard },
                  { id: 'easypaisa', label: 'Easypaisa', icon: Wallet },
                  { id: 'jazzcash', label: 'JazzCash', icon: Wallet },
                ].map(method => (
                  <Button
                    key={method.id}
                    variant={collectionMethod === method.id ? 'default' : 'outline'}
                    className={collectionMethod === method.id ? `bg-gradient-to-r ${gradientColor} font-bold` : 'font-semibold border-2'}
                    onClick={() => setCollectionMethod(method.id as any)}
                  >
                    <method.icon className="size-4 mr-2" />
                    {method.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCollectionDialogOpen(false)} className="font-bold">
              Skip
            </Button>
            <Button 
              className={`bg-gradient-to-r ${gradientColor} font-bold shadow-md`} 
              onClick={recordCollection}
              disabled={!collectionAmount || parseFloat(collectionAmount) <= 0}
            >
              <CheckCircle className="size-4 mr-2" />
              Record Collection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return Reason Dialog */}
      <Dialog open={isReturnDialogOpen} onOpenChange={setIsReturnDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-bold text-xl">Return Delivery</DialogTitle>
            <DialogDescription className="font-semibold">
              Please provide a reason for returning this delivery
            </DialogDescription>
          </DialogHeader>
          {selectedDelivery && (
            <div className="space-y-4">
              <Card className="bg-red-100 border-2 border-red-400">
                <CardContent className="pt-4">
                  <h3 className="font-bold mb-1 text-gray-900">{selectedDelivery.shop}</h3>
                  <p className="text-sm font-semibold text-gray-800">PKR {selectedDelivery.amount.toLocaleString()}</p>
                </CardContent>
              </Card>
              <div className="space-y-2">
                <Label className="font-bold">Return Reason</Label>
                <Textarea
                  placeholder="E.g., Customer refused, Shop closed, Wrong address, etc."
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  rows={4}
                  className="font-medium border-2"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReturnDialogOpen(false)} className="font-bold">
              Cancel
            </Button>
            <Button 
              className="bg-red-700 hover:bg-red-800 font-bold shadow-md"
              onClick={confirmReturn}
              disabled={!returnReason.trim()}
            >
              <XCircle className="size-4 mr-2" />
              Confirm Return
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
