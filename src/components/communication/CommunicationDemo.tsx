import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useState } from 'react';
import { 
  MessageSquare, Mail, Smartphone, History, Users, Settings
} from 'lucide-react';
import { NotificationComposer } from './NotificationComposer';
import { NotificationHistory } from './NotificationHistory';
import { BulkMessaging } from './BulkMessaging';
import { useDataStore } from '../../lib/data-store';

type Company = 'al_noor' | 'falak';

interface CommunicationDemoProps {
  company: Company;
}

export function CommunicationDemo({ company }: CommunicationDemoProps) {
  const { customers } = useDataStore();
  const [activeTab, setActiveTab] = useState<'compose' | 'bulk' | 'history' | 'settings'>('compose');

  const companyCustomers = customers.filter(c => c.company === company);

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 to-purple-600'
    : 'from-emerald-600 to-teal-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-t-4 border-t-green-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Communication Center</CardTitle>
              <CardDescription>
                WhatsApp Business, SMS Gateway, and Email integration
              </CardDescription>
            </div>
            <Badge variant="outline" className={`bg-gradient-to-r ${gradientColor} text-white border-0`}>
              Phase 7
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-green-700">WhatsApp</span>
              <MessageSquare className="size-5 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-green-600">1,234</div>
            <div className="text-sm text-green-600">Messages sent</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-blue-700">SMS</span>
              <Smartphone className="size-5 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-blue-600">856</div>
            <div className="text-sm text-blue-600">Messages sent</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-purple-700">Email</span>
              <Mail className="size-5 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-purple-600">432</div>
            <div className="text-sm text-purple-600">Emails sent</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-50 to-gray-50 border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-700">Delivery Rate</span>
              <MessageSquare className="size-5 text-slate-600" />
            </div>
            <div className="text-2xl font-bold text-slate-600">98.5%</div>
            <div className="text-sm text-slate-600">Success rate</div>
          </CardContent>
        </Card>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2">
        {[
          { id: 'compose', label: 'Send Notification', icon: MessageSquare },
          { id: 'bulk', label: 'Bulk Messaging', icon: Users },
          { id: 'history', label: 'History', icon: History },
          { id: 'settings', label: 'Settings', icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? 'default' : 'outline'}
              onClick={() => setActiveTab(tab.id as any)}
            >
              <Icon className="size-4 mr-2" />
              {tab.label}
            </Button>
          );
        })}
      </div>

      {/* Content */}
      {activeTab === 'compose' && (
        <NotificationComposer company={company} />
      )}

      {activeTab === 'bulk' && (
        <BulkMessaging company={company} customers={companyCustomers} />
      )}

      {activeTab === 'history' && (
        <NotificationHistory company={company} />
      )}

      {activeTab === 'settings' && (
        <Card>
          <CardHeader>
            <CardTitle>Notification Settings</CardTitle>
            <CardDescription>
              Configure WhatsApp, SMS, and Email integration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* WhatsApp Settings */}
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-3 mb-4">
                <MessageSquare className="size-6 text-green-600" />
                <div>
                  <h4 className="font-medium">WhatsApp Business API</h4>
                  <p className="text-sm text-muted-foreground">
                    Connect your WhatsApp Business account
                  </p>
                </div>
                <Badge className="ml-auto bg-emerald-100 text-emerald-700">Connected</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Business ID:</span>
                  <span className="font-medium">123456789</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phone Number:</span>
                  <span className="font-medium">+92-300-1234567</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="text-emerald-600">Active</span>
                </div>
              </div>
            </div>

            {/* SMS Settings */}
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-3 mb-4">
                <Smartphone className="size-6 text-blue-600" />
                <div>
                  <h4 className="font-medium">SMS Gateway</h4>
                  <p className="text-sm text-muted-foreground">
                    Configure SMS provider (Jazz, Telenor, Zong, Ufone)
                  </p>
                </div>
                <Badge className="ml-auto bg-blue-100 text-blue-700">Connected</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Provider:</span>
                  <span className="font-medium">Jazz (Mobilink)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">API Key:</span>
                  <span className="font-medium">••••••••••••1234</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="text-blue-600">Active</span>
                </div>
              </div>
            </div>

            {/* Email Settings */}
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-3 mb-4">
                <Mail className="size-6 text-purple-600" />
                <div>
                  <h4 className="font-medium">Email Service</h4>
                  <p className="text-sm text-muted-foreground">
                    Configure SMTP or email provider
                  </p>
                </div>
                <Badge className="ml-auto bg-purple-100 text-purple-700">Connected</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Provider:</span>
                  <span className="font-medium">SMTP</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">From Email:</span>
                  <span className="font-medium">noreply@dms.pk</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="text-purple-600">Active</span>
                </div>
              </div>
            </div>

            {/* Auto-send Settings */}
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-4">Automatic Notifications</h4>
              <div className="space-y-3">
                {[
                  { label: 'Order Confirmation', enabled: true },
                  { label: 'Invoice Generated', enabled: true },
                  { label: 'Payment Received', enabled: true },
                  { label: 'Delivery Updates', enabled: true },
                  { label: 'Payment Reminders', enabled: true }
                ].map((setting) => (
                  <div key={setting.label} className="flex items-center justify-between">
                    <span className="text-sm">{setting.label}</span>
                    <Badge variant={setting.enabled ? 'default' : 'outline'}>
                      {setting.enabled ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            <Button className="w-full">
              <Settings className="size-4 mr-2" />
              Update Settings
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
