import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../store/useStore';
import { sounds } from '../../lib/sounds';
import { scrollToSection } from '../../App';

const SECTIONS = [
  { id: 'hero', label: '01. HERO' },
  { id: 'intro', label: '02. INTRO' },
  { id: 'experience', label: '03. CHRONO' },
  { id: 'projects', label: '04. WORK' },
  { id: 'farewell', label: '05. ECHO' },
  { id: 'contact', label: '06. COMMS' },
];

export function HudOverlay() {
  const activeSection = useStore((s) => s.activeSection);

  // Scroll % updates ~60×/sec — write it straight to the DOM node instead of
  // re-rendering the whole HUD on every scroll frame
  const scrollValueRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf: number;
    const tick = () => {
      if (scrollValueRef.current) {
        scrollValueRef.current.textContent = `${Math.round(useStore.getState().scrollProgress * 100)}%`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleNavClick = (id: string) => {
    sounds.playClick();
    scrollToSection(id);
  };

  // Room alert: shows while the 3D room runs a server-request animation
  const serverRequest = useStore((s) => s.serverRequest);

  return (
    <>
      {/* ── 1. TOP BAR HUD STATUS ── */}
      <div className="fixed top-0 left-0 w-full z-40 px-6 py-4 pointer-events-none select-none flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent">
        {/* Left: System Identification */}
        <div className="flex items-center space-x-3 pointer-events-auto">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
          <span className="font-mono text-[9px] md:text-[10px] text-white/50 tracking-widest uppercase">
            CORE_AGENT // <span className="text-green-400 font-bold">MANI.OS_v3.7</span>
          </span>
        </div>

        {/* Center: Dynamic Status Indicator / room alert */}
        <AnimatePresence>
          {serverRequest ? (
            <motion.div
              key="alert"
              initial={{ opacity: 0, y: -12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              className="flex items-center space-x-2 border border-amber-400/40 bg-amber-500/10 px-3 py-1 rounded-full backdrop-blur-md shadow-[0_0_18px_rgba(255,209,102,0.25)]"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-400"></span>
              </span>
              <span className="font-mono text-[8px] text-amber-300 tracking-[0.2em] uppercase animate-pulse">
                Requesting server: {serverRequest.projectTitle.slice(0, 28)}
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="hidden md:flex items-center space-x-2 border border-green-500/20 bg-green-950/10 px-3 py-1 rounded-full backdrop-blur-md"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span>
              </span>
              <span className="font-mono text-[8px] text-green-300 tracking-[0.2em] uppercase">
                Orchestrator Swarm Online
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right: Technical Metadata */}
        <div className="font-mono text-[8px] text-white/40 tracking-wider text-right uppercase">
          <div>LAT: 37.7749 // LNG: -122.4194</div>
          <div className="text-green-400/50">SCROLL: <span ref={scrollValueRef}>0%</span></div>
        </div>
      </div>

      {/* ── 2. VERTICAL FLOATING INDEX NAV (LEFT SIDEBAR) ── */}
      <div className="fixed left-6 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col space-y-5 select-none pointer-events-none">
        <div className="relative pl-4 border-l border-white/10 py-2 flex flex-col space-y-4">
          {SECTIONS.map((section, idx) => {
            const isActive = activeSection === section.id;
            return (
              <div
                key={section.id}
                onClick={() => handleNavClick(section.id)}
                onMouseEnter={() => sounds.playHover()}
                className="pointer-events-auto cursor-pointer group flex items-center space-x-3 text-left"
              >
                {/* Dynamic index dot */}
                <div
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'bg-green-400 scale-150 shadow-[0_0_8px_rgba(43,204,22,0.8)]'
                      : 'bg-white/20 group-hover:bg-white/50'
                  }`}
                />
                
                {/* Floating label */}
                <span
                  className={`font-mono text-[9px] tracking-widest transition-all duration-300 ${
                    isActive
                      ? 'text-green-400 font-bold'
                      : 'text-white/30 group-hover:text-white/60'
                  }`}
                >
                  {section.label}
                </span>
              </div>
            );
          })}

          {/* Glowing slide bar indicating progress */}
          <motion.div
            className="absolute left-[-1px] w-[1px] bg-gradient-to-b from-green-400 to-emerald-500 shadow-[0_0_8px_rgba(43,204,22,0.8)]"
            style={{
              height: '35px',
            }}
            animate={{
              y: SECTIONS.findIndex((s) => s.id === activeSection) * 29,
            }}
            transition={{ type: 'spring', stiffness: 150, damping: 20 }}
          />
        </div>
      </div>    </>
  );
}
export default HudOverlay;
