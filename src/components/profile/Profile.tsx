import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';
import { Switch } from '../ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import {
  User, Mail, Phone, Building2, MapPin, Calendar, Clock, Shield, Key,
  Edit2, Save, X, Check, Bell, Settings, LogOut, Activity, History,
  Briefcase, UserCircle, Lock, Eye, EyeOff, AlertCircle, CheckCircle2,
  Truck, Package, DollarSign, BarChart3, Award, Star, TrendingUp, MessageSquare
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';
type UserRole = 'admin' | 'executive' | 'order_booker' | 'delivery_boy' | 'shopkeeper' | 'finance';

interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  companies: Company[];
  email?: string;
  phone?: string;
  routes?: string[];
  branch?: string;
  warehouse?: string;
  department?: string;
  joinDate?: string;
  lastLogin?: string;
}

interface ProfileProps {
  user: User;
  company: Company;
  onLogout: () => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrator',
  executive: 'Executive',
  order_booker: 'Order Booker',
  delivery_boy: 'Delivery Boy',
  shopkeeper: 'Shopkeeper',
  finance: 'Finance Manager',
};

const ROLE_COLORS: Record<UserRole, string> = {
  admin: 'bg-red-600',
  executive: 'bg-blue-600',
  order_booker: 'bg-green-600',
  delivery_boy: 'bg-orange-600',
  shopkeeper: 'bg-purple-600',
  finance: 'bg-indigo-600',
};

export function Profile({ user, company, onLogout }: ProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Editable fields
  const [editedName, setEditedName] = useState(user.name);
  const [editedEmail, setEditedEmail] = useState(user.email || '');
  const [editedPhone, setEditedPhone] = useState(user.phone || '');

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Settings
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(true);
  const [whatsappNotifications, setWhatsappNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const gradientColor = company === 'al_noor'
    ? 'from-indigo-600 via-purple-600 to-pink-600'
    : 'from-emerald-600 via-teal-600 to-cyan-600';

  const handleSaveProfile = () => {
    // In real app, this would call an API
    toast.success('Profile updated successfully!');
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditedName(user.name);
    setEditedEmail(user.email || '');
    setEditedPhone(user.phone || '');
    setIsEditing(false);
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill in all password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    // In real app, this would call an API
    toast.success('Password changed successfully!');
    setIsChangePasswordOpen(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleSaveSettings = () => {
    // In real app, this would call an API
    toast.success('Settings saved successfully!');
  };

  // Mock stats based on role
  const getUserStats = () => {
    switch (user.role) {
      case 'admin':
        return [
          { label: 'Total Users', value: '48', icon: User, color: 'text-blue-600' },
          { label: 'Active Sessions', value: '32', icon: Activity, color: 'text-green-600' },
          { label: 'System Uptime', value: '99.9%', icon: TrendingUp, color: 'text-purple-600' },
          { label: 'Total Companies', value: '2', icon: Building2, color: 'text-indigo-600' },
        ];
      case 'executive':
        return [
          { label: 'Orders Managed', value: '1,234', icon: Package, color: 'text-blue-600' },
          { label: 'Revenue', value: 'PKR 2.5M', icon: DollarSign, color: 'text-green-600' },
          { label: 'Team Members', value: '12', icon: User, color: 'text-purple-600' },
          { label: 'Performance', value: '94%', icon: BarChart3, color: 'text-indigo-600' },
        ];
      case 'order_booker':
        return [
          { label: 'Orders Booked', value: '456', icon: Package, color: 'text-blue-600' },
          { label: 'Customers Visited', value: '89', icon: User, color: 'text-green-600' },
          { label: 'Total Value', value: 'PKR 890K', icon: DollarSign, color: 'text-purple-600' },
          { label: 'Success Rate', value: '96%', icon: Star, color: 'text-amber-600' },
        ];
      case 'delivery_boy':
        return [
          { label: 'Deliveries Made', value: '678', icon: Truck, color: 'text-blue-600' },
          { label: 'Cash Collected', value: 'PKR 1.2M', icon: DollarSign, color: 'text-green-600' },
          { label: 'Success Rate', value: '98%', icon: CheckCircle2, color: 'text-purple-600' },
          { label: 'Rating', value: '4.8/5', icon: Star, color: 'text-amber-600' },
        ];
      case 'shopkeeper':
        return [
          { label: 'Sales Today', value: '45', icon: Package, color: 'text-blue-600' },
          { label: 'Revenue', value: 'PKR 125K', icon: DollarSign, color: 'text-green-600' },
          { label: 'Customers', value: '34', icon: User, color: 'text-purple-600' },
          { label: 'Rating', value: '4.9/5', icon: Star, color: 'text-amber-600' },
        ];
      case 'finance':
        return [
          { label: 'Invoices Processed', value: '234', icon: Package, color: 'text-blue-600' },
          { label: 'Total Amount', value: 'PKR 3.4M', icon: DollarSign, color: 'text-green-600' },
          { label: 'Pending Approvals', value: '12', icon: Clock, color: 'text-orange-600' },
          { label: 'Accuracy', value: '99.8%', icon: CheckCircle2, color: 'text-purple-600' },
        ];
      default:
        return [];
    }
  };

  const stats = getUserStats();

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl tracking-tight mb-2">My Profile</h1>
        <p className="text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </motion.div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">
            <UserCircle className="size-4 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="stats">
            <BarChart3 className="size-4 mr-2" />
            Statistics
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="size-4 mr-2" />
            Settings
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="size-4 mr-2" />
            Security
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <div className="grid grid-cols-3 gap-6">
            {/* Left Column - Profile Card */}
            <div className="col-span-1">
              <Card className="shadow-lg">
                <CardHeader className="text-center pb-3">
                  <div className="flex justify-center mb-4">
                    <Avatar className="size-32 border-4 border-white shadow-xl">
                      <AvatarFallback className={`bg-gradient-to-br ${gradientColor} text-white text-4xl font-bold`}>
                        {user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <CardTitle className="text-2xl">{user.name}</CardTitle>
                  <Badge className={`${ROLE_COLORS[user.role]} text-white mt-2 font-bold shadow-md`}>
                    {ROLE_LABELS[user.role]}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="size-4 text-gray-500" />
                    <span className="font-medium">User ID:</span>
                    <span className="text-gray-600">{user.id}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Building2 className="size-4 text-gray-500" />
                    <span className="font-medium">Company:</span>
                    <Badge variant="outline" className="text-xs">
                      {company === 'al_noor' ? 'Al Noor Traders' : 'Falak Traders'}
                    </Badge>
                  </div>
                  {user.routes && user.routes.length > 0 && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="size-4 text-gray-500" />
                      <span className="font-medium">Route:</span>
                      <Badge variant="outline" className="text-xs">
                        {user.routes[0]}
                      </Badge>
                    </div>
                  )}
                  {user.branch && (
                    <div className="flex items-center gap-2 text-sm">
                      <Building2 className="size-4 text-gray-500" />
                      <span className="font-medium">Branch:</span>
                      <span className="text-gray-600">{user.branch}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="size-4 text-gray-500" />
                    <span className="font-medium">Joined:</span>
                    <span className="text-gray-600">{user.joinDate || '01/01/2024'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="size-4 text-gray-500" />
                    <span className="font-medium">Last Login:</span>
                    <span className="text-gray-600">{user.lastLogin || 'Today, 09:30 AM'}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Profile Details */}
            <div className="col-span-2 space-y-6">
              <Card className="shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Personal Information</CardTitle>
                      <CardDescription>Update your personal details</CardDescription>
                    </div>
                    {!isEditing ? (
                      <Button onClick={() => setIsEditing(true)} className={`bg-gradient-to-r ${gradientColor}`}>
                        <Edit2 className="size-4 mr-2" />
                        Edit Profile
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button variant="outline" onClick={handleCancelEdit}>
                          <X className="size-4 mr-2" />
                          Cancel
                        </Button>
                        <Button onClick={handleSaveProfile} className={`bg-gradient-to-r ${gradientColor}`}>
                          <Save className="size-4 mr-2" />
                          Save Changes
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Full Name</Label>
                      <Input
                        value={editedName}
                        onChange={(e) => setEditedName(e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Username</Label>
                      <Input value={user.username} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label>Email Address</Label>
                      <Input
                        type="email"
                        value={editedEmail}
                        onChange={(e) => setEditedEmail(e.target.value)}
                        disabled={!isEditing}
                        placeholder="email@example.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone Number</Label>
                      <Input
                        value={editedPhone}
                        onChange={(e) => setEditedPhone(e.target.value)}
                        disabled={!isEditing}
                        placeholder="03XX-XXXXXXX"
                      />
                    </div>
                  </div>

                  {isEditing && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2">
                      <AlertCircle className="size-4 text-blue-600 mt-0.5" />
                      <p className="text-sm text-blue-800">
                        Changes to your profile will be reviewed by your administrator before being applied.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Role-Specific Information */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle>Role Information</CardTitle>
                  <CardDescription>Your role and permissions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Briefcase className="size-4 text-gray-600" />
                        <span className="text-sm font-medium text-gray-600">Role</span>
                      </div>
                      <p className="font-bold text-lg">{ROLE_LABELS[user.role]}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="size-4 text-gray-600" />
                        <span className="text-sm font-medium text-gray-600">Access Level</span>
                      </div>
                      <p className="font-bold text-lg">
                        {user.role === 'admin' ? 'Full Access' : 
                         user.role === 'executive' ? 'High Access' : 
                         'Standard Access'}
                      </p>
                    </div>
                    {user.department && (
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Building2 className="size-4 text-gray-600" />
                          <span className="text-sm font-medium text-gray-600">Department</span>
                        </div>
                        <p className="font-bold text-lg">{user.department}</p>
                      </div>
                    )}
                    {user.warehouse && (
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Package className="size-4 text-gray-600" />
                          <span className="text-sm font-medium text-gray-600">Warehouse</span>
                        </div>
                        <p className="font-bold text-lg">{user.warehouse}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Statistics Tab */}
        <TabsContent value="stats" className="space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Performance Statistics</CardTitle>
              <CardDescription>Your key performance metrics and achievements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                {stats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="border-2">
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-2">
                          <stat.icon className={`size-8 ${stat.color}`} />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                            <p className="text-2xl font-bold">{stat.value}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your recent actions and updates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { action: 'Logged in to system', time: '2 minutes ago', icon: User },
                  { action: 'Updated profile information', time: '1 hour ago', icon: Edit2 },
                  { action: 'Changed notification settings', time: '3 hours ago', icon: Bell },
                  { action: 'Completed daily tasks', time: '5 hours ago', icon: CheckCircle2 },
                  { action: 'Generated monthly report', time: '1 day ago', icon: BarChart3 },
                ].map((activity, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <activity.icon className="size-4 text-gray-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.action}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Manage how you receive notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Mail className="size-5 text-gray-600" />
                  <div>
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-gray-500">Receive updates via email</p>
                  </div>
                </div>
                <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Phone className="size-5 text-gray-600" />
                  <div>
                    <p className="font-medium">SMS Notifications</p>
                    <p className="text-sm text-gray-500">Receive updates via SMS</p>
                  </div>
                </div>
                <Switch checked={smsNotifications} onCheckedChange={setSmsNotifications} />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <MessageSquare className="size-5 text-gray-600" />
                  <div>
                    <p className="font-medium">WhatsApp Notifications</p>
                    <p className="text-sm text-gray-500">Receive updates via WhatsApp Business</p>
                  </div>
                </div>
                <Switch checked={whatsappNotifications} onCheckedChange={setWhatsappNotifications} />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize your interface preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Dark Mode</p>
                  <p className="text-sm text-gray-500">Use dark theme (Coming Soon)</p>
                </div>
                <Switch checked={darkMode} onCheckedChange={setDarkMode} disabled />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSaveSettings} className={`bg-gradient-to-r ${gradientColor}`}>
              <Save className="size-4 mr-2" />
              Save Settings
            </Button>
          </div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Password & Security</CardTitle>
              <CardDescription>Manage your password and security settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="size-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900">Account Security: Strong</p>
                    <p className="text-sm text-green-700 mt-1">
                      Your account is protected with a strong password and active session monitoring.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Password</p>
                    <p className="text-sm text-gray-500">Last changed 30 days ago</p>
                  </div>
                  <Button onClick={() => setIsChangePasswordOpen(true)}>
                    <Key className="size-4 mr-2" />
                    Change Password
                  </Button>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Active Sessions</p>
                    <p className="text-sm text-gray-500">1 active session on this device</p>
                  </div>
                  <Button variant="outline">
                    <Activity className="size-4 mr-2" />
                    View Sessions
                  </Button>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Login History</p>
                    <p className="text-sm text-gray-500">View your recent login activity</p>
                  </div>
                  <Button variant="outline">
                    <History className="size-4 mr-2" />
                    View History
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-2 border-red-200">
            <CardHeader>
              <CardTitle className="text-red-700">Danger Zone</CardTitle>
              <CardDescription>Irreversible account actions</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="text-red-600 hover:bg-red-50 border-red-300" onClick={onLogout}>
                <LogOut className="size-4 mr-2" />
                Logout from Account
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Change Password Dialog */}
      <Dialog open={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              Create a strong password to keep your account secure
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Current Password</Label>
              <div className="relative">
                <Input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>New Password</Label>
              <div className="relative">
                <Input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
              </div>
              <p className="text-xs text-gray-500">Must be at least 8 characters</p>
            </div>

            <div className="space-y-2">
              <Label>Confirm New Password</Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            {newPassword && confirmPassword && newPassword !== confirmPassword && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="size-4 text-red-600 mt-0.5" />
                <p className="text-sm text-red-800">Passwords do not match</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsChangePasswordOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleChangePassword} className={`bg-gradient-to-r ${gradientColor}`}>
              <Check className="size-4 mr-2" />
              Change Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}