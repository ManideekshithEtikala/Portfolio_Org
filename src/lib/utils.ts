import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind CSS classes intelligently, resolving conflicts.
 * Combines clsx (for conditional classes) with tailwind-merge (for deduplication).
 *
 * @example
 * cn('px-4 py-2', isActive && 'bg-blue-500', 'px-6') // → 'py-2 bg-blue-500 px-6'
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Linear interpolation between two values.
 *
 * @param a - Start value
 * @param b - End value
 * @param t - Interpolation factor (0 = a, 1 = b). Values outside [0,1] extrapolate.
 * @returns Interpolated value
 *
 * @example
 * lerp(0, 100, 0.5) // → 50
 * lerp(0, 100, 0.05) // → 5  (smooth step with small t)
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Clamps a value between a minimum and maximum.
 *
 * @param val - The value to clamp
 * @param min - The minimum bound
 * @param max - The maximum bound
 * @returns Clamped value
 *
 * @example
 * clamp(1.5, 0, 1) // → 1
 * clamp(-0.5, 0, 1) // → 0
 */
export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

/**
 * Maps a value from one range to another.
 * Does NOT clamp — use mapRange + clamp if you need clamped output.
 *
 * @param value  - Input value
 * @param inMin  - Input range minimum
 * @param inMax  - Input range maximum
 * @param outMin - Output range minimum
 * @param outMax - Output range maximum
 * @returns Mapped value
 *
 * @example
 * mapRange(0.5, 0, 1, 0, 100) // → 50
 * mapRange(0.25, 0, 1, -1, 1) // → -0.5
 */
export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  if (inMax === inMin) return outMin; // Guard division by zero
  return ((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;
}

/**
 * Generates a random float between min (inclusive) and max (exclusive).
 *
 * @param min - Lower bound (inclusive)
 * @param max - Upper bound (exclusive)
 * @returns Random float in [min, max)
 *
 * @example
 * randomBetween(1, 6) // → e.g. 3.724...
 */
export function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/**
 * Clamps a mapped range — convenience wrapper around mapRange + clamp.
 *
 * @example
 * mapRangeClamped(1.5, 0, 1, 0, 100) // → 100 (clamped)
 */
export function mapRangeClamped(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  const mapped = mapRange(value, inMin, inMax, outMin, outMax);
  const lo = Math.min(outMin, outMax);
  const hi = Math.max(outMin, outMax);
  return clamp(mapped, lo, hi);
}

/**
 * Easing functions for animations.
 */
export const ease = {
  /** Smooth in-out (cubic) */
  inOut: (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,

  /** Smooth in (cubic) */
  in: (t: number) => t * t * t,

  /** Smooth out (cubic) */
  out: (t: number) => 1 - Math.pow(1 - t, 3),

  /** Elastic out — slight overshoot on arrival */
  elasticOut: (t: number) => {
    const c4 = (2 * Math.PI) / 3;
    if (t === 0) return 0;
    if (t === 1) return 1;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  },

  /** Quintic smooth step */
  smoothStep: (t: number) => t * t * t * (t * (t * 6 - 15) + 10),
} as const;

/**
 * Formats a number with comma-separated thousands.
 *
 * @example
 * formatNumber(1000000) // → '1,000,000'
 */
export function formatNumber(n: number): string {
  return n.toLocaleString('en-US');
}

/**
 * Debounce a function call.
 */
export function debounce<T extends (...args: never[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
