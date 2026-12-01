import { Easing, WithSpringConfig } from 'react-native-reanimated';

/**
 * Centralized motion tokens for EmploiDz.
 * All animations run on the UI thread via react-native-reanimated.
 * No magic numbers inside components.
 */

export const MotionDuration = {
  // Micro interactions (press feedback, icon toggles, badges)
  micro: {
    fast: 120,
    default: 150,
    slow: 180,
  },
  // Screen and component transitions (cards enter, tab changes, layout shifts)
  transition: {
    fast: 220,
    default: 260,
    slow: 320,
  },
  // Stagger delays between items
  stagger: {
    fast: 30,
    default: 40,
    slow: 60,
  },
} as const;

export const SpringConfig = {
  // Snappy: highly responsive, tactile feedback for buttons, chips, tabs, switches
  snappy: {
    damping: 18,
    stiffness: 220,
    mass: 0.8,
  } as WithSpringConfig,

  // Soft: organic, gentle settling for sheets, modals, toasts, cards
  soft: {
    damping: 24,
    stiffness: 140,
    mass: 1,
  } as WithSpringConfig,

  // Pop: bouncy, joyful pop for checkmarks, badges, success states
  pop: {
    damping: 14,
    stiffness: 260,
    mass: 0.6,
  } as WithSpringConfig,
} as const;

export const PulseConfig = {
  duration: 1800,
  minScale: 1,
  maxScale: 1.28,
  minOpacity: 0.2,
  maxOpacity: 0.6,
} as const;

export const MotionOffset = {
  slideUp: 16,
  slideHorizontal: 20,
} as const;

export const MotionEasing = {
  // Smooth deceleration (Apple-style natural stop)
  standard: Easing.bezier(0.25, 0.1, 0.25, 1),
  // Cubic ease-out for quick responsive enter
  outCubic: Easing.out(Easing.cubic),
  // Linear for continuous looping pulse/progress
  linear: Easing.linear,
} as const;

export const MotionScale = {
  // Default press feedback scale
  button: 0.97,
  card: 0.98,
  chip: 0.96,
  tab: 0.95,
} as const;

export const MotionOpacity = {
  pressed: 0.90,
  dimmed: 0.50,
  hidden: 0,
  visible: 1,
} as const;

/**
 * Returns directional multiplier based on RTL.
 * In LTR (French): sliding left is negative X (-1), sliding right is positive X (+1).
 * In RTL (Arabic): mirrored so animations match reading direction.
 */
export function getRTLDirection(isRTL: boolean, naturalDirection: 1 | -1 = 1): number {
  return isRTL ? -naturalDirection : naturalDirection;
}

