'use client'

import { motion, HTMLMotionProps } from 'framer-motion'
import { forwardRef } from 'react'
import { buttonVariants, springPresets } from '@/lib/animations'

interface AnimatedButtonProps extends HTMLMotionProps<'button'> {
  // Disable animations (for disabled state)
  disableAnimation?: boolean
}

/**
 * AnimatedButton - Bouncy button with hover/tap feedback
 *
 * Usage:
 * <AnimatedButton className="..." onClick={...}>
 *   Click me
 * </AnimatedButton>
 */
const AnimatedButton = forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  ({ children, className, disabled, disableAnimation, ...props }, ref) => {
    const shouldAnimate = !disabled && !disableAnimation

    return (
      <motion.button
        ref={ref}
        className={className}
        disabled={disabled}
        variants={buttonVariants}
        initial="idle"
        whileHover={shouldAnimate ? 'hover' : undefined}
        whileTap={shouldAnimate ? 'tap' : undefined}
        transition={springPresets.snappy}
        {...props}
      >
        {children}
      </motion.button>
    )
  }
)

AnimatedButton.displayName = 'AnimatedButton'

export default AnimatedButton
