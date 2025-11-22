import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Label } from '../ui/label';
import { 
  Search, X, Filter, SlidersHorizontal, Sparkles, 
  Clock, TrendingUp, Calendar, Tag, ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { FilterConfig, FILTER_PRESETS } from '../../lib/search-engine';

interface AdvancedSearchProps {
  value: string;
  onChange: (value: string) => void;
  onFilter?: (filters: FilterConfig[]) => void;
  placeholder?: string;
  filters?: FilterConfig[];
  showPresets?: boolean;
  recentSearches?: string[];
  suggestions?: string[];
}

export function AdvancedSearch({
  value,
  onChange,
  onFilter,
  placeholder = 'Search...',
  filters = [],
  showPresets = true,
  recentSearches = [],
  suggestions = []
}: AdvancedSearchProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const hasActiveFilters = filters.length > 0;
  const showDropdown = isFocused && (recentSearches.length > 0 || suggestions.length > 0);

  const handleClear = () => {
    onChange('');
    onFilter?.([]);
  };

  const handlePresetFilter = (preset: keyof typeof FILTER_PRESETS) => {
    const filter = FILTER_PRESETS[preset]();
    onFilter?.([...filters, filter]);
  };

  return (
    <div className="relative">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground pointer-events-none" />
        
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          placeholder={placeholder}
          className="pl-10 pr-32 h-12 text-base"
        />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {/* Active filters badge */}
          {hasActiveFilters && (
            <Badge variant="secondary" className="bg-indigo-100 text-indigo-700">
              {filters.length} filter{filters.length > 1 ? 's' : ''}
            </Badge>
          )}

          {/* Clear button */}
          {(value || hasActiveFilters) && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClear}
              className="size-8"
            >
              <X className="size-4" />
            </Button>
          )}

          {/* Filters toggle */}
          <Button
            variant={showFilters ? 'default' : 'ghost'}
            size="icon"
            onClick={() => setShowFilters(!showFilters)}
            className="size-8"
          >
            <SlidersHorizontal className="size-4" />
          </Button>
        </div>
      </div>

      {/* Search dropdown */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 z-50"
          >
            <Card>
              <CardContent className="p-2">
                {/* Recent searches */}
                {recentSearches.length > 0 && (
                  <div className="mb-2">
                    <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
                      <Clock className="size-4" />
                      <span>Recent Searches</span>
                    </div>
                    {recentSearches.map((search, index) => (
                      <button
                        key={index}
                        onClick={() => onChange(search)}
                        className="w-full text-left px-3 py-2 hover:bg-slate-100 rounded-md transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm">{search}</span>
                          <Search className="size-4 text-muted-foreground" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Suggestions */}
                {suggestions.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
                      <Sparkles className="size-4" />
                      <span>Suggestions</span>
                    </div>
                    {suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => onChange(suggestion)}
                        className="w-full text-left px-3 py-2 hover:bg-slate-100 rounded-md transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm">{suggestion}</span>
                          <TrendingUp className="size-4 text-muted-foreground" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4"
          >
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">Filters</CardTitle>
                    <CardDescription>Refine your search results</CardDescription>
                  </div>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onFilter?.([])}
                    >
                      Clear All
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {/* Quick filter presets */}
                {showPresets && (
                  <div className="mb-4">
                    <Label className="text-xs text-muted-foreground mb-2 block">
                      Quick Filters
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePresetFilter('today')}
                        className="h-8"
                      >
                        <Calendar className="size-3 mr-2" />
                        Today
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePresetFilter('thisWeek')}
                        className="h-8"
                      >
                        <Calendar className="size-3 mr-2" />
                        This Week
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePresetFilter('thisMonth')}
                        className="h-8"
                      >
                        <Calendar className="size-3 mr-2" />
                        This Month
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePresetFilter('pending')}
                        className="h-8"
                      >
                        <Tag className="size-3 mr-2" />
                        Pending
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePresetFilter('completed')}
                        className="h-8"
                      >
                        <Tag className="size-3 mr-2" />
                        Completed
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePresetFilter('highValue')}
                        className="h-8"
                      >
                        <TrendingUp className="size-3 mr-2" />
                        High Value
                      </Button>
                    </div>
                  </div>
                )}

                {/* Active filters */}
                {hasActiveFilters && (
                  <div>
                    <Label className="text-xs text-muted-foreground mb-2 block">
                      Active Filters
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {filters.map((filter, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                        >
                          <Badge
                            variant="secondary"
                            className="bg-indigo-100 text-indigo-700 pl-3 pr-1 py-1"
                          >
                            <span className="mr-2">
                              {filter.field} {filter.operator} {String(filter.value)}
                            </span>
                            <button
                              onClick={() => {
                                const newFilters = filters.filter((_, i) => i !== index);
                                onFilter?.(newFilters);
                              }}
                              className="hover:bg-indigo-200 rounded p-0.5 transition-colors"
                            >
                              <X className="size-3" />
                            </button>
                          </Badge>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {!hasActiveFilters && !showPresets && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Filter className="size-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No active filters</p>
                    <p className="text-xs">Use quick filters above to refine results</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
