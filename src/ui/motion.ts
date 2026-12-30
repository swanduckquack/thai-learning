import type { Transition } from 'framer-motion';

export const springs = {
  /** Crisp thumb/indicator slide */
  snappy: { type: 'spring', stiffness: 520, damping: 38, mass: 0.7 } satisfies Transition,
  /** Tactile button press */
  press: { type: 'spring', stiffness: 600, damping: 30, mass: 0.5 } satisfies Transition,
  /** Modal / sheet entrance */
  sheet: { type: 'spring', stiffness: 420, damping: 36, mass: 0.85 } satisfies Transition,
  /** Subtle view transition */
  gentle: { type: 'spring', stiffness: 320, damping: 32, mass: 0.9 } satisfies Transition,
} as const;

export const viewMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const },
};
