import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { 
  CheckSquare, Square, Trash2, Edit, Download, 
  Upload, Copy, Archive, Send, X, MoreHorizontal,
  FileText, Mail, Printer
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '../ui/dropdown-menu';

export interface BulkAction {
  id: string;
  label: string;
  icon: React.ElementType;
  variant?: 'default' | 'destructive' | 'secondary';
  onAction: (selectedIds: string[]) => void;
}

interface BulkActionsProps {
  selectedIds: string[];
  totalItems: number;
  onSelectAll: () => void;
  onClearSelection: () => void;
  actions?: BulkAction[];
  position?: 'top' | 'bottom' | 'sticky';
}

const DEFAULT_ACTIONS: BulkAction[] = [
  {
    id: 'delete',
    label: 'Delete',
    icon: Trash2,
    variant: 'destructive',
    onAction: (ids) => console.log('Delete:', ids)
  },
  {
    id: 'export',
    label: 'Export',
    icon: Download,
    onAction: (ids) => console.log('Export:', ids)
  },
  {
    id: 'archive',
    label: 'Archive',
    icon: Archive,
    onAction: (ids) => console.log('Archive:', ids)
  }
];

export function BulkActions({
  selectedIds,
  totalItems,
  onSelectAll,
  onClearSelection,
  actions = DEFAULT_ACTIONS,
  position = 'sticky'
}: BulkActionsProps) {
  const selectedCount = selectedIds.length;
  const isAllSelected = selectedCount === totalItems && totalItems > 0;
  const isVisible = selectedCount > 0;

  const positionClass = 
    position === 'sticky' ? 'sticky top-0 z-30' :
    position === 'top' ? 'mb-4' :
    'mt-4';

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={positionClass}
        >
          <Card className="bg-indigo-50 border-indigo-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                {/* Selection info */}
                <div className="flex items-center gap-4">
                  <button
                    onClick={isAllSelected ? onClearSelection : onSelectAll}
                    className="flex items-center gap-2 hover:bg-indigo-100 px-3 py-2 rounded-lg transition-colors"
                  >
                    {isAllSelected ? (
                      <CheckSquare className="size-5 text-indigo-600" />
                    ) : (
                      <Square className="size-5 text-indigo-600" />
                    )}
                    <span className="font-medium text-indigo-900">
                      {isAllSelected ? 'Deselect All' : 'Select All'}
                    </span>
                  </button>

                  <Badge variant="secondary" className="bg-indigo-200 text-indigo-900 text-base px-3 py-1">
                    {selectedCount} selected
                  </Badge>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClearSelection}
                    className="text-indigo-700 hover:text-indigo-900 hover:bg-indigo-100"
                  >
                    <X className="size-4 mr-2" />
                    Clear
                  </Button>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {/* Primary actions (first 3) */}
                  {actions.slice(0, 3).map((action) => {
                    const Icon = action.icon;
                    return (
                      <Button
                        key={action.id}
                        variant={action.variant || 'secondary'}
                        size="sm"
                        onClick={() => action.onAction(selectedIds)}
                        className="h-9"
                      >
                        <Icon className="size-4 mr-2" />
                        {action.label}
                      </Button>
                    );
                  })}

                  {/* More actions dropdown */}
                  {actions.length > 3 && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="secondary" size="sm" className="h-9">
                          <MoreHorizontal className="size-4 mr-2" />
                          More
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {actions.slice(3).map((action) => {
                          const Icon = action.icon;
                          return (
                            <DropdownMenuItem
                              key={action.id}
                              onClick={() => action.onAction(selectedIds)}
                              className={action.variant === 'destructive' ? 'text-red-600' : ''}
                            >
                              <Icon className="size-4 mr-2" />
                              {action.label}
                            </DropdownMenuItem>
                          );
                        })}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Selectable row wrapper
 */
interface SelectableRowProps {
  id: string;
  isSelected: boolean;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}

export function SelectableRow({ id, isSelected, onToggle, children }: SelectableRowProps) {
  return (
    <div
      className={`relative transition-colors ${
        isSelected ? 'bg-indigo-50 border-indigo-200' : ''
      }`}
    >
      <div className="absolute left-2 top-1/2 -translate-y-1/2 z-10">
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => onToggle(id)}
        />
      </div>
      <div className="pl-10">
        {children}
      </div>
    </div>
  );
}

/**
 * Hook for managing bulk selection
 */
export function useBulkSelection(items: any[]) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleSelection = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id)
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedIds(items.map(item => item.id));
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  const isSelected = (id: string) => selectedIds.includes(id);

  return {
    selectedIds,
    toggleSelection,
    selectAll,
    clearSelection,
    isSelected,
    selectedCount: selectedIds.length,
    isAllSelected: selectedIds.length === items.length && items.length > 0
  };
}

/**
 * Pre-configured bulk actions for common operations
 */
export const BULK_ACTION_PRESETS = {
  orders: (): BulkAction[] => [
    {
      id: 'delete',
      label: 'Delete',
      icon: Trash2,
      variant: 'destructive',
      onAction: (ids) => console.log('Delete orders:', ids)
    },
    {
      id: 'export',
      label: 'Export CSV',
      icon: Download,
      onAction: (ids) => console.log('Export orders:', ids)
    },
    {
      id: 'print',
      label: 'Print',
      icon: Printer,
      onAction: (ids) => console.log('Print orders:', ids)
    },
    {
      id: 'send',
      label: 'Send to Email',
      icon: Mail,
      onAction: (ids) => console.log('Email orders:', ids)
    },
    {
      id: 'invoice',
      label: 'Generate Invoices',
      icon: FileText,
      onAction: (ids) => console.log('Generate invoices:', ids)
    }
  ],

  products: (): BulkAction[] => [
    {
      id: 'delete',
      label: 'Delete',
      icon: Trash2,
      variant: 'destructive',
      onAction: (ids) => console.log('Delete products:', ids)
    },
    {
      id: 'edit',
      label: 'Bulk Edit',
      icon: Edit,
      onAction: (ids) => console.log('Edit products:', ids)
    },
    {
      id: 'duplicate',
      label: 'Duplicate',
      icon: Copy,
      onAction: (ids) => console.log('Duplicate products:', ids)
    },
    {
      id: 'export',
      label: 'Export',
      icon: Download,
      onAction: (ids) => console.log('Export products:', ids)
    },
    {
      id: 'archive',
      label: 'Archive',
      icon: Archive,
      onAction: (ids) => console.log('Archive products:', ids)
    }
  ],

  customers: (): BulkAction[] => [
    {
      id: 'delete',
      label: 'Delete',
      icon: Trash2,
      variant: 'destructive',
      onAction: (ids) => console.log('Delete customers:', ids)
    },
    {
      id: 'export',
      label: 'Export',
      icon: Download,
      onAction: (ids) => console.log('Export customers:', ids)
    },
    {
      id: 'email',
      label: 'Send Email',
      icon: Mail,
      onAction: (ids) => console.log('Email customers:', ids)
    },
    {
      id: 'send',
      label: 'Send SMS',
      icon: Send,
      onAction: (ids) => console.log('SMS customers:', ids)
    }
  ]
};
