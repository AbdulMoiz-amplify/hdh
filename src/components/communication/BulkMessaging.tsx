import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { Progress } from '../ui/progress';
import { 
  Users, Send, Loader2, CheckCircle, AlertCircle, MessageSquare
} from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import {
  NotificationChannel,
  NotificationType,
  NOTIFICATION_TEMPLATES,
  useNotifications
} from '../../lib/notification-engine';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner@2.0.3';

interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  whatsapp?: string;
  balance: number;
  creditLimit: number;
}

interface BulkMessagingProps {
  company: 'al_noor' | 'falak';
  customers: Customer[];
}

export function BulkMessaging({ company, customers }: BulkMessagingProps) {
  const [channel, setChannel] = useState<NotificationChannel>('whatsapp');
  const [type, setType] = useState<NotificationType>('payment_reminder');
  const [message, setMessage] = useState(NOTIFICATION_TEMPLATES.payment_reminder.whatsappTemplate);
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'overdue' | 'highBalance'>('overdue');
  const [progress, setProgress] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [results, setResults] = useState<{ sent: number; failed: number } | null>(null);

  const { sendBulk } = useNotifications();

  // Mock settings
  const mockSettings = {
    whatsappEnabled: true,
    smsEnabled: true,
    smsProvider: 'jazz' as const,
    emailEnabled: true,
    emailProvider: 'smtp' as const,
    emailFrom: 'noreply@dms.pk',
    autoSendOrderConfirmation: true,
    autoSendInvoice: true,
    autoSendPaymentReceipt: true,
    autoSendDeliveryUpdates: true,
    autoSendPaymentReminders: true,
    paymentReminderDays: 7
  };

  // Filter customers
  const filteredCustomers = customers.filter(customer => {
    switch (filterType) {
      case 'overdue':
        return customer.balance > 0;
      case 'highBalance':
        return customer.balance > customer.creditLimit * 0.8;
      default:
        return true;
    }
  });

  const handleSelectAll = () => {
    if (selectedCustomers.length === filteredCustomers.length) {
      setSelectedCustomers([]);
    } else {
      setSelectedCustomers(filteredCustomers.map(c => c.id));
    }
  };

  const handleToggleCustomer = (customerId: string) => {
    if (selectedCustomers.includes(customerId)) {
      setSelectedCustomers(selectedCustomers.filter(id => id !== customerId));
    } else {
      setSelectedCustomers([...selectedCustomers, customerId]);
    }
  };

  const handleSendBulk = async () => {
    if (selectedCustomers.length === 0) {
      toast.error('Please select at least one customer');
      return;
    }

    if (!message) {
      toast.error('Please enter a message');
      return;
    }

    setIsSending(true);
    setProgress(0);
    setResults(null);

    const notifications = selectedCustomers.map(customerId => {
      const customer = customers.find(c => c.id === customerId)!;
      
      return {
        type,
        channel,
        recipient: {
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
          email: customer.email,
          whatsapp: customer.whatsapp || customer.phone
        },
        message,
        data: {
          customerName: customer.name,
          amount: customer.balance.toLocaleString(),
          creditLimit: customer.creditLimit.toLocaleString(),
          companyName: company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders',
          date: new Date().toLocaleDateString('en-GB')
        },
        company,
        sentBy: 'Admin',
        priority: 'normal' as const
      };
    });

    const sentNotifications = await sendBulk(
      notifications,
      mockSettings,
      (sent, total) => {
        setProgress((sent / total) * 100);
      }
    );

    const successCount = sentNotifications.filter(n => n.status === 'sent').length;
    const failedCount = sentNotifications.filter(n => n.status === 'failed').length;

    setResults({ sent: successCount, failed: failedCount });
    setIsSending(false);

    if (successCount > 0) {
      toast.success(`Successfully sent ${successCount} notifications!`);
    }
    if (failedCount > 0) {
      toast.error(`Failed to send ${failedCount} notifications`);
    }
  };

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Composer */}
      <Card className="border-t-4 border-t-purple-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Bulk Messaging</CardTitle>
              <CardDescription>
                Send messages to multiple customers at once
              </CardDescription>
            </div>
            <Badge variant="outline" className={`bg-gradient-to-r ${gradientColor} text-white border-0`}>
              Phase 7
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Channel & Template */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="channel">Channel</Label>
              <Select value={channel} onValueChange={(v: any) => setChannel(v)}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="whatsapp">📱 WhatsApp</SelectItem>
                  <SelectItem value="sms">📱 SMS</SelectItem>
                  <SelectItem value="email">📧 Email</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="type">Template</Label>
              <Select value={type} onValueChange={(v: any) => setType(v)}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(NOTIFICATION_TEMPLATES).map(([key, template]) => (
                    <SelectItem key={key} value={key}>
                      {template.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Message */}
          <div>
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              rows={10}
              className="mt-2 font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Use {`{{variableName}}`} for personalization
            </p>
          </div>

          {/* Progress */}
          {isSending && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Sending...</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {/* Results */}
          {results && (
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-emerald-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="size-5 text-emerald-600" />
                    <div>
                      <div className="text-sm text-muted-foreground">Sent</div>
                      <div className="text-2xl font-bold text-emerald-600">{results.sent}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-red-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="size-5 text-red-600" />
                    <div>
                      <div className="text-sm text-muted-foreground">Failed</div>
                      <div className="text-2xl font-bold text-red-600">{results.failed}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Send Button */}
          <Button
            onClick={handleSendBulk}
            disabled={isSending || selectedCustomers.length === 0}
            className="w-full h-12"
          >
            {isSending ? (
              <>
                <Loader2 className="size-5 mr-2 animate-spin" />
                Sending {Math.round(progress)}%
              </>
            ) : (
              <>
                <Send className="size-5 mr-2" />
                Send to {selectedCustomers.length} Customer{selectedCustomers.length !== 1 ? 's' : ''}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Customer Selection */}
      <Card className="border-t-4 border-t-blue-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Select Recipients</CardTitle>
              <CardDescription>
                {selectedCustomers.length} of {filteredCustomers.length} selected
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filter */}
          <div>
            <Label htmlFor="filter">Filter Customers</Label>
            <Select value={filterType} onValueChange={(v: any) => setFilterType(v)}>
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Customers</SelectItem>
                <SelectItem value="overdue">Overdue Payments</SelectItem>
                <SelectItem value="highBalance">High Balance (&gt;80%)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Select All */}
          <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
            <Checkbox
              checked={selectedCustomers.length === filteredCustomers.length}
              onCheckedChange={handleSelectAll}
            />
            <Label className="cursor-pointer">
              Select All ({filteredCustomers.length})
            </Label>
          </div>

          {/* Customer List */}
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {filteredCustomers.map((customer) => (
              <motion.div
                key={customer.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedCustomers.includes(customer.id)
                    ? 'border-purple-600 bg-purple-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
                onClick={() => handleToggleCustomer(customer.id)}
              >
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={selectedCustomers.includes(customer.id)}
                    onCheckedChange={() => handleToggleCustomer(customer.id)}
                  />
                  <div className="flex-1">
                    <div className="font-medium">{customer.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {customer.phone && `📱 ${customer.phone}`}
                      {customer.email && ` • 📧 ${customer.email}`}
                    </div>
                    {customer.balance > 0 && (
                      <div className="text-sm mt-1">
                        <Badge variant="outline" className="bg-red-50 text-red-700">
                          Outstanding: PKR {customer.balance.toLocaleString()}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}