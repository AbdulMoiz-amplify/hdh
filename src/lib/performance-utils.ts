// ============================================================================
// PERFORMANCE OPTIMIZATION UTILITIES
// Debouncing, Throttling, Memoization helpers
// ============================================================================

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';

// ============================================================================
// 1. DEBOUNCE HOOK
// Delays execution until user stops typing (great for search inputs)
// ============================================================================

export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// ============================================================================
// 2. THROTTLE HOOK
// Limits execution to once per interval (great for scroll/resize handlers)
// ============================================================================

export function useThrottle<T>(value: T, interval: number = 500): T {
  const [throttledValue, setThrottledValue] = useState<T>(value);
  const lastExecuted = useRef<number>(Date.now());

  useEffect(() => {
    if (Date.now() >= lastExecuted.current + interval) {
      lastExecuted.current = Date.now();
      setThrottledValue(value);
    } else {
      const timerId = setTimeout(() => {
        lastExecuted.current = Date.now();
        setThrottledValue(value);
      }, interval);

      return () => clearTimeout(timerId);
    }
  }, [value, interval]);

  return throttledValue;
}

// ============================================================================
// 3. INTERSECTION OBSERVER HOOK
// Lazy load images/components when they enter viewport
// ============================================================================

export function useIntersectionObserver(
  elementRef: React.RefObject<Element>,
  options?: IntersectionObserverInit
): boolean {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
    }, options);

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [elementRef, options]);

  return isVisible;
}

// ============================================================================
// 4. MEMOIZED FILTER/SORT
// Prevents re-filtering/sorting on every render
// ============================================================================

export function useMemoizedFilter<T>(
  items: T[],
  filterFn: (item: T) => boolean,
  dependencies: any[] = []
): T[] {
  return useMemo(() => items.filter(filterFn), [items, ...dependencies]);
}

export function useMemoizedSort<T>(
  items: T[],
  sortFn: (a: T, b: T) => number,
  dependencies: any[] = []
): T[] {
  return useMemo(() => [...items].sort(sortFn), [items, ...dependencies]);
}

// ============================================================================
// 5. LOCAL STORAGE WITH DEBOUNCE
// Prevents excessive localStorage writes
// ============================================================================

export function useLocalStorage<T>(key: string, initialValue: T, debounceDelay: number = 500) {
  // Get initial value from localStorage or use provided initial value
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Debounced save to localStorage
  const debouncedValue = useDebounce(storedValue, debounceDelay);

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(debouncedValue));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, debouncedValue]);

  return [storedValue, setStoredValue] as const;
}

// ============================================================================
// 6. VIRTUAL SCROLLING CALCULATOR
// Calculate visible items for large lists
// ============================================================================

export function useVirtualScroll<T>(
  items: T[],
  itemHeight: number,
  containerHeight: number,
  overscan: number = 3
) {
  const [scrollTop, setScrollTop] = useState(0);

  const visibleStart = Math.floor(scrollTop / itemHeight);
  const visibleEnd = Math.ceil((scrollTop + containerHeight) / itemHeight);

  const startIndex = Math.max(0, visibleStart - overscan);
  const endIndex = Math.min(items.length, visibleEnd + overscan);

  const visibleItems = items.slice(startIndex, endIndex);
  const offsetY = startIndex * itemHeight;
  const totalHeight = items.length * itemHeight;

  return {
    visibleItems,
    startIndex,
    endIndex,
    offsetY,
    totalHeight,
    setScrollTop,
  };
}

// ============================================================================
// 7. OPTIMIZED SEARCH
// Debounced search with case-insensitive matching
// ============================================================================

export function useOptimizedSearch<T>(
  items: T[],
  searchFields: (keyof T)[],
  searchQuery: string,
  debounceDelay: number = 300
): T[] {
  const debouncedQuery = useDebounce(searchQuery.toLowerCase(), debounceDelay);

  return useMemo(() => {
    if (!debouncedQuery) return items;

    return items.filter(item =>
      searchFields.some(field => {
        const value = item[field];
        if (typeof value === 'string') {
          return value.toLowerCase().includes(debouncedQuery);
        }
        if (typeof value === 'number') {
          return value.toString().includes(debouncedQuery);
        }
        return false;
      })
    );
  }, [items, searchFields, debouncedQuery]);
}

// ============================================================================
// 8. PAGINATION WITH MEMOIZATION
// Efficient pagination for large datasets
// ============================================================================

export function usePagination<T>(
  items: T[],
  itemsPerPage: number = 20,
  currentPage: number = 1
) {
  const totalPages = Math.ceil(items.length / itemsPerPage);
  
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return items.slice(startIndex, endIndex);
  }, [items, currentPage, itemsPerPage]);

  return {
    items: paginatedItems,
    totalPages,
    totalItems: items.length,
    currentPage,
    itemsPerPage,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
  };
}

// ============================================================================
// 9. ASYNC DATA LOADER WITH CACHING
// Cache API responses to prevent duplicate requests
// ============================================================================

const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function useAsyncData<T>(
  key: string,
  fetchFn: () => Promise<T>,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadData = async () => {
      // Check cache first
      const cached = cache.get(key);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        setData(cached.data);
        setLoading(false);
        return;
      }

      // Fetch fresh data
      setLoading(true);
      try {
        const result = await fetchFn();
        cache.set(key, { data: result, timestamp: Date.now() });
        setData(result);
        setError(null);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [key, ...dependencies]);

  return { data, loading, error };
}

// ============================================================================
// 10. PERFORMANCE MONITORING
// Track render count and component performance
// ============================================================================

export function useRenderCount(componentName: string) {
  const renderCount = useRef(0);

  useEffect(() => {
    renderCount.current += 1;
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${componentName} rendered ${renderCount.current} times`);
    }
  });

  return renderCount.current;
}

export function usePerformanceMonitor(componentName: string) {
  useEffect(() => {
    const startTime = performance.now();

    return () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      if (process.env.NODE_ENV === 'development' && renderTime > 100) {
        console.warn(`[Performance Warning] ${componentName} took ${renderTime.toFixed(2)}ms to render`);
      }
    };
  });
}

// ============================================================================
// 11. OPTIMIZED EVENT HANDLERS
// Memoized callbacks to prevent re-renders
// ============================================================================

export function useOptimizedCallback<T extends (...args: any[]) => any>(
  callback: T,
  dependencies: any[]
): T {
  return useCallback(callback, dependencies) as T;
}

// ============================================================================
// 12. IMAGE PRELOADER
// Preload images in background for better UX
// ============================================================================

export function useImagePreloader(imageUrls: string[]) {
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());

  useEffect(() => {
    imageUrls.forEach(url => {
      const img = new Image();
      img.src = url;
      img.onload = () => {
        setLoadedImages(prev => new Set([...prev, url]));
      };
    });
  }, [imageUrls]);

  return loadedImages;
}

// ============================================================================
// 13. LAZY IMAGE COMPONENT
// Load images only when they're visible
// ============================================================================

export function LazyImage({ 
  src, 
  alt, 
  className = '', 
  placeholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect fill="%23f3f4f6" width="100" height="100"/%3E%3C/svg%3E'
}: { 
  src: string; 
  alt: string; 
  className?: string;
  placeholder?: string;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const isVisible = useIntersectionObserver(imgRef, { rootMargin: '50px' });
  const [imgSrc, setImgSrc] = useState(placeholder);

  useEffect(() => {
    if (isVisible && imgSrc === placeholder) {
      setImgSrc(src);
    }
  }, [isVisible, src, imgSrc, placeholder]);

  return <img ref={imgRef} src={imgSrc} alt={alt} className={className} />;
}

// ============================================================================
// EXPORT ALL UTILITIES
// ============================================================================

export default {
  useDebounce,
  useThrottle,
  useIntersectionObserver,
  useMemoizedFilter,
  useMemoizedSort,
  useLocalStorage,
  useVirtualScroll,
  useOptimizedSearch,
  usePagination,
  useAsyncData,
  useRenderCount,
  usePerformanceMonitor,
  useOptimizedCallback,
  useImagePreloader,
  LazyImage,
};
