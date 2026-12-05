'use client';

import { ReactNode, useEffect, useRef } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { IconTrash } from '@tabler/icons-react';
import { spring } from '@/lib/motion';
import { cn } from '@/lib/utils';

type SwipeRowProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onPress?: () => void;
  onDelete: () => void;
  deleteLabel: string;
  disabled?: boolean;
  children: ReactNode;
};

const ACTION_WIDTH = 72;
const FLICK_VELOCITY = 300;

export default function SwipeRow({
  isOpen,
  onOpenChange,
  onPress,
  onDelete,
  deleteLabel,
  disabled = false,
  children,
}: SwipeRowProps) {
  const x = useMotionValue(0);
  const actionOpacity = useTransform(x, [-ACTION_WIDTH, -16, 0], [1, 0, 0]);
  const actionScale = useTransform(x, [-ACTION_WIDTH, -16], [1, 0.6]);
  const hasDragged = useRef(false);
  const releaseVelocity = useRef(0);

  useEffect(() => {
    animate(x, isOpen ? -ACTION_WIDTH : 0, {
      ...spring,
      velocity: releaseVelocity.current,
    });
    releaseVelocity.current = 0;
  }, [isOpen, x]);

  return (
    <div className="swipe-row">
      <motion.button
        type="button"
        aria-label={deleteLabel}
        aria-hidden={!isOpen}
        tabIndex={isOpen ? 0 : -1}
        onClick={onDelete}
        style={{ opacity: actionOpacity, scale: actionScale }}
        className="swipe-row-action"
      >
        <IconTrash size={22} stroke={1.75} />
      </motion.button>

      <motion.div
        role={onPress ? 'button' : undefined}
        tabIndex={onPress ? 0 : undefined}
        onKeyDown={(event) => {
          if (onPress && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            onPress();
          }
        }}
        style={{ x }}
        drag={disabled ? false : 'x'}
        dragDirectionLock
        dragConstraints={{ left: -ACTION_WIDTH, right: 0 }}
        dragElastic={{ left: 0.2, right: 0.05 }}
        dragMomentum={false}
        onPointerDown={() => {
          hasDragged.current = false;
        }}
        onDragStart={() => {
          hasDragged.current = true;
        }}
        onDragEnd={(_, info) => {
          const shouldOpen =
            info.velocity.x < -FLICK_VELOCITY ||
            (info.velocity.x <= FLICK_VELOCITY && x.get() < -ACTION_WIDTH / 2);
          releaseVelocity.current = info.velocity.x;
          if (shouldOpen === isOpen) {
            animate(x, shouldOpen ? -ACTION_WIDTH : 0, {
              ...spring,
              velocity: info.velocity.x,
            });
            releaseVelocity.current = 0;
          } else {
            onOpenChange(shouldOpen);
          }
        }}
        onClick={() => {
          if (hasDragged.current) return;
          if (isOpen) onOpenChange(false);
          else onPress?.();
        }}
        className={cn(
          'list-row swipe-row-content',
          onPress && 'swipe-row-pressable'
        )}
      >
        {children}
      </motion.div>
    </div>
  );
}
