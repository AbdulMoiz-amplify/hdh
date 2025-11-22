import { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import {
  Settings as SettingsIcon,
  Building2,
  Bell,
  Shield,
  Database,
  Palette,
  Globe,
  Save,
  RefreshCw,
  Upload
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
}

interface SettingsProps {
  user: User;
  company: Company;
}

export function Settings({ user, company }: SettingsProps) {
  const [enableWhatsApp, setEnableWhatsApp] = useState(true);
  const [enableEmailNotifications, setEnableEmailNotifications] = useState(false);
  const [enableNegativeStockOverride, setEnableNegativeStockOverride] = useState(true);
  const [enableCreditLimitWarning, setEnableCreditLimitWarning] = useState(true);
  const [autoGenerateInvoices, setAutoGenerateInvoices] = useState(false);
  const [enableAuditLog, setEnableAuditLog] = useState(true);

  const handleSaveSettings = () => {
    toast.success('Settings saved successfully!');
  };

  const handleResetSettings = () => {
    toast.success('Settings reset to defaults!');
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl tracking-tight">System Settings</h1>
          <p className="text-muted-foreground mt-2">Configure system preferences and business rules</p>
        </motion.div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11" onClick={handleResetSettings}>
            <RefreshCw className="size-4 mr-2" />
            Reset
          </Button>
          <Button 
            className="h-11 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/30"
            onClick={handleSaveSettings}
          >
            <Save className="size-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      {/* Settings Tabs */}
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="company">Company Info</TabsTrigger>
          <TabsTrigger value="business">Business Rules</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="integration">Integrations</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general">
          <div className="grid gap-6">
            <Card className="shadow-lg border-border/50">
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
                <CardDescription>Basic system configuration</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>System Name</Label>
                    <Input defaultValue="DMS - Distribution Management System" />
                  </div>
                  <div className="space-y-2">
                    <Label>Timezone</Label>
                    <Select defaultValue="asia_karachi">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="asia_karachi">Asia/Karachi (PKT)</SelectItem>
                        <SelectItem value="utc">UTC</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Date Format</Label>
                    <Select defaultValue="dd_mm_yyyy">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dd_mm_yyyy">DD/MM/YYYY</SelectItem>
                        <SelectItem value="mm_dd_yyyy">MM/DD/YYYY</SelectItem>
                        <SelectItem value="yyyy_mm_dd">YYYY-MM-DD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select defaultValue="pkr">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pkr">PKR - Pakistani Rupee</SelectItem>
                        <SelectItem value="usd">USD - US Dollar</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Language</Label>
                    <Select defaultValue="en">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="ur">Urdu</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Tax Rate (%)</Label>
                    <Input type="number" defaultValue="5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Company Info */}
        <TabsContent value="company">
          <div className="grid gap-6">
            <Card className="shadow-lg border-border/50">
              <CardHeader>
                <CardTitle>Company Information</CardTitle>
                <CardDescription>Business details and contact information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="size-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
                    <Building2 className="size-10 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium">
                      {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}
                    </h3>
                    <Button variant="outline" size="sm" className="mt-2">
                      <Upload className="size-3 mr-2" />
                      Upload Logo
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Company Name</Label>
                    <Input defaultValue={company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'} />
                  </div>
                  <div className="space-y-2">
                    <Label>Registration Number</Label>
                    <Input defaultValue="REG-2024-001" />
                  </div>
                  <div className="space-y-2">
                    <Label>NTN Number</Label>
                    <Input defaultValue="1234567-8" />
                  </div>
                  <div className="space-y-2">
                    <Label>GST Number</Label>
                    <Input defaultValue="GST-987654321" />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Address</Label>
                    <Input defaultValue="Korangi Industrial Area, Karachi, Pakistan" />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input defaultValue="+92-21-35065000" />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" defaultValue="info@alnoor.pk" />
                  </div>
                  <div className="space-y-2">
                    <Label>Website</Label>
                    <Input defaultValue="www.alnoor.pk" />
                  </div>
                  <div className="space-y-2">
                    <Label>WhatsApp Business</Label>
                    <Input defaultValue="+92-300-1234567" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Business Rules */}
        <TabsContent value="business">
          <div className="grid gap-6">
            <Card className="shadow-lg border-border/50">
              <CardHeader>
                <CardTitle>Business Rules & Controls</CardTitle>
                <CardDescription>Configure business logic and validation rules</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
                    <div>
                      <h4 className="font-medium">Negative Stock Override</h4>
                      <p className="text-sm text-muted-foreground">Allow admin to override negative stock prevention</p>
                    </div>
                    <Switch checked={enableNegativeStockOverride} onCheckedChange={setEnableNegativeStockOverride} />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
                    <div>
                      <h4 className="font-medium">Credit Limit Warning</h4>
                      <p className="text-sm text-muted-foreground">Alert when customer exceeds credit limit</p>
                    </div>
                    <Switch checked={enableCreditLimitWarning} onCheckedChange={setEnableCreditLimitWarning} />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
                    <div>
                      <h4 className="font-medium">Auto-Generate Invoices</h4>
                      <p className="text-sm text-muted-foreground">Automatically create invoices on delivery completion</p>
                    </div>
                    <Switch checked={autoGenerateInvoices} onCheckedChange={setAutoGenerateInvoices} />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
                    <div>
                      <h4 className="font-medium">Audit Logging</h4>
                      <p className="text-sm text-muted-foreground">Track all system activities and user actions</p>
                    </div>
                    <Switch checked={enableAuditLog} onCheckedChange={setEnableAuditLog} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-6 border-t">
                  <div className="space-y-2">
                    <Label>Credit Limit Warning Threshold (%)</Label>
                    <Input type="number" defaultValue="80" />
                  </div>
                  <div className="space-y-2">
                    <Label>Default Payment Terms (Days)</Label>
                    <Input type="number" defaultValue="30" />
                  </div>
                  <div className="space-y-2">
                    <Label>Minimum Order Value (PKR)</Label>
                    <Input type="number" defaultValue="1000" />
                  </div>
                  <div className="space-y-2">
                    <Label>Stock Reorder Level (%)</Label>
                    <Input type="number" defaultValue="20" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <div className="grid gap-6">
            <Card className="shadow-lg border-border/50">
              <CardHeader>
                <CardTitle>Notification Settings</CardTitle>
                <CardDescription>Configure notification channels and preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
                    <div>
                      <h4 className="font-medium">WhatsApp Notifications</h4>
                      <p className="text-sm text-muted-foreground">Send order and invoice notifications via WhatsApp</p>
                    </div>
                    <Switch checked={enableWhatsApp} onCheckedChange={setEnableWhatsApp} />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
                    <div>
                      <h4 className="font-medium">Email Notifications</h4>
                      <p className="text-sm text-muted-foreground">Send notifications via email</p>
                    </div>
                    <Switch checked={enableEmailNotifications} onCheckedChange={setEnableEmailNotifications} />
                  </div>
                </div>

                {enableWhatsApp && (
                  <div className="grid grid-cols-2 gap-6 pt-6 border-t">
                    <div className="space-y-2">
                      <Label>WhatsApp Business API Key</Label>
                      <Input type="password" placeholder="Enter API key" />
                    </div>
                    <div className="space-y-2">
                      <Label>WhatsApp Business Phone</Label>
                      <Input defaultValue="+92-300-1234567" />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Integrations */}
        <TabsContent value="integration">
          <div className="grid gap-6">
            <Card className="shadow-lg border-border/50">
              <CardHeader>
                <CardTitle>Third-Party Integrations</CardTitle>
                <CardDescription>Connect with external services and APIs</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { name: 'WhatsApp Business API', status: 'Connected', color: 'emerald' },
                    { name: 'Google Maps API', status: 'Not Connected', color: 'gray' },
                    { name: 'Payment Gateway', status: 'Not Connected', color: 'gray' },
                    { name: 'SMS Gateway', status: 'Not Connected', color: 'gray' },
                  ].map((integration, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-secondary rounded-xl">
                      <div>
                        <h4 className="font-medium">{integration.name}</h4>
                        <Badge variant="outline" className={`mt-2 bg-${integration.color}-100 text-${integration.color}-800 border-${integration.color}-200`}>
                          {integration.status}
                        </Badge>
                      </div>
                      <Button variant="outline" size="sm">
                        {integration.status === 'Connected' ? 'Configure' : 'Connect'}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security">
          <div className="grid gap-6">
            <Card className="shadow-lg border-border/50">
              <CardHeader>
                <CardTitle>Security & Access Control</CardTitle>
                <CardDescription>Manage security settings and permissions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
                    <div>
                      <h4 className="font-medium">Two-Factor Authentication</h4>
                      <p className="text-sm text-muted-foreground">Require 2FA for admin users</p>
                    </div>
                    <Switch />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
                    <div>
                      <h4 className="font-medium">Session Timeout</h4>
                      <p className="text-sm text-muted-foreground">Auto-logout after inactivity</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
                    <div>
                      <h4 className="font-medium">IP Whitelisting</h4>
                      <p className="text-sm text-muted-foreground">Restrict access to specific IP addresses</p>
                    </div>
                    <Switch />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-6 border-t">
                  <div className="space-y-2">
                    <Label>Session Timeout (minutes)</Label>
                    <Input type="number" defaultValue="30" />
                  </div>
                  <div className="space-y-2">
                    <Label>Password Expiry (days)</Label>
                    <Input type="number" defaultValue="90" />
                  </div>
                  <div className="space-y-2">
                    <Label>Minimum Password Length</Label>
                    <Input type="number" defaultValue="8" />
                  </div>
                  <div className="space-y-2">
                    <Label>Failed Login Attempts</Label>
                    <Input type="number" defaultValue="5" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-border/50">
              <CardHeader>
                <CardTitle>Database Backup</CardTitle>
                <CardDescription>Configure automatic backups</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Backup Frequency</Label>
                    <Select defaultValue="daily">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hourly">Hourly</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Backup Retention (days)</Label>
                    <Input type="number" defaultValue="30" />
                  </div>
                </div>
                <Button className="mt-4" variant="outline">
                  <Database className="size-4 mr-2" />
                  Backup Now
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
