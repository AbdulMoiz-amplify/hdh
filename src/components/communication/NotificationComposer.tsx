import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { 
  MessageSquare, Mail, Smartphone, Bell,
  Send, Loader2, CheckCircle, X, Users
} from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import {
  NotificationChannel,
  NotificationType,
  NOTIFICATION_TEMPLATES,
  replaceTemplateVars,
  useNotifications
} from '../../lib/notification-engine';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner@2.0.3';

interface NotificationComposerProps {
  company: 'al_noor' | 'falak';
  onSuccess?: () => void;
}

export function NotificationComposer({ company, onSuccess }: NotificationComposerProps) {
  const [channel, setChannel] = useState<NotificationChannel>('whatsapp');
  const [type, setType] = useState<NotificationType>('order_confirmation');
  const [recipient, setRecipient] = useState({
    name: '',
    phone: '',
    email: '',
    whatsapp: ''
  });
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<'low' | 'normal' | 'high' | 'urgent'>('normal');
  
  const { send, isSending, error } = useNotifications();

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

  const handleTemplateChange = (newType: NotificationType) => {
    setType(newType);
    
    const template = NOTIFICATION_TEMPLATES[newType];
    if (!template) return;

    // Set message based on channel
    switch (channel) {
      case 'whatsapp':
        setMessage(template.whatsappTemplate);
        break;
      case 'sms':
        setMessage(template.smsTemplate);
        break;
      case 'email':
        setSubject(template.emailTemplate.subject);
        setMessage(template.emailTemplate.body);
        break;
    }
  };

  const handleChannelChange = (newChannel: NotificationChannel) => {
    setChannel(newChannel);
    
    const template = NOTIFICATION_TEMPLATES[type];
    if (!template) return;

    // Update message for new channel
    switch (newChannel) {
      case 'whatsapp':
        setMessage(template.whatsappTemplate);
        break;
      case 'sms':
        setMessage(template.smsTemplate);
        break;
      case 'email':
        setSubject(template.emailTemplate.subject);
        setMessage(template.emailTemplate.body);
        break;
    }
  };

  const handleSend = async () => {
    // Validate recipient
    if (!recipient.name) {
      toast.error('Please enter recipient name');
      return;
    }

    if (channel === 'whatsapp' && !recipient.whatsapp && !recipient.phone) {
      toast.error('Please enter WhatsApp number');
      return;
    }

    if (channel === 'sms' && !recipient.phone) {
      toast.error('Please enter phone number');
      return;
    }

    if (channel === 'email' && !recipient.email) {
      toast.error('Please enter email address');
      return;
    }

    if (!message) {
      toast.error('Please enter message');
      return;
    }

    // Sample data for template
    const sampleData = {
      customerName: recipient.name,
      orderNo: 'ORD-12345',
      invoiceNo: 'INV-12345',
      paymentNo: 'PAY-12345',
      amount: '50,000',
      date: new Date().toLocaleDateString('en-GB'),
      itemCount: '5',
      companyName: company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders',
      method: 'JazzCash',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB'),
      deliveryDate: new Date().toLocaleDateString('en-GB'),
      timeSlot: '10:00 AM - 12:00 PM',
      driverName: 'Ahmed Ali',
      driverPhone: '0300-1234567',
      deliveryTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };

    const processedMessage = replaceTemplateVars(message, sampleData);
    const processedSubject = subject ? replaceTemplateVars(subject, sampleData) : undefined;

    const result = await send({
      type,
      channel,
      recipient: {
        id: 'CUST-001',
        name: recipient.name,
        phone: recipient.phone || undefined,
        email: recipient.email || undefined,
        whatsapp: recipient.whatsapp || recipient.phone || undefined
      },
      subject: processedSubject,
      message: processedMessage,
      data: sampleData,
      company,
      sentBy: 'Current User',
      priority
    }, mockSettings);

    if (result && result.status === 'sent') {
      toast.success(`${channel.toUpperCase()} notification sent successfully!`);
      onSuccess?.();
    } else if (error) {
      toast.error(error);
    }
  };

  const getChannelIcon = (ch: NotificationChannel) => {
    switch (ch) {
      case 'whatsapp': return MessageSquare;
      case 'sms': return Smartphone;
      case 'email': return Mail;
      case 'system': return Bell;
    }
  };

  const channels: { id: NotificationChannel; label: string; color: string }[] = [
    { id: 'whatsapp', label: 'WhatsApp', color: 'green' },
    { id: 'sms', label: 'SMS', color: 'blue' },
    { id: 'email', label: 'Email', color: 'purple' },
    { id: 'system', label: 'System', color: 'slate' }
  ];

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <Card className="border-t-4 border-t-green-600">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Send Notification</CardTitle>
            <CardDescription>
              Compose and send WhatsApp, SMS, or Email notifications
            </CardDescription>
          </div>
          <Badge variant="outline" className={`bg-gradient-to-r ${gradientColor} text-white border-0`}>
            Phase 7
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Channel Selection */}
        <div>
          <Label className="mb-3 block">Channel *</Label>
          <RadioGroup value={channel} onValueChange={(v) => handleChannelChange(v as NotificationChannel)}>
            <div className="grid grid-cols-4 gap-3">
              {channels.map((ch) => {
                const Icon = getChannelIcon(ch.id);
                
                return (
                  <motion.div
                    key={ch.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <label
                      className={`flex flex-col items-center gap-2 p-4 border rounded-lg cursor-pointer transition-all ${
                        channel === ch.id
                          ? `border-${ch.color}-600 bg-${ch.color}-50 shadow-sm`
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <RadioGroupItem value={ch.id} className="sr-only" />
                      <Icon className={`size-6 text-${ch.color}-600`} />
                      <span className="text-sm font-medium">{ch.label}</span>
                    </label>
                  </motion.div>
                );
              })}
            </div>
          </RadioGroup>
        </div>

        {/* Template Selection */}
        <div>
          <Label htmlFor="template">Message Template</Label>
          <Select value={type} onValueChange={(v) => handleTemplateChange(v as NotificationType)}>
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
          <p className="text-sm text-muted-foreground mt-1">
            {NOTIFICATION_TEMPLATES[type]?.description}
          </p>
        </div>

        {/* Recipient Details */}
        <div className="space-y-4 p-4 bg-slate-50 rounded-lg">
          <h4 className="font-medium flex items-center gap-2">
            <Users className="size-4" />
            Recipient Details
          </h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={recipient.name}
                onChange={(e) => setRecipient({ ...recipient, name: e.target.value })}
                placeholder="Customer name"
                required
              />
            </div>

            {(channel === 'whatsapp' || channel === 'sms') && (
              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  value={recipient.phone}
                  onChange={(e) => setRecipient({ ...recipient, phone: e.target.value })}
                  placeholder="03XX-XXXXXXX"
                  required
                />
              </div>
            )}

            {channel === 'email' && (
              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={recipient.email}
                  onChange={(e) => setRecipient({ ...recipient, email: e.target.value })}
                  placeholder="customer@example.com"
                  required
                />
              </div>
            )}
          </div>
        </div>

        {/* Subject (Email only) */}
        {channel === 'email' && (
          <div>
            <Label htmlFor="subject">Subject *</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject"
              className="mt-2"
              required
            />
          </div>
        )}

        {/* Message */}
        <div>
          <Label htmlFor="message">Message *</Label>
          <Textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
            rows={channel === 'email' ? 12 : 8}
            className="mt-2 font-mono text-sm"
            required
          />
          <p className="text-xs text-muted-foreground mt-1">
            Use {`{{variableName}}`} for dynamic values. Available: customerName, orderNo, amount, date, etc.
          </p>
        </div>

        {/* Priority */}
        <div>
          <Label htmlFor="priority">Priority</Label>
          <Select value={priority} onValueChange={(v: any) => setPriority(v)}>
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Error display */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
            <X className="size-5" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            onClick={handleSend}
            disabled={isSending}
            className="flex-1 h-12"
          >
            {isSending ? (
              <>
                <Loader2 className="size-5 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="size-5 mr-2" />
                Send {channel === 'whatsapp' ? 'WhatsApp' : channel === 'sms' ? 'SMS' : channel === 'email' ? 'Email' : 'Notification'}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
