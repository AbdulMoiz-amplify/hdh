/**
 * PHASE 5 - ADVANCED SEARCH ENGINE
 * Powerful search, filtering, and sorting capabilities
 */

import { useMemo, useState } from 'react';

/**
 * Search configuration
 */
export interface SearchConfig {
  fields: string[]; // Fields to search in
  fuzzy?: boolean; // Enable fuzzy matching
  caseSensitive?: boolean;
  minScore?: number; // Minimum relevance score (0-1)
  limit?: number; // Max results
}

/**
 * Search result with relevance score
 */
export interface SearchResult<T> {
  item: T;
  score: number; // 0-1, higher is better
  matches: SearchMatch[];
}

export interface SearchMatch {
  field: string;
  value: string;
  indices: [number, number][]; // Matching character positions
}

/**
 * Advanced search function
 */
export function advancedSearch<T extends Record<string, any>>(
  items: T[],
  query: string,
  config: SearchConfig
): SearchResult<T>[] {
  if (!query.trim()) return items.map(item => ({ item, score: 1, matches: [] }));

  const searchTerms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results: SearchResult<T>[] = [];

  for (const item of items) {
    let totalScore = 0;
    const matches: SearchMatch[] = [];

    for (const field of config.fields) {
      const value = getNestedValue(item, field);
      if (!value) continue;

      const stringValue = String(value).toLowerCase();
      let fieldScore = 0;

      for (const term of searchTerms) {
        const termScore = calculateTermScore(stringValue, term, config.fuzzy);
        if (termScore > 0) {
          fieldScore += termScore;
          
          // Find match indices
          const indices = findMatchIndices(stringValue, term);
          if (indices.length > 0) {
            matches.push({ field, value: String(value), indices });
          }
        }
      }

      totalScore += fieldScore;
    }

    const normalizedScore = totalScore / (searchTerms.length * config.fields.length);

    if (normalizedScore >= (config.minScore || 0)) {
      results.push({ item, score: normalizedScore, matches });
    }
  }

  // Sort by relevance score
  results.sort((a, b) => b.score - a.score);

  return config.limit ? results.slice(0, config.limit) : results;
}

/**
 * Calculate relevance score for a search term
 */
function calculateTermScore(text: string, term: string, fuzzy = false): number {
  // Exact match (highest score)
  if (text === term) return 1.0;

  // Starts with (high score)
  if (text.startsWith(term)) return 0.9;

  // Contains (medium score)
  if (text.includes(term)) return 0.7;

  // Fuzzy match
  if (fuzzy) {
    const distance = levenshteinDistance(text, term);
    const maxLength = Math.max(text.length, term.length);
    const similarity = 1 - distance / maxLength;
    
    if (similarity > 0.6) return similarity * 0.5; // Lower score for fuzzy
  }

  return 0;
}

/**
 * Find all match indices in text
 */
function findMatchIndices(text: string, term: string): [number, number][] {
  const indices: [number, number][] = [];
  let startIndex = 0;

  while (true) {
    const index = text.indexOf(term, startIndex);
    if (index === -1) break;

    indices.push([index, index + term.length]);
    startIndex = index + 1;
  }

  return indices;
}

/**
 * Levenshtein distance for fuzzy matching
 */
function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
}

/**
 * Get nested object value by path
 */
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((curr, key) => curr?.[key], obj);
}

/**
 * Filter configuration
 */
export interface FilterConfig {
  field: string;
  operator: 'equals' | 'contains' | 'gt' | 'lt' | 'gte' | 'lte' | 'between' | 'in' | 'not_in';
  value: any;
  value2?: any; // For 'between' operator
}

/**
 * Apply filters to data
 */
export function applyFilters<T extends Record<string, any>>(
  items: T[],
  filters: FilterConfig[]
): T[] {
  if (filters.length === 0) return items;

  return items.filter(item => {
    return filters.every(filter => {
      const value = getNestedValue(item, filter.field);

      switch (filter.operator) {
        case 'equals':
          return value === filter.value;
        
        case 'contains':
          return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
        
        case 'gt':
          return value > filter.value;
        
        case 'lt':
          return value < filter.value;
        
        case 'gte':
          return value >= filter.value;
        
        case 'lte':
          return value <= filter.value;
        
        case 'between':
          return value >= filter.value && value <= filter.value2;
        
        case 'in':
          return Array.isArray(filter.value) && filter.value.includes(value);
        
        case 'not_in':
          return Array.isArray(filter.value) && !filter.value.includes(value);
        
        default:
          return true;
      }
    });
  });
}

/**
 * Sort configuration
 */
export interface SortConfig {
  field: string;
  direction: 'asc' | 'desc';
}

/**
 * Apply sorting to data
 */
export function applySort<T extends Record<string, any>>(
  items: T[],
  sort: SortConfig | SortConfig[]
): T[] {
  const sortConfigs = Array.isArray(sort) ? sort : [sort];
  
  return [...items].sort((a, b) => {
    for (const config of sortConfigs) {
      const valueA = getNestedValue(a, config.field);
      const valueB = getNestedValue(b, config.field);

      let comparison = 0;

      if (valueA == null && valueB == null) comparison = 0;
      else if (valueA == null) comparison = 1;
      else if (valueB == null) comparison = -1;
      else if (typeof valueA === 'string' && typeof valueB === 'string') {
        comparison = valueA.localeCompare(valueB);
      } else {
        comparison = valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
      }

      if (comparison !== 0) {
        return config.direction === 'asc' ? comparison : -comparison;
      }
    }

    return 0;
  });
}

/**
 * Combined search, filter, and sort hook
 */
export interface UseDataQueryOptions<T> {
  data: T[];
  searchConfig?: SearchConfig;
  defaultFilters?: FilterConfig[];
  defaultSort?: SortConfig | SortConfig[];
}

export function useDataQuery<T extends Record<string, any>>(
  options: UseDataQueryOptions<T>
) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterConfig[]>(options.defaultFilters || []);
  const [sort, setSort] = useState<SortConfig | SortConfig[] | null>(options.defaultSort || null);

  const results = useMemo(() => {
    let processed = options.data;

    // Apply filters
    if (filters.length > 0) {
      processed = applyFilters(processed, filters);
    }

    // Apply search
    if (searchQuery && options.searchConfig) {
      const searchResults = advancedSearch(processed, searchQuery, options.searchConfig);
      processed = searchResults.map(r => r.item);
    }

    // Apply sorting
    if (sort) {
      processed = applySort(processed, sort);
    }

    return processed;
  }, [options.data, searchQuery, filters, sort, options.searchConfig]);

  const addFilter = (filter: FilterConfig) => {
    setFilters(prev => [...prev, filter]);
  };

  const removeFilter = (index: number) => {
    setFilters(prev => prev.filter((_, i) => i !== index));
  };

  const clearFilters = () => {
    setFilters([]);
  };

  const updateSort = (newSort: SortConfig | SortConfig[] | null) => {
    setSort(newSort);
  };

  const toggleSortDirection = (field: string) => {
    setSort(prev => {
      if (!prev) return { field, direction: 'asc' };
      
      if (Array.isArray(prev)) {
        const existing = prev.find(s => s.field === field);
        if (existing) {
          return prev.map(s => 
            s.field === field 
              ? { ...s, direction: s.direction === 'asc' ? 'desc' : 'asc' } 
              : s
          ) as SortConfig[];
        }
        return [...prev, { field, direction: 'asc' }];
      }

      if (prev.field === field) {
        return { ...prev, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }

      return { field, direction: 'asc' };
    });
  };

  return {
    results,
    searchQuery,
    setSearchQuery,
    filters,
    addFilter,
    removeFilter,
    clearFilters,
    sort,
    updateSort,
    toggleSortDirection,
    totalResults: results.length,
    hasActiveFilters: filters.length > 0,
    hasActiveSearch: searchQuery.trim().length > 0
  };
}

/**
 * Preset filter templates
 */
export const FILTER_PRESETS = {
  today: (): FilterConfig => ({
    field: 'date',
    operator: 'equals',
    value: new Date().toLocaleDateString('en-GB')
  }),

  thisWeek: (): FilterConfig => {
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    const weekEnd = new Date(today.setDate(today.getDate() - today.getDay() + 6));
    
    return {
      field: 'date',
      operator: 'between',
      value: weekStart.toLocaleDateString('en-GB'),
      value2: weekEnd.toLocaleDateString('en-GB')
    };
  },

  thisMonth: (): FilterConfig => {
    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    return {
      field: 'date',
      operator: 'between',
      value: monthStart.toLocaleDateString('en-GB'),
      value2: monthEnd.toLocaleDateString('en-GB')
    };
  },

  pending: (): FilterConfig => ({
    field: 'status',
    operator: 'equals',
    value: 'pending'
  }),

  completed: (): FilterConfig => ({
    field: 'status',
    operator: 'equals',
    value: 'completed'
  }),

  highValue: (threshold = 50000): FilterConfig => ({
    field: 'total',
    operator: 'gte',
    value: threshold
  }),

  lowStock: (): FilterConfig => ({
    field: 'quantity',
    operator: 'lte',
    value: 10
  })
};
