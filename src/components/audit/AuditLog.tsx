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
  Shield,
  Activity,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Search,
  Download,
  Eye,
  Filter,
  Calendar,
  User,
  FileText
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';

interface User {
  id: string;
  role: string;
}

interface AuditLogProps {
  user: User;
}

interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  details: string;
  type: 'create' | 'update' | 'delete' | 'view' | 'override' | 'login';
  status: 'success' | 'failed';
  ipAddress?: string;
  reference?: string;
}

const AUDIT_DATA: AuditEntry[] = [
  { id: 'AUD-001', timestamp: '17/11/2024 10:30:15', user: 'Bilal Khan', action: 'Created Order', module: 'Orders', details: 'Order SO-2547 created for Zahid Traders', type: 'create', status: 'success', ipAddress: '192.168.1.101', reference: 'SO-2547' },
  { id: 'AUD-002', timestamp: '17/11/2024 10:25:42', user: 'Admin User', action: 'Negative Stock Override', module: 'Inventory', details: 'Approved negative stock for Sprite 1.5L', type: 'override', status: 'success', ipAddress: '192.168.1.100', reference: 'ADJ-001' },
  { id: 'AUD-003', timestamp: '17/11/2024 10:15:30', user: 'Ahmed Hassan', action: 'Generated Invoice', module: 'Invoicing', details: 'Invoice INV-8932 generated for SO-2547', type: 'create', status: 'success', ipAddress: '192.168.1.102', reference: 'INV-8932' },
  { id: 'AUD-004', timestamp: '17/11/2024 09:45:18', user: 'Fatima Ali', action: 'Recorded Payment', module: 'Accounts', details: 'Payment receipt RCP-5421 for PKR 30,345', type: 'create', status: 'success', ipAddress: '192.168.1.103', reference: 'RCP-5421' },
  { id: 'AUD-005', timestamp: '17/11/2024 09:30:22', user: 'Admin User', action: 'User Login', module: 'Authentication', details: 'Successful login from admin panel', type: 'login', status: 'success', ipAddress: '192.168.1.100' },
  { id: 'AUD-006', timestamp: '17/11/2024 09:15:45', user: 'Unknown', action: 'Failed Login Attempt', module: 'Authentication', details: 'Invalid credentials for username: admin123', type: 'login', status: 'failed', ipAddress: '192.168.1.150' },
  { id: 'AUD-007', timestamp: '16/11/2024 18:30:12', user: 'Ahmed Hassan', action: 'Updated Customer', module: 'Master Data', details: 'Credit limit increased for Zahid Traders', type: 'update', status: 'success', ipAddress: '192.168.1.102', reference: 'C-001' },
  { id: 'AUD-008', timestamp: '16/11/2024 16:45:33', user: 'Bilal Khan', action: 'Deleted Order', module: 'Orders', details: 'Order SO-2540 cancelled and deleted', type: 'delete', status: 'success', ipAddress: '192.168.1.101', reference: 'SO-2540' },
];

const TYPE_CONFIG = {
  create: { label: 'Create', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: CheckCircle },
  update: { label: 'Update', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: FileText },
  delete: { label: 'Delete', color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle },
  view: { label: 'View', color: 'bg-gray-100 text-gray-800 border-gray-200', icon: Eye },
  override: { label: 'Override', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: AlertTriangle },
  login: { label: 'Login', color: 'bg-purple-100 text-purple-800 border-purple-200', icon: Shield },
};

export function AuditLog({ user }: AuditLogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<AuditEntry | null>(null);

  const filteredAudit = AUDIT_DATA.filter(entry => {
    const matchesSearch = entry.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         entry.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         entry.details.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || entry.type === selectedType;
    const matchesModule = selectedModule === 'all' || entry.module === selectedModule;
    return matchesSearch && matchesType && matchesModule;
  });

  const stats = {
    total: AUDIT_DATA.length,
    today: AUDIT_DATA.filter(e => e.timestamp.startsWith('17/11/2024')).length,
    overrides: AUDIT_DATA.filter(e => e.type === 'override').length,
    failed: AUDIT_DATA.filter(e => e.status === 'failed').length,
  };

  const modules = [...new Set(AUDIT_DATA.map(e => e.module))];

  const handleViewDetails = (entry: AuditEntry) => {
    setSelectedEntry(entry);
    setIsDetailsDialogOpen(true);
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl tracking-tight">Audit Log & History</h1>
          <p className="text-muted-foreground mt-2">Track all system activities and user actions</p>
        </motion.div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11" onClick={() => toast.success('Exporting audit log...')}>
            <Download className="size-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" className="h-11">
            <Calendar className="size-4 mr-2" />
            Date Range
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="size-5" />
              <span className="text-sm opacity-90">Total Events</span>
            </div>
            <div className="text-3xl">{stats.total}</div>
            <div className="text-xs opacity-75 mt-1">All time</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Calendar className="size-4" />
              <span className="text-xs font-medium">Today</span>
            </div>
            <div className="text-3xl">{stats.today}</div>
            <div className="text-xs text-muted-foreground mt-1">Events</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <AlertTriangle className="size-4" />
              <span className="text-xs font-medium">Overrides</span>
            </div>
            <div className="text-3xl text-amber-600">{stats.overrides}</div>
            <div className="text-xs text-muted-foreground mt-1">Admin actions</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <XCircle className="size-4" />
              <span className="text-xs font-medium">Failed</span>
            </div>
            <div className="text-3xl text-red-600">{stats.failed}</div>
            <div className="text-xs text-muted-foreground mt-1">Attempts</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="shadow-lg border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Audit Trail</CardTitle>
              <CardDescription>Complete system activity log</CardDescription>
            </div>
            <div className="flex gap-2">
              <Select value={selectedModule} onValueChange={setSelectedModule}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Modules</SelectItem>
                  {modules.map(module => (
                    <SelectItem key={module} value={module}>{module}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {Object.entries(TYPE_CONFIG).map(([key, config]) => (
                    <SelectItem key={key} value={key}>{config.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input 
                  placeholder="Search..." 
                  className="pl-10 w-48 h-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Module</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAudit.map((entry, index) => (
                  <motion.tr
                    key={entry.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-secondary/50 transition-colors"
                  >
                    <TableCell className="text-sm text-muted-foreground font-mono">
                      {entry.timestamp}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="size-4 text-muted-foreground" />
                        <span className="font-medium">{entry.user}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={TYPE_CONFIG[entry.type].color}>
                        {TYPE_CONFIG[entry.type].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
                        {entry.module}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{entry.action}</TableCell>
                    <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                      {entry.details}
                    </TableCell>
                    <TableCell>
                      {entry.status === 'success' ? (
                        <CheckCircle className="size-4 text-emerald-600" />
                      ) : (
                        <XCircle className="size-4 text-red-600" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleViewDetails(entry)}
                      >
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

      {/* View Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Audit Entry Details</DialogTitle>
            <DialogDescription>Complete information for audit event {selectedEntry?.id}</DialogDescription>
          </DialogHeader>
          {selectedEntry && (
            <div className="space-y-4">
              <div className="p-4 bg-secondary rounded-lg space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-sm text-muted-foreground">Timestamp</span>
                  <span className="font-medium font-mono text-sm">{selectedEntry.timestamp}</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-sm text-muted-foreground">User</span>
                  <span className="font-medium">{selectedEntry.user}</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-sm text-muted-foreground">Type</span>
                  <Badge variant="outline" className={TYPE_CONFIG[selectedEntry.type].color}>
                    {TYPE_CONFIG[selectedEntry.type].label}
                  </Badge>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-sm text-muted-foreground">Module</span>
                  <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
                    {selectedEntry.module}
                  </Badge>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-sm text-muted-foreground">Action</span>
                  <span className="font-medium">{selectedEntry.action}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">Details</span>
                  <span className="text-sm">{selectedEntry.details}</span>
                </div>
                {selectedEntry.reference && (
                  <div className="flex justify-between items-start">
                    <span className="text-sm text-muted-foreground">Reference</span>
                    <Badge variant="outline" className="font-mono">{selectedEntry.reference}</Badge>
                  </div>
                )}
                {selectedEntry.ipAddress && (
                  <div className="flex justify-between items-start">
                    <span className="text-sm text-muted-foreground">IP Address</span>
                    <span className="font-mono text-sm">{selectedEntry.ipAddress}</span>
                  </div>
                )}
                <div className="flex justify-between items-start pt-2 border-t">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge variant="outline" className={selectedEntry.status === 'success' ? 
                    'bg-emerald-100 text-emerald-800 border-emerald-200' : 
                    'bg-red-100 text-red-800 border-red-200'
                  }>
                    {selectedEntry.status === 'success' ? 'Success' : 'Failed'}
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
