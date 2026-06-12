import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

type ManideekshithAnimation = 'greeting' | 'idle' | 'walking' | 'sitting' | 'typing' | 'farewell';

interface CameraTarget {
  x: number;
  y: number;
  z: number;
}

interface PortfolioStore {
  // Scroll state
  scrollProgress: number;
  activeSection: string;

  // Loading state
  isLoading: boolean;
  loadingProgress: number;

  // Mouse state (normalized -1 to 1)
  mouseX: number;
  mouseY: number;

  // Manideekshith character state
  manideekshithAnimation: ManideekshithAnimation;

  // Camera target
  cameraTarget: CameraTarget;

  // Actions
  setScrollProgress: (v: number) => void;
  setActiveSection: (s: string) => void;
  setLoading: (v: boolean) => void;
  setLoadingProgress: (v: number) => void;
  setMouse: (x: number, y: number) => void;
  setManideekshithAnimation: (a: ManideekshithAnimation) => void;
  setCameraTarget: (t: CameraTarget) => void;
}

export const useStore = create<PortfolioStore>()(
  subscribeWithSelector((set) => ({
    // Initial state
    scrollProgress: 0,
    activeSection: 'hero',
    isLoading: true,
    loadingProgress: 0,
    mouseX: 0,
    mouseY: 0,
    manideekshithAnimation: 'greeting',
    cameraTarget: { x: 0, y: 0, z: 5 },

    // Actions
    setScrollProgress: (v: number) => set({ scrollProgress: v }),
    setActiveSection: (s: string) => set({ activeSection: s }),
    setLoading: (v: boolean) => set({ isLoading: v }),
    setLoadingProgress: (v: number) => set({ loadingProgress: v }),
    setMouse: (x: number, y: number) => set({ mouseX: x, mouseY: y }),
    setManideekshithAnimation: (a: ManideekshithAnimation) => set({ manideekshithAnimation: a }),
    setCameraTarget: (t: CameraTarget) => set({ cameraTarget: t }),
  }))
);

// Selector hooks for performance (avoid re-renders on unrelated state changes)
export const useScrollProgress = () => useStore((s) => s.scrollProgress);
export const useActiveSection = () => useStore((s) => s.activeSection);
export const useIsLoading = () => useStore((s) => s.isLoading);
export const useLoadingProgress = () => useStore((s) => s.loadingProgress);
export const useMousePosition = () =>
  useStore((s) => ({ mouseX: s.mouseX, mouseY: s.mouseY }));
export const useManideekshithAnimation = () => useStore((s) => s.manideekshithAnimation);
export const useCameraTarget = () => useStore((s) => s.cameraTarget);
