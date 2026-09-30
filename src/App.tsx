import { useEffect, useCallback } from 'react';
import Lenis from 'lenis';
import { useProgress } from '@react-three/drei';
import { useStore } from './store/useStore';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { useScrollProgress } from './hooks/useScrollProgress';
import { useMouseParallax } from './hooks/useMouseParallax';
import { SceneCanvas } from './components/three/SceneCanvas';
import { HudOverlay } from './components/ui/HudOverlay';
import { PixelBlast } from './components/ui/PixelBlast';

// Sections
import HeroSection from './components/sections/HeroSection';
import IntroSection from './components/sections/IntroSection';
import WorkExperienceSection from './components/sections/WorkExperienceSection';
import ProjectsSection from './components/sections/ProjectsSection';
import FarewellSection from './components/sections/FarewellSection';
import ContactSection from './components/sections/ContactSection';

/**
 * Smoothly scrolls to a section by id, routing through Lenis when available.
 * Falls back to native scrollIntoView so nav still works during load.
 */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;

  const lenis = (window as any).__lenis as Lenis | undefined;
  if (lenis) {
    lenis.scrollTo(el, { offset: 0, duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
  } else {
    el.scrollIntoView({ behavior: 'smooth' });
  }
}

export default function App() {
  const isLoading = useStore((s) => s.isLoading);
  const loadingProgress = useStore((s) => s.loadingProgress);
  const setLoading = useStore((s) => s.setLoading);
  const setLoadingProgress = useStore((s) => s.setLoadingProgress);

  // Start tracking scroll progress and mouse coordinates
  useScrollProgress();
  useMouseParallax();

  // Lenis smooth scroll is now owned by <SceneCanvas> (LenisLoop) and driven
  // by the canvas' single rAF loop — no competing animation loops, no jank.

  // Get real Three.js asset loading progress
  const { progress } = useProgress();

  // Drive loading screen progress from real asset loading
  useEffect(() => {
    setLoadingProgress(Math.round(progress));
  }, [progress, setLoadingProgress]);

  // Safety net: if assets stall (cached, blocked, or already loaded before mount),
  // still enable the ENTER button after a short grace period.
  useEffect(() => {
    if (progress === 0) {
      const t = setTimeout(() => setLoadingProgress(100), 4000);
      return () => clearTimeout(t);
    }
  }, [progress, setLoadingProgress]);

  const handleLoadComplete = useCallback(() => {
    setLoading(false);
  }, [setLoading]);

  return (
    <>
      {/* 1. Full-screen neural Loading screen */}
      {isLoading && (
        <LoadingScreen
          loadingProgress={loadingProgress}
          onComplete={handleLoadComplete}
        />
      )}

      {/* 2. Main interactive portfolio container */}
      <div className="relative w-full noise-overlay">
        {/* Interactive PixelBlast Background (fixed deep background layer) */}
        <div className="fixed inset-0 w-screen h-screen z-0 bg-[#000000]">
          <PixelBlast
            variant="triangle"
            pixelSize={4}
            color="#2bcc16"
            patternScale={4.75}
            patternDensity={1}
            pixelSizeJitter={1.9}
            enableRipples
            rippleSpeed={0.4}
            rippleThickness={0.12}
            rippleIntensityScale={1.5}
            liquid={false}
            liquidStrength={0.12}
            liquidRadius={1.2}
            liquidWobbleSpeed={5}
            speed={0.5}
            edgeFade={0.25}
            transparent
          />
        </div>

        {/* Background 3D Canvas (fixed layer) */}
        <SceneCanvas className="w-full h-full" />

        {/* Global Sci-Fi HUD Overlay */}
        <HudOverlay />

        {/* Scrollable HUD/Text Overlays */}
        <main className="relative z-10 w-full pointer-events-none">
          {/* We wrap individual sections so internal interactive elements have pointer-events-auto */}
          <div className="pointer-events-none">
            <HeroSection />
            <IntroSection />
            <WorkExperienceSection />
            <ProjectsSection />
            <FarewellSection />
            <ContactSection />
          </div>
        </main>
      </div>
    </>
  );
}
