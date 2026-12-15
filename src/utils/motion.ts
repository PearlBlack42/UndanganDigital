import type { AnimationMode } from '../types/event';

export const EASE_SMOOTH: [number, number, number, number] = [0.16, 1, 0.3, 1];

export type RevealVariant = 'fadeUp' | 'scaleSoft' | 'fade';

export function resolveEffectiveAnimationMode(
  mode: AnimationMode | undefined,
  prefersReducedMotion: boolean
): AnimationMode {
  if (prefersReducedMotion) return 'off';
  if (mode === 'lite' || mode === 'off') return mode;
  return 'full';
}

export function getRevealTransition(mode: AnimationMode, delay = 0) {
  if (mode === 'off') {
    return { duration: 0, delay: 0 };
  }
  if (mode === 'lite') {
    return {
      duration: 0.25,
      delay: Math.min(delay, 0.12),
      ease: EASE_SMOOTH,
    };
  }
  return {
    duration: 0.5,
    delay,
    ease: EASE_SMOOTH,
  };
}

export function getRevealInitial(mode: AnimationMode, variant: RevealVariant = 'fadeUp') {
  if (mode === 'off') {
    return { opacity: 1, y: 0, scale: 1 };
  }
  if (mode === 'lite') {
    return {
      opacity: 0,
      y: variant === 'fadeUp' ? 6 : 0,
      scale: 1,
    };
  }
  if (variant === 'scaleSoft') {
    return { opacity: 0, y: 8, scale: 0.97 };
  }
  if (variant === 'fade') {
    return { opacity: 0, y: 0, scale: 1 };
  }
  return { opacity: 0, y: 16, scale: 1 };
}

export function getRevealTarget() {
  return { opacity: 1, y: 0, scale: 1 };
}

export function getStaggerDelay(index: number, mode: AnimationMode, step = 0.06, maxDelay = 0.24): number {
  if (mode === 'off') return 0;
  const effectiveStep = mode === 'lite' ? step * 0.5 : step;
  return Math.min(maxDelay, Math.max(0, index) * effectiveStep);
}
