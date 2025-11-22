import { motion, useMotionValue, useTransform } from 'motion/react';
import { useState, useRef } from 'react';
import { RefreshCw, ChevronDown } from 'lucide-react';

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
  threshold?: number;
  disabled?: boolean;
}

export function PullToRefresh({
  onRefresh,
  children,
  threshold = 80,
  disabled = false
}: PullToRefreshProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const y = useMotionValue(0);
  const rotate = useTransform(y, [0, threshold], [0, 360]);
  const opacity = useTransform(y, [0, threshold / 2, threshold], [0, 0.5, 1]);

  const handleDragStart = () => {
    if (disabled || isRefreshing) return;
    if (containerRef.current?.scrollTop === 0) {
      setIsPulling(true);
    }
  };

  const handleDragEnd = async () => {
    if (disabled || isRefreshing) return;
    
    const pullDistance = y.get();
    
    if (pullDistance >= threshold) {
      setIsRefreshing(true);
      y.set(threshold);
      
      try {
        await onRefresh();
      } catch (error) {
        console.error('Refresh error:', error);
      } finally {
        setIsRefreshing(false);
        y.set(0);
      }
    } else {
      y.set(0);
    }
    
    setIsPulling(false);
  };

  return (
    <div ref={containerRef} className="relative h-full overflow-auto">
      {/* Pull indicator */}
      <motion.div
        className="absolute top-0 left-0 right-0 flex items-center justify-center z-50"
        style={{ 
          height: y,
          opacity
        }}
      >
        <div className="flex flex-col items-center">
          {isRefreshing ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
              <RefreshCw className="size-6 text-indigo-600" />
            </motion.div>
          ) : (
            <motion.div style={{ rotate }}>
              <ChevronDown className="size-6 text-indigo-600" />
            </motion.div>
          )}
          <p className="text-xs text-indigo-600 mt-1 font-medium">
            {isRefreshing ? 'Refreshing...' : isPulling ? 'Release to refresh' : 'Pull to refresh'}
          </p>
        </div>
      </motion.div>

      {/* Content */}
      <motion.div
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        style={{ y }}
        className="h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}
