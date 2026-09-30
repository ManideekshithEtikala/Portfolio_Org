import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { useStore } from '../store/useStore';

export type SectionName =
  | 'hero'
  | 'intro'
  | 'experience'
  | 'projects'
  | 'farewell'
  | 'contact';

const SECTION_THRESHOLDS: Record<SectionName, [number, number]> = {
  hero:       [0.00, 0.12],
  intro:      [0.12, 0.28],
  experience: [0.28, 0.50],
  projects:   [0.50, 0.72],
  farewell:   [0.72, 0.88],
  contact:    [0.88, 1.01],
};

function getActiveSection(progress: number): SectionName {
  for (const [section, [start, end]] of Object.entries(SECTION_THRESHOLDS) as [
    SectionName,
    [number, number]
  ][]) {
    if (progress >= start && progress < end) {
      return section;
    }
  }
  return 'contact';
}

/**
 * Tracks the window scroll position and maps it to a 0-1 progress value.
 * Updates the global Zustand store with scrollProgress and activeSection.
 * Returns current values for convenience.
 */
export function useScrollProgress() {
  const setScrollProgress = useStore((s) => s.setScrollProgress);
  const setActiveSection = useStore((s) => s.setActiveSection);

  const rafRef = useRef<number | null>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;

      // Guard against zero-height pages
      if (docHeight <= 0) return;

      const progress = Math.min(Math.max(scrollTop / docHeight, 0), 1);
      setScrollProgress(progress);
      setActiveSection(getActiveSection(progress));
    };

    const handleScroll = () => {
      // Coalesce rapid scroll events into one update per frame
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        update();
      });
    };

    // Set initial values once fonts/layout settle
    update();
    const settleTimer = setTimeout(update, 400);

    // Listen to both native scroll and Lenis' own scroll event
    window.addEventListener('scroll', handleScroll, { passive: true });
    const lenis = (window as any).__lenis as Lenis | undefined;
    lenis?.on('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      lenis?.off('scroll', handleScroll);
      clearTimeout(settleTimer);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [setScrollProgress, setActiveSection]);

  return { scrollProgress: useStore.getState().scrollProgress, activeSection: useStore.getState().activeSection };
}
