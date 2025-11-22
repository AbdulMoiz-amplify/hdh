import { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import {
  BarChart3,
  FileText,
  TrendingUp,
  Download,
  Calendar,
  Filter,
  Eye,
  Printer,
  Share2,
  DollarSign,
  Package,
  Users,
  Truck,
  PieChart
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface User {
  id: string;
  role: string;
}

interface ReportsProps {
  user: User;
  company: Company;
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: 'sales' | 'inventory' | 'financial' | 'operations';
  icon: any;
  color: string;
}

const REPORT_TEMPLATES: ReportTemplate[] = [
  { id: 'sales-summary', name: 'Sales Summary Report', description: 'Daily, weekly, monthly sales overview', category: 'sales', icon: TrendingUp, color: 'indigo' },
  { id: 'sales-by-route', name: 'Sales by Route', description: 'Performance analysis per route', category: 'sales', icon: Truck, color: 'purple' },
  { id: 'customer-sales', name: 'Customer Sales Analysis', description: 'Top customers and sales patterns', category: 'sales', icon: Users, color: 'blue' },
  { id: 'product-performance', name: 'Product Performance', description: 'Best and worst selling products', category: 'sales', icon: Package, color: 'emerald' },
  
  { id: 'stock-report', name: 'Stock Status Report', description: 'Current inventory levels', category: 'inventory', icon: Package, color: 'amber' },
  { id: 'stock-movement', name: 'Stock Movement Report', description: 'Inward and outward movements', category: 'inventory', icon: TrendingUp, color: 'orange' },
  { id: 'reorder-report', name: 'Reorder Level Report', description: 'Products below minimum level', category: 'inventory', icon: Package, color: 'red' },
  
  { id: 'aging-report', name: 'Accounts Receivable Aging', description: 'Customer outstanding balances', category: 'financial', icon: DollarSign, color: 'green' },
  { id: 'profit-loss', name: 'Profit & Loss Statement', description: 'Revenue and expense analysis', category: 'financial', icon: BarChart3, color: 'teal' },
  { id: 'cash-flow', name: 'Cash Flow Report', description: 'Cash inflows and outflows', category: 'financial', icon: DollarSign, color: 'cyan' },
  
  { id: 'delivery-performance', name: 'Delivery Performance', description: 'On-time delivery metrics', category: 'operations', icon: Truck, color: 'violet' },
  { id: 'order-fulfillment', name: 'Order Fulfillment Report', description: 'Order completion rates', category: 'operations', icon: FileText, color: 'pink' },
];

const RECENT_REPORTS = [
  { name: 'Sales Summary - November 2024', date: '17/11/2024', type: 'Sales', size: '245 KB' },
  { name: 'Aging Report - As of 17/11/2024', date: '17/11/2024', type: 'Financial', size: '128 KB' },
  { name: 'Stock Status - All Warehouses', date: '16/11/2024', type: 'Inventory', size: '198 KB' },
  { name: 'Delivery Performance - Week 46', date: '15/11/2024', type: 'Operations', size: '156 KB' },
];

export function Reports({ user, company }: ReportsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ReportTemplate | null>(null);

  const filteredReports = REPORT_TEMPLATES.filter(report =>
    selectedCategory === 'all' || report.category === selectedCategory
  );

  const handleGenerateReport = (report: ReportTemplate) => {
    setSelectedReport(report);
    setIsGenerateDialogOpen(true);
  };

  const confirmGenerate = () => {
    toast.success(`Generating ${selectedReport?.name}...`);
    setTimeout(() => {
      toast.success('Report generated successfully!');
    }, 1500);
    setIsGenerateDialogOpen(false);
  };

  const handleDownloadReport = (reportName: string) => {
    toast.success(`Downloading ${reportName}...`);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'sales': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'inventory': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'financial': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'operations': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-2">Generate and view business intelligence reports</p>
        </motion.div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11">
            <Calendar className="size-4 mr-2" />
            Date Range
          </Button>
          <Button variant="outline" className="h-11">
            <Filter className="size-4 mr-2" />
            Filter
          </Button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2">
        {['all', 'sales', 'inventory', 'financial', 'operations'].map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory(category)}
            className={selectedCategory === category ? 'bg-primary shadow-lg shadow-primary/25' : ''}
          >
            {category === 'all' ? 'All Reports' : category.charAt(0).toUpperCase() + category.slice(1)}
          </Button>
        ))}
      </div>

      {/* Report Templates */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Report Templates</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReports.map((report, index) => (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="border-border/50 hover:shadow-lg transition-all cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className={`size-12 bg-${report.color}-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <report.icon className={`size-6 text-${report.color}-600`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium mb-1">{report.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{report.description}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={getCategoryColor(report.category)}>
                          {report.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleGenerateReport(report)}
                    >
                      <Eye className="size-3 mr-1" />
                      Generate
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => toast.success('Opening preview...')}>
                      <Eye className="size-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Recent Reports */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Recent Reports</h2>
          <Button variant="outline" size="sm">View All</Button>
        </div>
        <Card className="shadow-lg border-border/50">
          <CardContent className="pt-6">
            <div className="space-y-3">
              {RECENT_REPORTS.map((report, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-secondary rounded-xl hover:bg-secondary/80 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className="size-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <FileText className="size-5 text-indigo-600" />
                    </div>
                    <div>
                      <h4 className="font-medium">{report.name}</h4>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                        <span>{report.date}</span>
                        <span>•</span>
                        <Badge variant="outline" className="text-xs">{report.type}</Badge>
                        <span>•</span>
                        <span>{report.size}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm" onClick={() => handleDownloadReport(report.name)}>
                      <Download className="size-4 mr-1" />
                      Download
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Printer className="size-4 mr-1" />
                      Print
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Share2 className="size-4 mr-1" />
                      Share
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="size-5" />
              <span className="text-sm opacity-90">Reports Generated</span>
            </div>
            <div className="text-3xl">48</div>
            <div className="text-xs opacity-75 mt-1">This month</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Download className="size-4" />
              <span className="text-xs font-medium">Downloads</span>
            </div>
            <div className="text-3xl">124</div>
            <div className="text-xs text-muted-foreground mt-1">This month</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Share2 className="size-4" />
              <span className="text-xs font-medium">Shared</span>
            </div>
            <div className="text-3xl">32</div>
            <div className="text-xs text-muted-foreground mt-1">This month</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg hover:shadow-xl transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <FileText className="size-4" />
              <span className="text-xs font-medium">Scheduled</span>
            </div>
            <div className="text-3xl">8</div>
            <div className="text-xs text-muted-foreground mt-1">Auto-generated</div>
          </CardContent>
        </Card>
      </div>

      {/* Generate Report Dialog */}
      <Dialog open={isGenerateDialogOpen} onOpenChange={setIsGenerateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Generate Report - {selectedReport?.name}</DialogTitle>
            <DialogDescription>Configure report parameters</DialogDescription>
          </DialogHeader>
          {selectedReport && (
            <div className="space-y-4">
              <div className="p-4 bg-secondary rounded-lg">
                <p className="text-sm text-muted-foreground">{selectedReport.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date Range</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="yesterday">Yesterday</SelectItem>
                      <SelectItem value="this_week">This Week</SelectItem>
                      <SelectItem value="last_week">Last Week</SelectItem>
                      <SelectItem value="this_month">This Month</SelectItem>
                      <SelectItem value="last_month">Last Month</SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Company</Label>
                  <Select defaultValue={company}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="al_noor">Al Noor Traders</SelectItem>
                      <SelectItem value="falak">Falak Traders</SelectItem>
                      <SelectItem value="both">Both Companies</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {selectedReport.category === 'sales' && (
                  <div className="space-y-2">
                    <Label>Route (Optional)</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="All routes" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Routes</SelectItem>
                        <SelectItem value="RT-001">RT-001</SelectItem>
                        <SelectItem value="RT-002">RT-002</SelectItem>
                        <SelectItem value="RT-003">RT-003</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Format</Label>
                  <Select defaultValue="pdf">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="excel">Excel</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setIsGenerateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    toast.success('Report scheduled!');
                    setIsGenerateDialogOpen(false);
                  }}
                >
                  <Calendar className="size-4 mr-2" />
                  Schedule
                </Button>
                <Button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600" onClick={confirmGenerate}>
                  <FileText className="size-4 mr-2" />
                  Generate Now
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
