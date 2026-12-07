/**
 * Centralized motion subtlety controls for SARAS text and hero entrance animations.
 * Adjust MOTION_INTENSITY (0..1+) to scale distances and durations globally.
 */
export const MOTION_INTENSITY = 1;

export function scaleDuration(seconds: number): number {
  return seconds * MOTION_INTENSITY;
}

export function scaleDistance(value: number): number {
  return value * MOTION_INTENSITY;
}

export const SCROLL_TRIGGER_START = 'top 85%';
export const TRIGGER_VIEWPORT_RATIO = 0.85;
export const RESIZE_DEBOUNCE_MS = 200;
export const MAX_CONCURRENT_EFFECT_TYPES = 2;

export const MASK_RISE = {
  duration: 0.7,
  wordStagger: 0.06,
  italicDelay: 0.1,
  startYPercent: 105,
  startRotation: 4,
  ease: 'expo.out',
} as const;

export const SCRAMBLE = {
  totalDuration: 0.9,
  lockStart: 0.25,
  maxLockWindow: 0.63,
  appearStep: 0.018,
  lockStep: 0.03,
  swapInterval: 0.045,
  unlockedOpacity: 0.5,
  glyphSet: '01/_-<>',
} as const;

export const WORD_REVEAL = {
  wordOpacityStart: 0.18,
  wordDuration: 0.9,
  wordStagger: 0.04,
  ease: 'expo.out',
} as const;

export const TYPEWRITER = {
  charInterval: 0.034,
  punctuationPause: 0.12,
  charDropDuration: 0.11,
  charStartY: 6,
  caretBlinkInterval: 0.26,
  caretPostDuration: 1.5,
  caretFadeDuration: 0.22,
} as const;

export const ODOMETER = {
  duration: 0.7,
  digitDelay: 0.07,
  ease: 'expo.out',
} as const;

export const SQUIGGLE = {
  duration: 0.6,
  postMaskDelay: 0.1,
  ease: 'power2.inOut',
} as const;

export const ROLL_SWAP = {
  duration: 0.3,
  holdDuration: 1.8,
  travelPercent: 115,
  ease: 'power2.inOut',
} as const;

export const HERO_INTRO = {
  sphereDuration: 1.2,
  sphereInitialScale: 0.92,
  eyebrowAt: 0,
  headlineAt: 0.1,
  subAt: 0.8,
  subDuration: 0.6,
  subY: 14,
  ctaAt: 0.95,
  ctaDuration: 0.6,
  ctaStagger: 0.08,
  ctaY: 14,
  bottomAt: 1.05,
  bottomDuration: 0.55,
  calloutsPostSphereDelay: 0.4,
  calloutsDuration: 0.45,
  calloutsStagger: 0.1,
  calloutsY: 8,
  hintFadeIn: 0.5,
  hintHold: 8,
  hintFadeOut: 0.6,
  hintDismissFade: 0.35,
} as const;
