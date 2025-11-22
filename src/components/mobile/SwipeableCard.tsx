import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { motion, useMotionValue, useTransform, PanInfo } from 'motion/react';
import { useState } from 'react';
import { Trash2, Edit, Check, X, Archive, Star } from 'lucide-react';

export interface SwipeAction {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  onAction: () => void;
}

interface SwipeableCardProps {
  children: React.ReactNode;
  leftActions?: SwipeAction[];
  rightActions?: SwipeAction[];
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  className?: string;
}

const DEFAULT_LEFT_ACTIONS: SwipeAction[] = [
  {
    id: 'edit',
    label: 'Edit',
    icon: Edit,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    onAction: () => {}
  },
  {
    id: 'archive',
    label: 'Archive',
    icon: Archive,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    onAction: () => {}
  }
];

const DEFAULT_RIGHT_ACTIONS: SwipeAction[] = [
  {
    id: 'delete',
    label: 'Delete',
    icon: Trash2,
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    onAction: () => {}
  }
];

export function SwipeableCard({
  children,
  leftActions = DEFAULT_LEFT_ACTIONS,
  rightActions = DEFAULT_RIGHT_ACTIONS,
  onSwipeLeft,
  onSwipeRight,
  className = ''
}: SwipeableCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const x = useMotionValue(0);
  const opacity = useTransform(x, [-200, 0, 200], [0.5, 1, 0.5]);

  const SWIPE_THRESHOLD = 100;
  const ACTION_THRESHOLD = 60;

  const handleDragEnd = (event: any, info: PanInfo) => {
    setIsDragging(false);

    const offset = info.offset.x;

    // Full swipe left
    if (offset < -SWIPE_THRESHOLD) {
      onSwipeLeft?.();
      x.set(0);
    }
    // Full swipe right
    else if (offset > SWIPE_THRESHOLD) {
      onSwipeRight?.();
      x.set(0);
    }
    // Action trigger
    else if (Math.abs(offset) > ACTION_THRESHOLD) {
      // Show actions briefly then reset
      setTimeout(() => {
        x.set(0);
      }, 1500);
    }
    // Return to center
    else {
      x.set(0);
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* Left actions background */}
      {leftActions.length > 0 && (
        <div className="absolute left-0 top-0 bottom-0 flex">
          {leftActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <motion.button
                key={action.id}
                onClick={action.onAction}
                className={`flex flex-col items-center justify-center px-4 ${action.bgColor}`}
                style={{
                  opacity: useTransform(x, [0, ACTION_THRESHOLD * (index + 1)], [0, 1])
                }}
              >
                <Icon className={`size-5 ${action.color}`} />
                <span className={`text-xs mt-1 ${action.color}`}>{action.label}</span>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Right actions background */}
      {rightActions.length > 0 && (
        <div className="absolute right-0 top-0 bottom-0 flex">
          {rightActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <motion.button
                key={action.id}
                onClick={action.onAction}
                className={`flex flex-col items-center justify-center px-4 ${action.bgColor}`}
                style={{
                  opacity: useTransform(x, [-ACTION_THRESHOLD * (index + 1), 0], [1, 0])
                }}
              >
                <Icon className={`size-5 ${action.color}`} />
                <span className={`text-xs mt-1 ${action.color}`}>{action.label}</span>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Swipeable card */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -250, right: 250 }}
        dragElastic={0.2}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={handleDragEnd}
        style={{ x, opacity }}
        className="relative z-10"
      >
        <Card className={className}>
          <CardContent className="p-4">
            {children}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

/**
 * Pre-configured swipeable order card
 */
export function SwipeableOrderCard({
  children,
  onEdit,
  onDelete,
  onComplete
}: {
  children: React.ReactNode;
  onEdit?: () => void;
  onDelete?: () => void;
  onComplete?: () => void;
}) {
  const leftActions: SwipeAction[] = [
    {
      id: 'edit',
      label: 'Edit',
      icon: Edit,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      onAction: onEdit || (() => {})
    },
    {
      id: 'complete',
      label: 'Complete',
      icon: Check,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
      onAction: onComplete || (() => {})
    }
  ];

  const rightActions: SwipeAction[] = [
    {
      id: 'delete',
      label: 'Delete',
      icon: Trash2,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      onAction: onDelete || (() => {})
    }
  ];

  return (
    <SwipeableCard leftActions={leftActions} rightActions={rightActions}>
      {children}
    </SwipeableCard>
  );
}

/**
 * Pre-configured swipeable task card
 */
export function SwipeableTaskCard({
  children,
  onComplete,
  onDelete,
  onStar
}: {
  children: React.ReactNode;
  onComplete?: () => void;
  onDelete?: () => void;
  onStar?: () => void;
}) {
  const leftActions: SwipeAction[] = [
    {
      id: 'complete',
      label: 'Done',
      icon: Check,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
      onAction: onComplete || (() => {})
    },
    {
      id: 'star',
      label: 'Star',
      icon: Star,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
      onAction: onStar || (() => {})
    }
  ];

  const rightActions: SwipeAction[] = [
    {
      id: 'delete',
      label: 'Delete',
      icon: X,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      onAction: onDelete || (() => {})
    }
  ];

  return (
    <SwipeableCard leftActions={leftActions} rightActions={rightActions}>
      {children}
    </SwipeableCard>
  );
}
