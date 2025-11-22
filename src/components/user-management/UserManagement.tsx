import { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import {
  Users,
  UserPlus,
  Shield,
  Key,
  Plus,
  Search,
  Download,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';

interface User {
  id: string;
  role: string;
}

interface UserManagementProps {
  user: User;
}

interface SystemUser {
  id: string;
  name: string;
  username: string;
  role: 'admin' | 'executive' | 'order_booker' | 'delivery_boy' | 'shopkeeper' | 'finance';
  companies: string[];
  routes?: string[];
  status: 'active' | 'inactive';
  lastLogin?: string;
  email?: string;
  phone?: string;
}

const INITIAL_USERS: SystemUser[] = [
  { id: 'U-001', name: 'Admin User', username: 'admin', role: 'admin', companies: ['Al Noor', 'Falak'], status: 'active', lastLogin: '17/11/2024 10:30', email: 'admin@alnoor.pk', phone: '0300-1234567' },
  { id: 'U-002', name: 'Bilal Khan', username: 'bilal.khan', role: 'order_booker', companies: ['Al Noor'], routes: ['RT-001', 'RT-002'], status: 'active', lastLogin: '17/11/2024 09:15', phone: '0321-9876543' },
  { id: 'U-003', name: 'Ali Raza', username: 'ali.raza', role: 'delivery_boy', companies: ['Al Noor'], routes: ['RT-001'], status: 'active', lastLogin: '17/11/2024 08:45', phone: '0333-5556677' },
  { id: 'U-004', name: 'Ahmed Hassan', username: 'ahmed.hassan', role: 'executive', companies: ['Al Noor', 'Falak'], status: 'active', lastLogin: '16/11/2024 18:30', email: 'ahmed@alnoor.pk', phone: '0345-1112233' },
  { id: 'U-005', name: 'Fatima Ali', username: 'fatima.ali', role: 'finance', companies: ['Al Noor', 'Falak'], status: 'active', lastLogin: '17/11/2024 11:00', email: 'finance@alnoor.pk', phone: '0322-4445566' },
];

const ROLE_CONFIG = {
  admin: { label: 'Admin', color: 'bg-red-100 text-red-800 border-red-200', icon: Shield },
  executive: { label: 'Executive', color: 'bg-purple-100 text-purple-800 border-purple-200', icon: Users },
  order_booker: { label: 'Order Booker', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Users },
  delivery_boy: { label: 'Delivery Boy', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: Users },
  shopkeeper: { label: 'Shopkeeper', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: Users },
  finance: { label: 'Finance', color: 'bg-indigo-100 text-indigo-800 border-indigo-200', icon: Users },
};

export function UserManagement({ user }: UserManagementProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<SystemUser[]>(INITIAL_USERS);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isResetPasswordDialogOpen, setIsResetPasswordDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: users.length,
    active: users.filter(u => u.status === 'active').length,
    inactive: users.filter(u => u.status === 'inactive').length,
    admins: users.filter(u => u.role === 'admin').length,
  };

  const handleCreateUser = () => {
    setIsCreateDialogOpen(true);
  };

  const handleEditUser = (user: SystemUser) => {
    setSelectedUser(user);
    setIsEditDialogOpen(true);
  };

  const handleResetPassword = (user: SystemUser) => {
    setSelectedUser(user);
    setIsResetPasswordDialogOpen(true);
  };

  const handleDeleteUser = (id: string) => {
    setUsers(users.filter(u => u.id !== id));
    toast.success('User deleted successfully!');
  };

  const handleToggleStatus = (id: string) => {
    setUsers(users.map(u =>
      u.id === id ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u
    ));
    toast.success('User status updated!');
  };

  const confirmCreate = () => {
    toast.success('User created successfully!');
    setIsCreateDialogOpen(false);
  };

  const confirmEdit = () => {
    toast.success('User updated successfully!');
    setIsEditDialogOpen(false);
  };

  const confirmResetPassword = () => {
    toast.success('Password reset successfully!');
    setIsResetPasswordDialogOpen(false);
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl tracking-tight">User Management</h1>
          <p className="text-muted-foreground mt-2">Manage system users, roles, and permissions</p>
        </motion.div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11" onClick={() => toast.success('Exporting user data...')}>
            <Download className="size-4 mr-2" />
            Export
          </Button>
          <Button 
            className="h-11 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/30"
            onClick={handleCreateUser}
          >
            <UserPlus className="size-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Users className="size-5" />
              <span className="text-sm opacity-90">Total Users</span>
            </div>
            <div className="text-3xl">{stats.total}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <CheckCircle className="size-4" />
              <span className="text-xs font-medium">Active</span>
            </div>
            <div className="text-3xl text-emerald-600">{stats.active}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <XCircle className="size-4" />
              <span className="text-xs font-medium">Inactive</span>
            </div>
            <div className="text-3xl">{stats.inactive}</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Shield className="size-4" />
              <span className="text-xs font-medium">Admins</span>
            </div>
            <div className="text-3xl">{stats.admins}</div>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card className="shadow-lg border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>System Users</CardTitle>
              <CardDescription>All registered users and their access levels</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                placeholder="Search users..." 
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
                  <TableHead>User ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Companies</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((usr, index) => (
                  <motion.tr
                    key={usr.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-secondary/50 transition-colors"
                  >
                    <TableCell>
                      <Badge variant="outline" className="font-mono">{usr.id}</Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{usr.name}</div>
                        {usr.email && <div className="text-xs text-muted-foreground">{usr.email}</div>}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{usr.username}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={ROLE_CONFIG[usr.role].color}>
                        {ROLE_CONFIG[usr.role].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {usr.companies.map((company, idx) => (
                        <Badge key={idx} variant="outline" className="mr-1 mb-1 bg-indigo-50 text-indigo-700 border-indigo-200">
                          {company}
                        </Badge>
                      ))}
                      {usr.routes && usr.routes.length > 0 && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Routes: {usr.routes.join(', ')}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{usr.lastLogin || 'Never'}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={usr.status === 'active' ? 
                        'bg-emerald-100 text-emerald-800 border-emerald-200' : 
                        'bg-red-100 text-red-800 border-red-200'
                      }>
                        {usr.status === 'active' ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleEditUser(usr)}
                        >
                          <Edit className="size-3 mr-1" />
                          Edit
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleResetPassword(usr)}
                        >
                          <Key className="size-3 mr-1" />
                          Reset
                        </Button>
                        {usr.status === 'active' ? (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="text-amber-600 hover:bg-amber-50"
                            onClick={() => handleToggleStatus(usr.id)}
                          >
                            Deactivate
                          </Button>
                        ) : (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="text-emerald-600 hover:bg-emerald-50"
                            onClick={() => handleToggleStatus(usr.id)}
                          >
                            Activate
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create User Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New User</DialogTitle>
            <DialogDescription>Add a new system user with specific role and permissions</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input placeholder="Enter full name" />
              </div>
              <div className="space-y-2">
                <Label>Username</Label>
                <Input placeholder="Enter username" />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" placeholder="user@example.com" />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input placeholder="03XX-XXXXXXX" />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="executive">Executive</SelectItem>
                    <SelectItem value="order_booker">Order Booker</SelectItem>
                    <SelectItem value="delivery_boy">Delivery Boy</SelectItem>
                    <SelectItem value="shopkeeper">Shopkeeper</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Company Access</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select companies" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="al_noor">Al Noor Traders</SelectItem>
                    <SelectItem value="falak">Falak Traders</SelectItem>
                    <SelectItem value="both">Both Companies</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 col-span-2">
                <Label>Password</Label>
                <div className="relative">
                  <Input 
                    type={showPassword ? 'text' : 'password'} 
                    placeholder="Enter password" 
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-10 w-10"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </Button>
                </div>
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600" onClick={confirmCreate}>
                Create User
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit User - {selectedUser?.name}</DialogTitle>
            <DialogDescription>Update user information and permissions</DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input defaultValue={selectedUser.name} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" defaultValue={selectedUser.email} />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input defaultValue={selectedUser.phone} />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select defaultValue={selectedUser.role}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="executive">Executive</SelectItem>
                      <SelectItem value="order_booker">Order Booker</SelectItem>
                      <SelectItem value="delivery_boy">Delivery Boy</SelectItem>
                      <SelectItem value="shopkeeper">Shopkeeper</SelectItem>
                      <SelectItem value="finance">Finance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600" onClick={confirmEdit}>
                  Update User
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={isResetPasswordDialogOpen} onOpenChange={setIsResetPasswordDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Password - {selectedUser?.name}</DialogTitle>
            <DialogDescription>Set a new password for this user</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>New Password</Label>
              <div className="relative">
                <Input 
                  type={showPassword ? 'text' : 'password'} 
                  placeholder="Enter new password" 
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-10 w-10"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Confirm Password</Label>
              <Input 
                type={showPassword ? 'text' : 'password'} 
                placeholder="Confirm new password" 
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setIsResetPasswordDialogOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600" onClick={confirmResetPassword}>
                <Key className="size-4 mr-2" />
                Reset Password
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
