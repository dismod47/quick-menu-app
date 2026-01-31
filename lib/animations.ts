// Shared animation configuration for Framer Motion
// Style: Playful & bouncy - energetic, personality-driven

import type { Transition, Variants } from 'framer-motion'

// Spring presets for consistent bouncy feel
export const springPresets = {
  // Default bouncy spring - use for most interactions
  bouncy: {
    type: 'spring',
    stiffness: 400,
    damping: 17,
  } satisfies Transition,
  // Softer bounce - for larger elements like modals
  soft: {
    type: 'spring',
    stiffness: 300,
    damping: 25,
  } satisfies Transition,
  // Snappy - for small UI feedback like buttons
  snappy: {
    type: 'spring',
    stiffness: 500,
    damping: 20,
  } satisfies Transition,
  // Gentle - for subtle animations
  gentle: {
    type: 'spring',
    stiffness: 200,
    damping: 20,
  } satisfies Transition,
}

// Button animation variants
export const buttonVariants = {
  idle: { scale: 1 },
  hover: { scale: 1.05 },
  tap: { scale: 0.95 },
  disabled: { scale: 1, opacity: 0.5 },
}

// Cart badge animation - pop when count changes
export const badgeVariants: Variants = {
  initial: { scale: 0, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0, opacity: 0 },
  pop: {
    scale: [1, 1.3, 1],
    transition: { type: 'tween' as const, duration: 0.3 }
  },
}

// Floating cart button bounce when item added
export const cartButtonVariants: Variants = {
  idle: { scale: 1, rotate: 0 },
  bounce: {
    scale: [1, 1.2, 0.9, 1.1, 1],
    rotate: [0, -10, 10, -5, 0],
    transition: {
      type: 'tween' as const,
      duration: 0.5,
      ease: 'easeInOut' as const,
    },
  },
}

// Drawer slide animation
export const drawerVariants: Variants = {
  hidden: { x: '100%' },
  visible: {
    x: 0,
    transition: springPresets.soft,
  },
  exit: {
    x: '100%',
    transition: { duration: 0.2, ease: 'easeIn' as const }
  },
}

// Modal animation
export const modalVariants = {
  hidden: {
    opacity: 0,
    scale: 0.9,
    y: 20,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: springPresets.bouncy,
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 10,
    transition: { duration: 0.15 }
  },
}

// Backdrop animation
export const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
}

// List item animation for cart items
export const listItemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: springPresets.bouncy,
  },
  exit: {
    opacity: 0,
    x: 20,
    height: 0,
    marginTop: 0,
    marginBottom: 0,
    paddingTop: 0,
    paddingBottom: 0,
    transition: { duration: 0.2 }
  },
}

// Quantity change animation
export const quantityVariants: Variants = {
  initial: { scale: 1 },
  change: {
    scale: [1, 1.2, 1],
    transition: { type: 'tween' as const, duration: 0.2 }
  },
}

// Success checkmark animation
export const checkmarkVariants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
}

// Card hover animation
export const cardHoverVariants = {
  idle: { scale: 1, y: 0 },
  hover: {
    scale: 1.02,
    y: -4,
    transition: springPresets.snappy,
  },
}

// Stagger children animation
export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
}

// Skeleton shimmer duration
export const skeletonConfig = {
  baseColor: '#f3f4f6',
  highlightColor: '#e5e7eb',
  duration: 1.5,
}
