import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { 
  BookOpen, Star, Clock, TrendingUp, Package, Plus, 
  Search, Filter, ShoppingCart, Zap, Copy, Edit, Trash2
} from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  OrderTemplate, 
  defaultTemplates, 
  findTemplates, 
  getMostUsedTemplates,
  getRecentTemplates
} from '../../lib/order-templates';
import { toast } from 'sonner@2.0.3';

type Company = 'al_noor' | 'falak';

interface OrderTemplatesProps {
  company: Company;
  onUseTemplate: (template: OrderTemplate) => void;
}

export function OrderTemplates({ company, onUseTemplate }: OrderTemplatesProps) {
  const [templates] = useState<OrderTemplate[]>(defaultTemplates);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<OrderTemplate | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  // Filter templates
  const filteredTemplates = findTemplates(templates, {
    company,
    favorite: showFavoritesOnly ? true : undefined,
    search: searchQuery
  });

  const mostUsed = getMostUsedTemplates(filteredTemplates, 3);
  const favorites = filteredTemplates.filter(t => t.favorite);

  const handleUseTemplate = (template: OrderTemplate) => {
    onUseTemplate(template);
    toast.success(`Template "${template.name}" loaded!`, {
      description: `${template.items.length} items added to order`
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="size-6 text-indigo-600" />
            Order Templates
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Save time with pre-configured order templates
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4 mr-2" />
              Create Template
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Template</DialogTitle>
              <DialogDescription>
                Save your current order as a reusable template
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="templateName">Template Name</Label>
                <Input id="templateName" placeholder="e.g., Monthly Grocery Order" />
              </div>
              <div>
                <Label htmlFor="templateDesc">Description (Optional)</Label>
                <Textarea id="templateDesc" placeholder="Brief description of this template" />
              </div>
              <div className="flex gap-2">
                <Button className="flex-1">Save Template</Button>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancel</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search & Filters */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search templates by name, description, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button
          variant={showFavoritesOnly ? 'default' : 'outline'}
          onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
        >
          <Star className={`size-4 mr-2 ${showFavoritesOnly ? 'fill-current' : ''}`} />
          Favorites
        </Button>
      </div>

      {/* Quick Access */}
      {favorites.length > 0 && !searchQuery && (
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Star className="size-4 text-amber-500 fill-current" />
            Favorite Templates
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {favorites.map((template, index) => (
              <motion.div
                key={template.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="border-2 border-amber-200 hover:border-amber-400 transition-all cursor-pointer hover:shadow-lg">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-3">
                      <Star className="size-5 text-amber-500 fill-current" />
                      <Badge variant="outline" className="text-xs">
                        {template.items.length} items
                      </Badge>
                    </div>
                    <h4 className="font-semibold mb-1">{template.name}</h4>
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                      {template.description}
                    </p>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-bold text-indigo-600">
                        PKR {template.totalAmount.toLocaleString()}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {template.priceGroup}
                      </Badge>
                    </div>
                    <Button 
                      className="w-full" 
                      size="sm"
                      onClick={() => handleUseTemplate(template)}
                    >
                      <ShoppingCart className="size-3 mr-2" />
                      Use Template
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* All Templates */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <BookOpen className="size-4" />
            {showFavoritesOnly ? 'Favorite Templates' : 'All Templates'} ({filteredTemplates.length})
          </h3>
        </div>

        {filteredTemplates.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="size-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground">
                {searchQuery ? 'No templates match your search' : 'No templates available'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredTemplates.map((template, index) => (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.03 }}
                  layout
                >
                  <Card className="hover:shadow-md transition-all">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-base flex items-center gap-2">
                            {template.name}
                            {template.favorite && (
                              <Star className="size-4 text-amber-500 fill-current" />
                            )}
                          </CardTitle>
                          <CardDescription className="mt-1 line-clamp-2">
                            {template.description || 'No description'}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        {template.tags.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </CardHeader>
                    <CardContent>
                      {/* Items Preview */}
                      <div className="space-y-2 mb-4">
                        <p className="text-xs font-semibold text-muted-foreground">
                          Items ({template.items.length}):
                        </p>
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          {template.items.map(item => (
                            <div 
                              key={item.productId}
                              className="flex items-center justify-between text-xs p-2 rounded bg-slate-50"
                            >
                              <span className="flex-1 truncate">{item.productName}</span>
                              <span className="font-medium ml-2">
                                {item.quantity} {item.unit}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="p-2 rounded-lg bg-indigo-50">
                          <p className="text-xs text-muted-foreground">Total Amount</p>
                          <p className="font-bold text-indigo-600">
                            PKR {template.totalAmount.toLocaleString()}
                          </p>
                        </div>
                        <div className="p-2 rounded-lg bg-purple-50">
                          <p className="text-xs text-muted-foreground">Price Group</p>
                          <p className="font-bold text-purple-600 capitalize">
                            {template.priceGroup}
                          </p>
                        </div>
                      </div>

                      {/* Usage Info */}
                      {template.useCount > 0 && (
                        <div className="flex items-center gap-3 mb-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <TrendingUp className="size-3" />
                            Used {template.useCount}x
                          </div>
                          {template.lastUsed && (
                            <div className="flex items-center gap-1">
                              <Clock className="size-3" />
                              Last: {template.lastUsed}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button 
                          className="flex-1"
                          onClick={() => handleUseTemplate(template)}
                        >
                          <ShoppingCart className="size-4 mr-2" />
                          Use Template
                        </Button>
                        <Button variant="outline" size="icon">
                          <Copy className="size-4" />
                        </Button>
                        <Button variant="outline" size="icon">
                          <Edit className="size-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Template Details Dialog */}
      {selectedTemplate && (
        <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {selectedTemplate.name}
                {selectedTemplate.favorite && (
                  <Star className="size-5 text-amber-500 fill-current" />
                )}
              </DialogTitle>
              <DialogDescription>{selectedTemplate.description}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {/* Full item list */}
              <div>
                <h4 className="font-semibold mb-3">Items ({selectedTemplate.items.length})</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {selectedTemplate.items.map(item => (
                    <div 
                      key={item.productId}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">{item.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          {item.quantity} {item.unit} × PKR {item.price}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          = PKR {item.total.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  className="flex-1"
                  onClick={() => {
                    handleUseTemplate(selectedTemplate);
                    setSelectedTemplate(null);
                  }}
                >
                  Use This Template
                </Button>
                <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
