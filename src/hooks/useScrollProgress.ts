import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';

export type SectionName =
  | 'hero'
  | 'intro'
  | 'experience'
  | 'projects'
  | 'farewell'
  | 'resume'
  | 'contact';

const SECTION_THRESHOLDS: Record<SectionName, [number, number]> = {
  hero:       [0.00, 0.12],
  intro:      [0.12, 0.28],
  experience: [0.28, 0.48],
  projects:   [0.48, 0.68],
  farewell:   [0.68, 0.78],
  resume:     [0.78, 0.90],
  contact:    [0.90, 1.00],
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
  const scrollProgress = useStore((s) => s.scrollProgress);
  const activeSection = useStore((s) => s.activeSection);

  const rafRef = useRef<number | null>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      // Cancel any pending frame to coalesce rapid scroll events
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        // Guard against zero-height pages
        if (docHeight <= 0) return;

        // Skip if scroll didn't change significantly (< 1px)
        if (Math.abs(scrollTop - lastScrollY.current) < 1) return;
        lastScrollY.current = scrollTop;

        const progress = Math.min(Math.max(scrollTop / docHeight, 0), 1);
        const section = getActiveSection(progress);

        setScrollProgress(progress);
        setActiveSection(section);
      });
    };

    // Set initial values
    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [setScrollProgress, setActiveSection]);

  return { scrollProgress, activeSection: activeSection as SectionName };
}
