import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  ArrowUpDown, ArrowUp, ArrowDown, X, 
  TrendingUp, Calendar, DollarSign, Hash
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SortConfig } from '../../lib/search-engine';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '../ui/dropdown-menu';

interface SmartSortProps {
  currentSort: SortConfig | SortConfig[] | null;
  onSortChange: (sort: SortConfig | SortConfig[] | null) => void;
  availableFields: { key: string; label: string; type?: 'text' | 'number' | 'date' }[];
  multiSort?: boolean;
}

export function SmartSort({
  currentSort,
  onSortChange,
  availableFields,
  multiSort = false
}: SmartSortProps) {
  const sortArray = currentSort 
    ? (Array.isArray(currentSort) ? currentSort : [currentSort])
    : [];

  const activeSorts = sortArray.filter(s => s !== null);
  const hasSorts = activeSorts.length > 0;

  const getSortForField = (field: string): 'asc' | 'desc' | null => {
    const sort = sortArray.find(s => s.field === field);
    return sort?.direction || null;
  };

  const handleFieldSort = (field: string) => {
    const currentDirection = getSortForField(field);

    if (multiSort) {
      if (!currentDirection) {
        // Add new sort
        const newSort = [...sortArray, { field, direction: 'asc' as const }];
        onSortChange(newSort);
      } else if (currentDirection === 'asc') {
        // Toggle to desc
        const newSort = sortArray.map(s =>
          s.field === field ? { ...s, direction: 'desc' as const } : s
        );
        onSortChange(newSort);
      } else {
        // Remove sort
        const newSort = sortArray.filter(s => s.field !== field);
        onSortChange(newSort.length > 0 ? newSort : null);
      }
    } else {
      if (!currentDirection) {
        onSortChange({ field, direction: 'asc' });
      } else if (currentDirection === 'asc') {
        onSortChange({ field, direction: 'desc' });
      } else {
        onSortChange(null);
      }
    }
  };

  const clearSort = () => {
    onSortChange(null);
  };

  const getFieldIcon = (type?: string) => {
    switch (type) {
      case 'number': return DollarSign;
      case 'date': return Calendar;
      default: return Hash;
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Sort dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <ArrowUpDown className="size-4 mr-2" />
            Sort
            {hasSorts && (
              <Badge variant="secondary" className="ml-2 bg-indigo-100 text-indigo-700">
                {activeSorts.length}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Sort By</DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          {availableFields.map((field) => {
            const sortDirection = getSortForField(field.key);
            const FieldIcon = getFieldIcon(field.type);
            const sortIndex = sortArray.findIndex(s => s.field === field.key);

            return (
              <DropdownMenuItem
                key={field.key}
                onClick={() => handleFieldSort(field.key)}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <FieldIcon className="size-4 text-muted-foreground" />
                  <span>{field.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {multiSort && sortDirection && (
                    <Badge variant="secondary" className="size-5 flex items-center justify-center p-0 text-xs">
                      {sortIndex + 1}
                    </Badge>
                  )}
                  {sortDirection === 'asc' && (
                    <ArrowUp className="size-4 text-indigo-600" />
                  )}
                  {sortDirection === 'desc' && (
                    <ArrowDown className="size-4 text-indigo-600" />
                  )}
                </div>
              </DropdownMenuItem>
            );
          })}

          {hasSorts && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={clearSort} className="text-red-600">
                <X className="size-4 mr-2" />
                Clear Sort
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Active sort indicators */}
      <AnimatePresence>
        {activeSorts.map((sort, index) => {
          const field = availableFields.find(f => f.key === sort.field);
          if (!field) return null;

          return (
            <motion.div
              key={sort.field}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <Badge
                variant="secondary"
                className="bg-indigo-100 text-indigo-700 pl-2 pr-1 py-1"
              >
                {multiSort && activeSorts.length > 1 && (
                  <span className="mr-1 size-4 flex items-center justify-center bg-indigo-200 rounded-full text-xs">
                    {index + 1}
                  </span>
                )}
                <span className="mr-2">{field.label}</span>
                {sort.direction === 'asc' ? (
                  <ArrowUp className="size-3 mr-1" />
                ) : (
                  <ArrowDown className="size-3 mr-1" />
                )}
                <button
                  onClick={() => handleFieldSort(sort.field)}
                  className="hover:bg-indigo-200 rounded p-0.5 transition-colors"
                >
                  <X className="size-3" />
                </button>
              </Badge>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/**
 * Sortable table header component
 */
interface SortableHeaderProps {
  field: string;
  label: string;
  currentSort: SortConfig | SortConfig[] | null;
  onSort: (field: string) => void;
  align?: 'left' | 'center' | 'right';
}

export function SortableHeader({
  field,
  label,
  currentSort,
  onSort,
  align = 'left'
}: SortableHeaderProps) {
  const sortArray = currentSort 
    ? (Array.isArray(currentSort) ? currentSort : [currentSort])
    : [];

  const sort = sortArray.find(s => s.field === field);
  const direction = sort?.direction;

  const alignClass = 
    align === 'center' ? 'justify-center' :
    align === 'right' ? 'justify-end' :
    'justify-start';

  return (
    <button
      onClick={() => onSort(field)}
      className={`flex items-center gap-2 ${alignClass} hover:bg-slate-100 px-3 py-2 rounded transition-colors w-full`}
    >
      <span className="font-medium">{label}</span>
      <div className="flex flex-col gap-0.5">
        <ArrowUp 
          className={`size-3 ${
            direction === 'asc' ? 'text-indigo-600' : 'text-slate-300'
          }`} 
        />
        <ArrowDown 
          className={`size-3 -mt-1 ${
            direction === 'desc' ? 'text-indigo-600' : 'text-slate-300'
          }`} 
        />
      </div>
    </button>
  );
}
