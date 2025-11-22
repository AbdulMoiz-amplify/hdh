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
import { Textarea } from '../ui/textarea';
import {
  MessageSquare,
  Send,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  Search,
  Download,
  Eye,
  Bell,
  Users,
  FileText,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
}

interface NotificationsProps {
  user: User;
  company: Company;
}

interface Notification {
  id: string;
  date: string;
  type: 'order_confirmation' | 'invoice' | 'payment_reminder' | 'delivery_update' | 'promotional';
  recipient: string;
  phone: string;
  message: string;
  status: 'sent' | 'pending' | 'failed' | 'delivered';
  reference?: string;
}

interface Template {
  id: string;
  name: string;
  type: string;
  message: string;
  variables: string[];
  active: boolean;
}

const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: 'WA-001', date: '17/11/2024 10:30', type: 'order_confirmation', recipient: 'Zahid Traders', phone: '0300-1234567', message: 'Your order SO-2547 has been confirmed...', status: 'delivered', reference: 'SO-2547' },
  { id: 'WA-002', date: '17/11/2024 10:15', type: 'invoice', recipient: 'Ahmed Store', phone: '0321-9876543', message: 'Invoice INV-8932 for PKR 47,491...', status: 'delivered', reference: 'INV-8932' },
  { id: 'WA-003', date: '17/11/2024 09:45', type: 'delivery_update', recipient: 'Bilal Mart', phone: '0333-5556677', message: 'Your order is out for delivery...', status: 'sent', reference: 'SO-2545' },
  { id: 'WA-004', date: '16/11/2024 16:30', type: 'payment_reminder', recipient: 'City Store', phone: '0322-4445566', message: 'Payment reminder for Invoice INV-8928...', status: 'delivered', reference: 'INV-8928' },
  { id: 'WA-005', date: '16/11/2024 14:20', type: 'promotional', recipient: 'All Customers', phone: 'Broadcast', message: 'Special Ramadan offer on selected products...', status: 'sent' },
];

const TEMPLATES: Template[] = [
  { 
    id: 'T-001', 
    name: 'Order Confirmation', 
    type: 'order_confirmation', 
    message: 'Dear {customer_name}, Your order {order_id} has been confirmed. Total amount: PKR {amount}. Thank you!',
    variables: ['customer_name', 'order_id', 'amount'],
    active: true
  },
  { 
    id: 'T-002', 
    name: 'Invoice Notification', 
    type: 'invoice', 
    message: 'Invoice {invoice_id} generated for PKR {amount}. Due date: {due_date}. Please arrange payment.',
    variables: ['invoice_id', 'amount', 'due_date'],
    active: true
  },
  { 
    id: 'T-003', 
    name: 'Payment Reminder', 
    type: 'payment_reminder', 
    message: 'Dear {customer_name}, Payment reminder for Invoice {invoice_id} - PKR {amount}. Due: {due_date}.',
    variables: ['customer_name', 'invoice_id', 'amount', 'due_date'],
    active: true
  },
  { 
    id: 'T-004', 
    name: 'Delivery Update', 
    type: 'delivery_update', 
    message: 'Your order {order_id} is out for delivery. Expected arrival: {time}.',
    variables: ['order_id', 'time'],
    active: true
  },
];

const STATUS_CONFIG = {
  sent: { label: 'Sent', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Send },
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: Clock },
  failed: { label: 'Failed', color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle },
  delivered: { label: 'Delivered', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: CheckCircle },
};

export function Notifications({ user, company }: NotificationsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [templates, setTemplates] = useState<Template[]>(TEMPLATES);
  const [isSendDialogOpen, setIsSendDialogOpen] = useState(false);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [isBroadcastDialogOpen, setIsBroadcastDialogOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  const filteredNotifications = notifications.filter(notif =>
    notif.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
    notif.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
    notif.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: notifications.length,
    sent: notifications.filter(n => n.status === 'sent' || n.status === 'delivered').length,
    delivered: notifications.filter(n => n.status === 'delivered').length,
    failed: notifications.filter(n => n.status === 'failed').length,
    deliveryRate: ((notifications.filter(n => n.status === 'delivered').length / notifications.length) * 100).toFixed(1),
  };

  const handleSendNotification = () => {
    setIsSendDialogOpen(true);
  };

  const handleBroadcast = () => {
    setIsBroadcastDialogOpen(true);
  };

  const handleCreateTemplate = () => {
    setSelectedTemplate(null);
    setIsTemplateDialogOpen(true);
  };

  const handleEditTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setIsTemplateDialogOpen(true);
  };

  const confirmSend = () => {
    toast.success('WhatsApp message sent successfully!');
    setIsSendDialogOpen(false);
  };

  const confirmBroadcast = () => {
    toast.success('Broadcast message sent to all customers!');
    setIsBroadcastDialogOpen(false);
  };

  const confirmTemplate = () => {
    if (selectedTemplate) {
      toast.success('Template updated successfully!');
    } else {
      toast.success('Template created successfully!');
    }
    setIsTemplateDialogOpen(false);
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl tracking-tight">WhatsApp Notifications</h1>
          <p className="text-muted-foreground mt-2">Manage customer communications via WhatsApp Business</p>
        </motion.div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11" onClick={() => toast.success('Exporting notification data...')}>
            <Download className="size-4 mr-2" />
            Export
          </Button>
          <Button 
            variant="outline"
            className="h-11"
            onClick={handleBroadcast}
          >
            <Users className="size-4 mr-2" />
            Broadcast
          </Button>
          <Button 
            className="h-11 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 shadow-lg shadow-emerald-500/30"
            onClick={handleSendNotification}
          >
            <Send className="size-4 mr-2" />
            Send Message
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="size-5" />
              <span className="text-sm opacity-90">Total Sent</span>
            </div>
            <div className="text-3xl">{stats.total}</div>
            <div className="text-xs opacity-75 mt-1">All time</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <CheckCircle className="size-4" />
              <span className="text-xs font-medium">Delivered</span>
            </div>
            <div className="text-3xl">{stats.delivered}</div>
            <div className="text-xs text-muted-foreground mt-1">{stats.deliveryRate}% rate</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Send className="size-4" />
              <span className="text-xs font-medium">Sent</span>
            </div>
            <div className="text-3xl">{stats.sent}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <XCircle className="size-4" />
              <span className="text-xs font-medium">Failed</span>
            </div>
            <div className="text-3xl text-red-600">{stats.failed}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <FileText className="size-4" />
              <span className="text-xs font-medium">Templates</span>
            </div>
            <div className="text-3xl">{templates.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="history" className="space-y-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="history">Message History</TabsTrigger>
          <TabsTrigger value="templates">Message Templates</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled Messages</TabsTrigger>
        </TabsList>

        {/* History Tab */}
        <TabsContent value="history">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Message History</CardTitle>
                  <CardDescription>All sent WhatsApp messages</CardDescription>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search messages..." 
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
                      <TableHead>ID</TableHead>
                      <TableHead>Date/Time</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Recipient</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Message</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredNotifications.map((notif, index) => (
                      <motion.tr
                        key={notif.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-secondary/50 transition-colors"
                      >
                        <TableCell>
                          <Badge variant="outline" className="font-mono">{notif.id}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">{notif.date}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 capitalize">
                            {notif.type.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">{notif.recipient}</TableCell>
                        <TableCell className="font-mono text-sm">{notif.phone}</TableCell>
                        <TableCell className="max-w-xs truncate text-sm">{notif.message}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={STATUS_CONFIG[notif.status].color}>
                            {STATUS_CONFIG[notif.status].label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => setSelectedNotification(notif)}>
                            <Eye className="size-3 mr-1" />
                            View
                          </Button>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Message Templates</CardTitle>
                  <CardDescription>Pre-configured message templates</CardDescription>
                </div>
                <Button 
                  className="bg-gradient-to-r from-indigo-600 to-purple-600"
                  onClick={handleCreateTemplate}
                >
                  <Plus className="size-4 mr-2" />
                  New Template
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {templates.map((template, index) => (
                  <motion.div
                    key={template.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="border-border/50 hover:shadow-md transition-shadow">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-start gap-3">
                            <div className="size-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                              <FileText className="size-5 text-emerald-600" />
                            </div>
                            <div>
                              <h3 className="font-medium mb-1">{template.name}</h3>
                              <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200 capitalize text-xs">
                                {template.type.replace('_', ' ')}
                              </Badge>
                            </div>
                          </div>
                          <Badge variant="outline" className={template.active ? 
                            'bg-emerald-100 text-emerald-800 border-emerald-200' : 
                            'bg-gray-100 text-gray-800 border-gray-200'
                          }>
                            {template.active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <div className="mb-3 p-3 bg-secondary rounded text-sm">
                          {template.message}
                        </div>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {template.variables.map(variable => (
                            <Badge key={variable} variant="outline" className="text-xs">
                              {`{${variable}}`}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            onClick={() => handleEditTemplate(template)}
                          >
                            Edit
                          </Button>
                          <Button variant="outline" size="sm" className="flex-1">
                            Use Template
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scheduled Tab */}
        <TabsContent value="scheduled">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <CardTitle>Scheduled Messages</CardTitle>
              <CardDescription>Automated and scheduled notifications</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Bell className="size-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground mb-4">No scheduled messages</p>
                <Button variant="outline">Schedule Message</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Send Message Dialog */}
      <Dialog open={isSendDialogOpen} onOpenChange={setIsSendDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Send WhatsApp Message</DialogTitle>
            <DialogDescription>Send a message to customer via WhatsApp Business</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Customer</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="zahid">Zahid Traders - 0300-1234567</SelectItem>
                    <SelectItem value="ahmed">Ahmed Store - 0321-9876543</SelectItem>
                    <SelectItem value="bilal">Bilal Mart - 0333-5556677</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Template (Optional)</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select template" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.filter(t => t.active).map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea 
                placeholder="Type your message here..."
                rows={6}
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setIsSendDialogOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700" onClick={confirmSend}>
                <Send className="size-4 mr-2" />
                Send Message
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Broadcast Dialog */}
      <Dialog open={isBroadcastDialogOpen} onOpenChange={setIsBroadcastDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Broadcast Message</DialogTitle>
            <DialogDescription>Send message to multiple customers</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="size-5 text-amber-600 mt-0.5" />
              <div className="text-sm text-amber-800">
                <p className="font-medium mb-1">Use broadcast messages carefully</p>
                <p>Ensure compliance with WhatsApp Business policies and obtain customer consent.</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Recipients</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select recipients" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Customers</SelectItem>
                  <SelectItem value="route">By Route</SelectItem>
                  <SelectItem value="active">Active Customers Only</SelectItem>
                  <SelectItem value="overdue">Customers with Overdue Payments</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea 
                placeholder="Type broadcast message..."
                rows={6}
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setIsBroadcastDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700"
                onClick={confirmBroadcast}
              >
                <Users className="size-4 mr-2" />
                Send Broadcast
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Template Dialog */}
      <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedTemplate ? 'Edit Template' : 'Create Template'}</DialogTitle>
            <DialogDescription>Configure message template</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Template Name</Label>
                <Input placeholder="e.g., Order Confirmation" defaultValue={selectedTemplate?.name} />
              </div>
              <div className="space-y-2">
                <Label>Template Type</Label>
                <Select defaultValue={selectedTemplate?.type}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="order_confirmation">Order Confirmation</SelectItem>
                    <SelectItem value="invoice">Invoice</SelectItem>
                    <SelectItem value="payment_reminder">Payment Reminder</SelectItem>
                    <SelectItem value="delivery_update">Delivery Update</SelectItem>
                    <SelectItem value="promotional">Promotional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Message Template</Label>
              <Textarea 
                placeholder="Use {variable_name} for dynamic values"
                rows={6}
                defaultValue={selectedTemplate?.message}
              />
              <p className="text-xs text-muted-foreground">
                Use curly braces for variables, e.g., {`{customer_name}, {order_id}, {amount}`}
              </p>
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setIsTemplateDialogOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600" onClick={confirmTemplate}>
                {selectedTemplate ? 'Update' : 'Create'} Template
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
