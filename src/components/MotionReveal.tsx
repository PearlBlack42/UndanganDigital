import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { AnimationMode } from '../types/event';
import {
  getRevealInitial,
  getRevealTarget,
  getRevealTransition,
  resolveEffectiveAnimationMode,
  type RevealVariant,
} from '../utils/motion';

interface MotionRevealProps {
  children: ReactNode;
  animationMode?: AnimationMode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
}

export function MotionReveal({
  children,
  animationMode = 'full',
  variant = 'fadeUp',
  delay = 0,
  className,
}: MotionRevealProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const effectiveMode = resolveEffectiveAnimationMode(animationMode, prefersReduced);

  if (effectiveMode === 'off') {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={getRevealInitial(effectiveMode, variant)}
      whileInView={getRevealTarget()}
      viewport={{ once: true, amount: 0.12 }}
      transition={getRevealTransition(effectiveMode, delay)}
      className={className}
    >
      {children}
    </motion.div>
  );
}
