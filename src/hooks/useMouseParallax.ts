import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';

const LERP_FACTOR = 0.05;

/**
 * Tracks mouse position normalized to the range [-1, 1].
 * Applies a smooth lerp toward the target position on each animation frame
 * to create a silky parallax effect.
 *
 * Updates the global Zustand store and also returns current values.
 */
export function useMouseParallax() {
  const setMouse = useStore((s) => s.setMouse);
  const mouseX = useStore((s) => s.mouseX);
  const mouseY = useStore((s) => s.mouseY);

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

    const animate = () => {
      // Lerp toward target
      const dx = targetX.current - currentX.current;
      const dy = targetY.current - currentY.current;

      // Only update store if movement is meaningful (avoid excessive re-renders)
      if (Math.abs(dx) > 0.0001 || Math.abs(dy) > 0.0001) {
        currentX.current += dx * LERP_FACTOR;
        currentY.current += dy * LERP_FACTOR;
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

  return { mouseX, mouseY };
}
