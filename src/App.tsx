import { useEffect } from 'react';
import Lenis from 'lenis';
import { useProgress } from '@react-three/drei';
import { useStore } from './store/useStore';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { useScrollProgress } from './hooks/useScrollProgress';
import { useMouseParallax } from './hooks/useMouseParallax';
import { SceneCanvas } from './components/three/SceneCanvas';
import { HudOverlay } from './components/ui/HudOverlay';
import { PixelBlast } from './components/ui/PixelBlast';
import { sounds } from './lib/sounds';

// Sections
import HeroSection from './components/sections/HeroSection';
import IntroSection from './components/sections/IntroSection';
import WorkExperienceSection from './components/sections/WorkExperienceSection';
import ProjectsSection from './components/sections/ProjectsSection';
import FarewellSection from './components/sections/FarewellSection';
import ResumeSection from './components/sections/ResumeSection';
import ContactSection from './components/sections/ContactSection';

export default function App() {
  const isLoading = useStore((s) => s.isLoading);
  const loadingProgress = useStore((s) => s.loadingProgress);
  const setLoading = useStore((s) => s.setLoading);
  const setLoadingProgress = useStore((s) => s.setLoadingProgress);

  // Start tracking scroll progress and mouse coordinates
  useScrollProgress();
  useMouseParallax();

  // Play sound on section transition
  useEffect(() => {
    const unsubscribe = useStore.subscribe(
      (s) => s.activeSection,
      (active, prev) => {
        if (active !== prev) {
          sounds.playTransition();
        }
      }
    );
    return () => unsubscribe();
  }, []);

  // Get real Three.js asset loading progress
  const { active, progress, loaded, total } = useProgress();

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // smooth exponential out
      gestureOrientation: 'vertical',
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  // Update loading progress based on asset load status
  useEffect(() => {
    if (total > 0) {
      const roundedProgress = Math.round((loaded / total) * 100);
      setLoadingProgress(roundedProgress);
    } else {
      // Keep loader active and at 0% while assets register
      setLoadingProgress(0);
      setLoading(true);
    }
  }, [loaded, total, setLoading, setLoadingProgress]);

  const handleLoadComplete = () => {
    setLoading(false);
  };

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
            <ResumeSection />
            <ContactSection />
          </div>
        </main>
      </div>
    </>
  );
}

/**
 * AppShell is now fully merged into App for clean initialization and Lenis binding.
 */
