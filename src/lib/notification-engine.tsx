/**
 * PHASE 7 - NOTIFICATION ENGINE
 * WhatsApp Business, SMS Gateway, and Email integration
 */

import { useState } from 'react';

/**
 * Notification channels available
 */
export type NotificationChannel = 'whatsapp' | 'sms' | 'email' | 'system';

/**
 * SMS providers in Pakistan
 */
export type SMSProvider = 'jazz' | 'telenor' | 'zong' | 'ufone';

export const SMS_PROVIDERS = {
  jazz: { label: 'Jazz (Mobilink)', icon: '📱', color: 'red', prefix: '030' },
  telenor: { label: 'Telenor', icon: '📱', color: 'blue', prefix: '034' },
  zong: { label: 'Zong (CMPak)', icon: '📱', color: 'green', prefix: '031' },
  ufone: { label: 'Ufone', icon: '📱', color: 'orange', prefix: '033' }
};

/**
 * Notification types/templates
 */
export type NotificationType =
  | 'order_confirmation'
  | 'order_status'
  | 'invoice_generated'
  | 'payment_received'
  | 'payment_reminder'
  | 'delivery_scheduled'
  | 'delivery_completed'
  | 'stock_alert'
  | 'credit_limit_warning'
  | 'custom';

export const NOTIFICATION_TEMPLATES = {
  order_confirmation: {
    label: 'Order Confirmation',
    description: 'Sent when order is placed',
    defaultSubject: 'Order Confirmed - {{orderNo}}',
    whatsappTemplate: `✅ *Order Confirmed!*\n\nDear {{customerName}},\n\nYour order {{orderNo}} has been confirmed.\n\n📦 Total Items: {{itemCount}}\n💰 Amount: PKR {{amount}}\n📅 Date: {{date}}\n\nThank you for your business!\n\n— {{companyName}}`,
    smsTemplate: `Order {{orderNo}} confirmed. Amount: PKR {{amount}}. Total items: {{itemCount}}. Thank you! - {{companyName}}`,
    emailTemplate: {
      subject: 'Order Confirmation - {{orderNo}}',
      body: `Dear {{customerName}},\n\nYour order has been successfully confirmed.\n\nOrder Details:\n- Order No: {{orderNo}}\n- Date: {{date}}\n- Total Amount: PKR {{amount}}\n- Items: {{itemCount}}\n\nWe will notify you once your order is ready for delivery.\n\nBest regards,\n{{companyName}}`
    }
  },
  payment_received: {
    label: 'Payment Received',
    description: 'Sent when payment is recorded',
    defaultSubject: 'Payment Received - {{paymentNo}}',
    whatsappTemplate: `💰 *Payment Received!*\n\nDear {{customerName}},\n\nWe have received your payment.\n\n🧾 Payment No: {{paymentNo}}\n💵 Amount: PKR {{amount}}\n📅 Date: {{date}}\n💳 Method: {{method}}\n\nThank you for your payment!\n\n— {{companyName}}`,
    smsTemplate: `Payment received! Amount: PKR {{amount}}. Payment No: {{paymentNo}}. Thank you! - {{companyName}}`,
    emailTemplate: {
      subject: 'Payment Received - {{paymentNo}}',
      body: `Dear {{customerName}},\n\nThank you for your payment.\n\nPayment Details:\n- Payment No: {{paymentNo}}\n- Amount: PKR {{amount}}\n- Date: {{date}}\n- Method: {{method}}\n\nYour account has been updated accordingly.\n\nBest regards,\n{{companyName}}`
    }
  },
  invoice_generated: {
    label: 'Invoice Generated',
    description: 'Sent when invoice is ready',
    defaultSubject: 'Invoice - {{invoiceNo}}',
    whatsappTemplate: `🧾 *Invoice Ready!*\n\nDear {{customerName}},\n\nYour invoice is ready.\n\n📄 Invoice No: {{invoiceNo}}\n💰 Amount: PKR {{amount}}\n📅 Date: {{date}}\n⏰ Due Date: {{dueDate}}\n\nPlease find the invoice attached.\n\n— {{companyName}}`,
    smsTemplate: `Invoice {{invoiceNo}} ready. Amount: PKR {{amount}}. Due: {{dueDate}}. - {{companyName}}`,
    emailTemplate: {
      subject: 'Invoice - {{invoiceNo}}',
      body: `Dear {{customerName}},\n\nPlease find your invoice attached.\n\nInvoice Details:\n- Invoice No: {{invoiceNo}}\n- Amount: PKR {{amount}}\n- Date: {{date}}\n- Due Date: {{dueDate}}\n\nThank you for your business.\n\nBest regards,\n{{companyName}}`
    }
  },
  payment_reminder: {
    label: 'Payment Reminder',
    description: 'Sent for overdue payments',
    defaultSubject: 'Payment Reminder - {{invoiceNo}}',
    whatsappTemplate: `⏰ *Payment Reminder*\n\nDear {{customerName}},\n\nThis is a friendly reminder about your pending payment.\n\n📄 Invoice No: {{invoiceNo}}\n�� Amount: PKR {{amount}}\n📅 Due Date: {{dueDate}}\n⚠️ Days Overdue: {{daysOverdue}}\n\nPlease arrange payment at your earliest convenience.\n\n— {{companyName}}`,
    smsTemplate: `Payment reminder: Invoice {{invoiceNo}}, PKR {{amount}}, {{daysOverdue}} days overdue. Please pay soon. - {{companyName}}`,
    emailTemplate: {
      subject: 'Payment Reminder - {{invoiceNo}}',
      body: `Dear {{customerName}},\n\nThis is a friendly reminder that the following payment is overdue:\n\nInvoice Details:\n- Invoice No: {{invoiceNo}}\n- Amount: PKR {{amount}}\n- Due Date: {{dueDate}}\n- Days Overdue: {{daysOverdue}}\n\nWe kindly request you to arrange payment at your earliest convenience.\n\nBest regards,\n{{companyName}}`
    }
  },
  delivery_scheduled: {
    label: 'Delivery Scheduled',
    description: 'Sent when delivery is scheduled',
    defaultSubject: 'Delivery Scheduled - {{orderNo}}',
    whatsappTemplate: `🚚 *Delivery Scheduled!*\n\nDear {{customerName}},\n\nYour order is scheduled for delivery.\n\n📦 Order No: {{orderNo}}\n📅 Delivery Date: {{deliveryDate}}\n⏰ Time Slot: {{timeSlot}}\n🚛 Driver: {{driverName}}\n📞 Contact: {{driverPhone}}\n\nPlease be available to receive your order.\n\n— {{companyName}}`,
    smsTemplate: `Delivery scheduled for {{deliveryDate}}. Order: {{orderNo}}. Driver: {{driverName}}. Contact: {{driverPhone}}. - {{companyName}}`,
    emailTemplate: {
      subject: 'Delivery Scheduled - {{orderNo}}',
      body: `Dear {{customerName}},\n\nYour order has been scheduled for delivery.\n\nDelivery Details:\n- Order No: {{orderNo}}\n- Delivery Date: {{deliveryDate}}\n- Time Slot: {{timeSlot}}\n- Driver: {{driverName}}\n- Contact: {{driverPhone}}\n\nPlease ensure someone is available to receive the delivery.\n\nBest regards,\n{{companyName}}`
    }
  },
  delivery_completed: {
    label: 'Delivery Completed',
    description: 'Sent when delivery is done',
    defaultSubject: 'Delivery Completed - {{orderNo}}',
    whatsappTemplate: `✅ *Delivery Completed!*\n\nDear {{customerName}},\n\nYour order has been delivered successfully.\n\n📦 Order No: {{orderNo}}\n📅 Delivered: {{deliveryDate}}\n⏰ Time: {{deliveryTime}}\n\nThank you for choosing us!\n\n— {{companyName}}`,
    smsTemplate: `Order {{orderNo}} delivered successfully at {{deliveryTime}}. Thank you! - {{companyName}}`,
    emailTemplate: {
      subject: 'Delivery Completed - {{orderNo}}',
      body: `Dear {{customerName}},\n\nYour order has been delivered successfully.\n\nDelivery Details:\n- Order No: {{orderNo}}\n- Delivered: {{deliveryDate}}\n- Time: {{deliveryTime}}\n\nWe hope you're satisfied with our service.\n\nBest regards,\n{{companyName}}`
    }
  },
  stock_alert: {
    label: 'Stock Alert',
    description: 'Internal alert for low stock',
    defaultSubject: 'Stock Alert - {{productName}}',
    whatsappTemplate: `⚠️ *Stock Alert!*\n\n📦 Product: {{productName}}\n🏢 Warehouse: {{warehouse}}\n📊 Current Stock: {{currentStock}}\n⚡ Min Level: {{minLevel}}\n\nPlease reorder immediately.\n\n— DMS System`,
    smsTemplate: `STOCK ALERT: {{productName}} - Only {{currentStock}} units left. Min: {{minLevel}}. Reorder now!`,
    emailTemplate: {
      subject: 'Stock Alert - {{productName}}',
      body: `Stock Alert:\n\nProduct: {{productName}}\nWarehouse: {{warehouse}}\nCurrent Stock: {{currentStock}}\nMinimum Level: {{minLevel}}\n\nAction Required: Please arrange for restocking immediately.\n\n— DMS System`
    }
  },
  credit_limit_warning: {
    label: 'Credit Limit Warning',
    description: 'Sent when credit limit is near',
    defaultSubject: 'Credit Limit Warning - {{customerName}}',
    whatsappTemplate: `⚠️ *Credit Limit Warning*\n\nDear {{customerName}},\n\nYour credit limit is nearing its maximum.\n\n💳 Credit Limit: PKR {{creditLimit}}\n💰 Current Balance: PKR {{currentBalance}}\n✅ Available: PKR {{availableCredit}}\n📊 Utilization: {{utilization}}%\n\nPlease clear pending dues to continue ordering.\n\n— {{companyName}}`,
    smsTemplate: `Credit limit warning: {{utilization}}% used. Available: PKR {{availableCredit}}. Please clear dues. - {{companyName}}`,
    emailTemplate: {
      subject: 'Credit Limit Warning - {{customerName}}',
      body: `Dear {{customerName}},\n\nYour account is nearing its credit limit.\n\nCredit Details:\n- Credit Limit: PKR {{creditLimit}}\n- Current Balance: PKR {{currentBalance}}\n- Available Credit: PKR {{availableCredit}}\n- Utilization: {{utilization}}%\n\nPlease clear your pending dues to continue placing orders.\n\nBest regards,\n{{companyName}}`
    }
  }
};

/**
 * Notification record
 */
export interface Notification {
  id: string;
  type: NotificationType;
  channel: NotificationChannel;
  recipient: {
    id: string;
    name: string;
    phone?: string;
    email?: string;
    whatsapp?: string;
  };
  subject?: string;
  message: string;
  data: Record<string, any>; // Template variables
  status: 'pending' | 'sent' | 'failed' | 'delivered' | 'read';
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
  error?: string;
  company: 'al_noor' | 'falak';
  sentBy: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  
  // SMS specific
  smsProvider?: SMSProvider;
  smsId?: string;
  
  // WhatsApp specific
  whatsappId?: string;
  whatsappStatus?: 'queued' | 'sent' | 'delivered' | 'read' | 'failed';
  
  // Email specific
  emailId?: string;
  hasAttachment?: boolean;
}

/**
 * Notification settings
 */
export interface NotificationSettings {
  whatsappEnabled: boolean;
  whatsappBusinessId?: string;
  whatsappAccessToken?: string;
  
  smsEnabled: boolean;
  smsProvider: SMSProvider;
  smsApiKey?: string;
  smsUsername?: string;
  
  emailEnabled: boolean;
  emailProvider: 'smtp' | 'sendgrid' | 'ses';
  emailFrom: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUsername?: string;
  smtpPassword?: string;
  
  // Auto-send settings
  autoSendOrderConfirmation: boolean;
  autoSendInvoice: boolean;
  autoSendPaymentReceipt: boolean;
  autoSendDeliveryUpdates: boolean;
  autoSendPaymentReminders: boolean;
  paymentReminderDays: number; // Days after due date
}

/**
 * Replace template variables
 */
export function replaceTemplateVars(template: string, data: Record<string, any>): string {
  let result = template;
  
  Object.keys(data).forEach(key => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, data[key]?.toString() || '');
  });
  
  return result;
}

/**
 * Send WhatsApp message
 */
export async function sendWhatsApp(
  phone: string,
  message: string,
  settings: NotificationSettings
): Promise<{ success: boolean; id?: string; error?: string }> {
  if (!settings.whatsappEnabled) {
    return { success: false, error: 'WhatsApp is not enabled' };
  }

  // Validate phone number (Pakistan format)
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  if (!cleanPhone.startsWith('92') && !cleanPhone.startsWith('0')) {
    return { success: false, error: 'Invalid phone number format' };
  }

  // Format: +92XXXXXXXXXX
  const formattedPhone = cleanPhone.startsWith('92') 
    ? `+${cleanPhone}`
    : `+92${cleanPhone.substring(1)}`;

  try {
    // Simulate WhatsApp Business API call
    // In production, use official WhatsApp Business API
    console.log('📱 Sending WhatsApp to:', formattedPhone);
    console.log('Message:', message);

    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simulate success
    const mockId = `WA${Date.now()}`;
    
    return {
      success: true,
      id: mockId
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'WhatsApp send failed'
    };
  }
}

/**
 * Send SMS
 */
export async function sendSMS(
  phone: string,
  message: string,
  provider: SMSProvider,
  settings: NotificationSettings
): Promise<{ success: boolean; id?: string; error?: string }> {
  if (!settings.smsEnabled) {
    return { success: false, error: 'SMS is not enabled' };
  }

  // Validate phone number
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  if (!cleanPhone.startsWith('03')) {
    return { success: false, error: 'Invalid mobile number' };
  }

  try {
    // Simulate SMS Gateway API call
    // In production, integrate with Jazz, Telenor, Zong, or Ufone SMS API
    console.log(`📱 Sending SMS via ${provider} to:`, cleanPhone);
    console.log('Message:', message);

    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 800));

    const mockId = `SMS${Date.now()}`;
    
    return {
      success: true,
      id: mockId
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'SMS send failed'
    };
  }
}

/**
 * Send Email
 */
export async function sendEmail(
  to: string,
  subject: string,
  body: string,
  settings: NotificationSettings,
  attachments?: { filename: string; content: string }[]
): Promise<{ success: boolean; id?: string; error?: string }> {
  if (!settings.emailEnabled) {
    return { success: false, error: 'Email is not enabled' };
  }

  // Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(to)) {
    return { success: false, error: 'Invalid email address' };
  }

  try {
    // Simulate Email send
    // In production, use SMTP, SendGrid, or AWS SES
    console.log('📧 Sending Email to:', to);
    console.log('Subject:', subject);
    console.log('Body:', body);
    if (attachments) {
      console.log('Attachments:', attachments.length);
    }

    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1200));

    const mockId = `EMAIL${Date.now()}`;
    
    return {
      success: true,
      id: mockId
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Email send failed'
    };
  }
}

/**
 * Send notification via specified channel
 */
export async function sendNotification(
  notification: Omit<Notification, 'id' | 'status' | 'sentAt'>,
  settings: NotificationSettings
): Promise<Notification> {
  const now = new Date();
  const timestamp = now.toLocaleString('en-GB');

  const newNotification: Notification = {
    ...notification,
    id: `NOT-${Date.now()}`,
    status: 'pending',
    sentAt: timestamp
  };

  try {
    let result: { success: boolean; id?: string; error?: string };

    switch (notification.channel) {
      case 'whatsapp':
        if (!notification.recipient.whatsapp && !notification.recipient.phone) {
          throw new Error('No WhatsApp number provided');
        }
        result = await sendWhatsApp(
          notification.recipient.whatsapp || notification.recipient.phone!,
          notification.message,
          settings
        );
        if (result.success) {
          newNotification.whatsappId = result.id;
          newNotification.whatsappStatus = 'sent';
        }
        break;

      case 'sms':
        if (!notification.recipient.phone) {
          throw new Error('No phone number provided');
        }
        result = await sendSMS(
          notification.recipient.phone,
          notification.message,
          notification.smsProvider || settings.smsProvider,
          settings
        );
        if (result.success) {
          newNotification.smsId = result.id;
        }
        break;

      case 'email':
        if (!notification.recipient.email) {
          throw new Error('No email address provided');
        }
        result = await sendEmail(
          notification.recipient.email,
          notification.subject || 'Notification',
          notification.message,
          settings
        );
        if (result.success) {
          newNotification.emailId = result.id;
        }
        break;

      case 'system':
        // System notifications are stored only
        result = { success: true };
        break;

      default:
        throw new Error('Invalid notification channel');
    }

    if (result.success) {
      newNotification.status = 'sent';
      // Simulate delivery after a delay
      setTimeout(() => {
        newNotification.status = 'delivered';
        newNotification.deliveredAt = new Date().toLocaleString('en-GB');
      }, 2000);
    } else {
      newNotification.status = 'failed';
      newNotification.error = result.error;
    }

  } catch (error) {
    newNotification.status = 'failed';
    newNotification.error = error instanceof Error ? error.message : 'Unknown error';
  }

  return newNotification;
}

/**
 * Send bulk notifications
 */
export async function sendBulkNotifications(
  notifications: Omit<Notification, 'id' | 'status' | 'sentAt'>[],
  settings: NotificationSettings,
  onProgress?: (sent: number, total: number) => void
): Promise<Notification[]> {
  const results: Notification[] = [];
  
  for (let i = 0; i < notifications.length; i++) {
    const result = await sendNotification(notifications[i], settings);
    results.push(result);
    onProgress?.(i + 1, notifications.length);
    
    // Rate limiting - delay between messages
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  return results;
}

/**
 * Notification hook
 */
export function useNotifications() {
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async (
    notification: Omit<Notification, 'id' | 'status' | 'sentAt'>,
    settings: NotificationSettings
  ): Promise<Notification | null> => {
    setIsSending(true);
    setError(null);

    try {
      const result = await sendNotification(notification, settings);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send notification');
      return null;
    } finally {
      setIsSending(false);
    }
  };

  const sendBulk = async (
    notifications: Omit<Notification, 'id' | 'status' | 'sentAt'>[],
    settings: NotificationSettings,
    onProgress?: (sent: number, total: number) => void
  ): Promise<Notification[]> => {
    setIsSending(true);
    setError(null);

    try {
      const results = await sendBulkNotifications(notifications, settings, onProgress);
      return results;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send bulk notifications');
      return [];
    } finally {
      setIsSending(false);
    }
  };

  return {
    send,
    sendBulk,
    isSending,
    error
  };
}
