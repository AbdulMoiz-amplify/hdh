import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { 
  MessageSquare, Mail, Smartphone, Bell,
  Search, Filter, CheckCircle, XCircle, Clock,
  Eye, RefreshCw
} from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import { Notification, NotificationChannel } from '../../lib/notification-engine';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface NotificationHistoryProps {
  company: 'al_noor' | 'falak';
}

export function NotificationHistory({ company }: NotificationHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterChannel, setFilterChannel] = useState<NotificationChannel | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'sent' | 'failed'>('all');

  // Mock notification history
  const mockNotifications: Notification[] = [
    {
      id: 'NOT-1',
      type: 'order_confirmation',
      channel: 'whatsapp',
      recipient: {
        id: 'CUST-001',
        name: 'Ahmed Traders',
        phone: '0300-1234567',
        whatsapp: '0300-1234567'
      },
      subject: 'Order Confirmed',
      message: '✅ *Order Confirmed!*\n\nDear Ahmed Traders,\n\nYour order ORD-12345 has been confirmed...',
      data: { orderNo: 'ORD-12345', amount: '50000' },
      status: 'delivered',
      sentAt: '20/11/2024 10:30 AM',
      deliveredAt: '20/11/2024 10:30 AM',
      company: 'al_noor',
      sentBy: 'Admin',
      priority: 'normal',
      whatsappId: 'WA123456',
      whatsappStatus: 'delivered'
    },
    {
      id: 'NOT-2',
      type: 'payment_received',
      channel: 'sms',
      recipient: {
        id: 'CUST-002',
        name: 'Karachi Store',
        phone: '0301-2345678'
      },
      message: 'Payment received! Amount: PKR 75,000. Payment No: PAY-12345. Thank you! - Al Noor Traders',
      data: { paymentNo: 'PAY-12345', amount: '75000' },
      status: 'sent',
      sentAt: '20/11/2024 02:15 PM',
      company: 'al_noor',
      sentBy: 'Finance Manager',
      priority: 'normal',
      smsProvider: 'jazz',
      smsId: 'SMS789012'
    },
    {
      id: 'NOT-3',
      type: 'invoice_generated',
      channel: 'email',
      recipient: {
        id: 'CUST-003',
        name: 'Lahore Wholesale',
        email: 'contact@lahorewholesale.pk'
      },
      subject: 'Invoice - INV-12345',
      message: 'Dear Lahore Wholesale,\n\nPlease find your invoice attached...',
      data: { invoiceNo: 'INV-12345', amount: '30000' },
      status: 'delivered',
      sentAt: '20/11/2024 04:45 PM',
      deliveredAt: '20/11/2024 04:46 PM',
      company: 'al_noor',
      sentBy: 'Admin',
      priority: 'normal',
      emailId: 'EMAIL345678',
      hasAttachment: true
    },
    {
      id: 'NOT-4',
      type: 'payment_reminder',
      channel: 'whatsapp',
      recipient: {
        id: 'CUST-004',
        name: 'Peshawar Mart',
        phone: '0345-6789012',
        whatsapp: '0345-6789012'
      },
      message: '⏰ *Payment Reminder*\n\nDear Peshawar Mart,\n\nThis is a friendly reminder...',
      data: { invoiceNo: 'INV-11111', amount: '25000', daysOverdue: '5' },
      status: 'sent',
      sentAt: '20/11/2024 09:00 AM',
      company: 'al_noor',
      sentBy: 'Finance Manager',
      priority: 'high',
      whatsappId: 'WA234567',
      whatsappStatus: 'sent'
    },
    {
      id: 'NOT-5',
      type: 'delivery_scheduled',
      channel: 'sms',
      recipient: {
        id: 'CUST-005',
        name: 'Multan Traders',
        phone: '0321-9876543'
      },
      message: 'Delivery scheduled for 21/11/2024. Order: ORD-54321. Driver: Ahmed Ali. - Al Noor Traders',
      data: { orderNo: 'ORD-54321', deliveryDate: '21/11/2024' },
      status: 'failed',
      sentAt: '20/11/2024 11:20 AM',
      company: 'al_noor',
      sentBy: 'Delivery Manager',
      priority: 'normal',
      smsProvider: 'telenor',
      error: 'Invalid phone number'
    },
    {
      id: 'NOT-6',
      type: 'credit_limit_warning',
      channel: 'whatsapp',
      recipient: {
        id: 'CUST-006',
        name: 'Faisalabad Store',
        phone: '0300-5555555',
        whatsapp: '0300-5555555'
      },
      message: '⚠️ *Credit Limit Warning*\n\nDear Faisalabad Store,\n\nYour credit limit is nearing...',
      data: { creditLimit: '500000', currentBalance: '450000', utilization: '90' },
      status: 'delivered',
      sentAt: '19/11/2024 05:30 PM',
      deliveredAt: '19/11/2024 05:31 PM',
      readAt: '19/11/2024 05:45 PM',
      company: 'al_noor',
      sentBy: 'System',
      priority: 'urgent',
      whatsappId: 'WA345678',
      whatsappStatus: 'read'
    }
  ];

  const filteredNotifications = mockNotifications.filter(notif => {
    const matchesSearch = 
      notif.recipient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notif.type.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesChannel = filterChannel === 'all' || notif.channel === filterChannel;
    const matchesStatus = filterStatus === 'all' || notif.status === filterStatus;

    return matchesSearch && matchesChannel && matchesStatus;
  });

  const getChannelIcon = (channel: NotificationChannel) => {
    switch (channel) {
      case 'whatsapp': return MessageSquare;
      case 'sms': return Smartphone;
      case 'email': return Mail;
      case 'system': return Bell;
    }
  };

  const getChannelColor = (channel: NotificationChannel) => {
    switch (channel) {
      case 'whatsapp': return 'green';
      case 'sms': return 'blue';
      case 'email': return 'purple';
      case 'system': return 'slate';
    }
  };

  const getStatusBadge = (status: Notification['status']) => {
    switch (status) {
      case 'sent':
      case 'delivered':
        return <Badge className="bg-emerald-100 text-emerald-700"><CheckCircle className="size-3 mr-1" />{status}</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-700"><XCircle className="size-3 mr-1" />Failed</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-700"><Clock className="size-3 mr-1" />Pending</Badge>;
      case 'read':
        return <Badge className="bg-blue-100 text-blue-700"><Eye className="size-3 mr-1" />Read</Badge>;
    }
  };

  const getPriorityColor = (priority: Notification['priority']) => {
    switch (priority) {
      case 'urgent': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'normal': return 'text-slate-600';
      case 'low': return 'text-slate-400';
    }
  };

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <div className="space-y-6">
      <Card className="border-t-4 border-t-blue-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Notification History</CardTitle>
              <CardDescription>
                View all sent notifications and their delivery status
              </CardDescription>
            </div>
            <Badge variant="outline" className={`bg-gradient-to-r ${gradientColor} text-white border-0`}>
              Phase 7
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search by customer or type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Channel filter */}
            <Select value={filterChannel} onValueChange={(v: any) => setFilterChannel(v)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Channels</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="sms">SMS</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>

            {/* Status filter */}
            <Select value={filterStatus} onValueChange={(v: any) => setFilterStatus(v)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>

            {/* Refresh */}
            <Button variant="outline" size="icon">
              <RefreshCw className="size-4" />
            </Button>
          </div>

          <div className="space-y-3">
            {filteredNotifications.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Bell className="size-12 mx-auto mb-4 opacity-20" />
                <p>No notifications found</p>
              </div>
            ) : (
              filteredNotifications.map((notif, index) => {
                const Icon = getChannelIcon(notif.channel);
                const channelColor = getChannelColor(notif.channel);

                return (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          {/* Channel Icon */}
                          <div className={`p-3 rounded-lg bg-${channelColor}-100`}>
                            <Icon className={`size-6 text-${channelColor}-600`} />
                          </div>

                          {/* Content */}
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-medium">{notif.recipient.name}</h4>
                                  {getStatusBadge(notif.status)}
                                  <Badge variant="outline" className={`capitalize ${getPriorityColor(notif.priority)}`}>
                                    {notif.priority}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {notif.type.replace(/_/g, ' ')} • {notif.sentAt} • by {notif.sentBy}
                                </p>
                              </div>
                              <Button variant="ghost" size="sm">
                                <Eye className="size-4 mr-2" />
                                View
                              </Button>
                            </div>

                            {/* Message Preview */}
                            <div className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg mb-2">
                              {notif.subject && (
                                <div className="font-medium mb-1">{notif.subject}</div>
                              )}
                              <div className="line-clamp-2">{notif.message}</div>
                            </div>

                            {/* Details */}
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              {notif.channel === 'whatsapp' && notif.recipient.whatsapp && (
                                <span>📱 {notif.recipient.whatsapp}</span>
                              )}
                              {notif.channel === 'sms' && notif.recipient.phone && (
                                <span>📱 {notif.recipient.phone}</span>
                              )}
                              {notif.channel === 'email' && notif.recipient.email && (
                                <span>📧 {notif.recipient.email}</span>
                              )}
                              
                              {notif.deliveredAt && (
                                <span>✓ Delivered: {notif.deliveredAt}</span>
                              )}
                              {notif.readAt && (
                                <span>✓✓ Read: {notif.readAt}</span>
                              )}
                              {notif.error && (
                                <span className="text-red-600">⚠️ {notif.error}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
