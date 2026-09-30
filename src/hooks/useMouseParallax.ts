import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';

const SMOOTHING_HALF_LIFE = 0.09; // seconds — lower = snappier, higher = floatier

/**
 * Tracks mouse position normalized to the range [-1, 1].
 * Applies exponential damping toward the target on each animation frame
 * (frame-rate independent) for a silky parallax effect.
 *
 * Writes to the store imperatively — no component re-renders per mouse frame.
 */
export function useMouseParallax() {
  const setMouse = useStore((s) => s.setMouse);

  // Raw target (snaps instantly to cursor)
  const targetX = useRef(0);
  const targetY = useRef(0);

  // Smoothed current position (lerped)
  const currentX = useRef(0);
  const currentY = useRef(0);

  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize to [-1, 1]: center of screen = (0, 0)
      targetX.current = (e.clientX / window.innerWidth) * 2 - 1;
      // Invert Y so moving up gives positive Y (matches Three.js convention)
      targetY.current = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    // Touch support — use first touch point
    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      targetX.current = (touch.clientX / window.innerWidth) * 2 - 1;
      targetY.current = -((touch.clientY / window.innerHeight) * 2 - 1);
    };

    let lastTime = performance.now();
    const animate = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Exponential damping — identical feel at 30, 60 or 144 fps
      const a = 1 - Math.pow(0.5, delta / SMOOTHING_HALF_LIFE);
      currentX.current += (targetX.current - currentX.current) * a;
      currentY.current += (targetY.current - currentY.current) * a;

      // Skip store writes once we've effectively settled
      if (
        Math.abs(targetX.current - currentX.current) > 0.0005 ||
        Math.abs(targetY.current - currentY.current) > 0.0005
      ) {
        setMouse(currentX.current, currentY.current);
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [setMouse]);

  return { mouseX: currentX.current, mouseY: currentY.current };
}
