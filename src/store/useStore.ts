import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

interface PortfolioStore {
  // Scroll state (0 → 1 across the whole page)
  scrollProgress: number;
  activeSection: string;

  // Loading state
  isLoading: boolean;
  loadingProgress: number;

  // Mouse state, normalized to [-1, 1] with center at (0, 0)
  mouseX: number;
  mouseY: number;

  // Server-request animation: set when the user clicks a project card.
  // increments per activation so repeated clicks on the same project retrigger.
  serverRequest: { projectId: string; projectTitle: string; seq: number } | null;

  // Actions
  setScrollProgress: (v: number) => void;
  setActiveSection: (s: string) => void;
  setLoading: (v: boolean) => void;
  setLoadingProgress: (v: number) => void;
  setMouse: (x: number, y: number) => void;
  setServerRequest: (projectId: string, projectTitle: string) => void;
  clearServerRequest: () => void;
}

export const useStore = create<PortfolioStore>()(
  subscribeWithSelector((set) => ({
    scrollProgress: 0,
    activeSection: 'hero',
    isLoading: true,
    loadingProgress: 0,
    mouseX: 0,
    mouseY: 0,
    serverRequest: null,

    setScrollProgress: (v: number) => set({ scrollProgress: v }),
    setActiveSection: (s: string) => set({ activeSection: s }),
    setLoading: (v: boolean) => set({ isLoading: v }),
    setLoadingProgress: (v: number) => set({ loadingProgress: v }),
    setMouse: (x: number, y: number) => set({ mouseX: x, mouseY: y }),
    setServerRequest: (projectId: string, projectTitle: string) =>
      set((s) => ({
        serverRequest: { projectId, projectTitle, seq: (s.serverRequest?.seq ?? 0) + 1 },
      })),
    clearServerRequest: () => set({ serverRequest: null }),
  }))
);

// Selector hooks for performance (avoid re-renders on unrelated state changes)
export const useScrollProgress = () => useStore((s) => s.scrollProgress);
export const useActiveSection = () => useStore((s) => s.activeSection);
export const useIsLoading = () => useStore((s) => s.isLoading);
export const useLoadingProgress = () => useStore((s) => s.loadingProgress);
export const useMousePosition = () =>
  useStore((s) => ({ mouseX: s.mouseX, mouseY: s.mouseY }));
