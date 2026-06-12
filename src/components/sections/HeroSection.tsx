import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store/useStore';
import { sounds } from '../../lib/sounds';
import Shuffle from '../ui/Shuffle';
import DecryptedText from '../ui/DecryptedText';
import portfolioData from '../../config/portfolioData';

export function HeroSection() {
  const setManideekshithAnimation = useStore((s) => s.setManideekshithAnimation);
  const [greetingVisible, setGreetingVisible] = useState(false);

  useEffect(() => {
    // Wave on mount
    setManideekshithAnimation('greeting');

    // Fade greeting in after 0.5s
    const greetingInTimer = setTimeout(() => {
      setGreetingVisible(true);
    }, 500);

    return () => {
      clearTimeout(greetingInTimer);
    };
  }, [setManideekshithAnimation]);

  const handleScrollClick = () => {
    sounds.playClick();
    document.getElementById('intro')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative w-full h-screen min-h-screen flex flex-col justify-between items-center py-10 px-6 select-none pointer-events-none"
    >
      {/* Top-left: Watermark Logo */}
      <div className="w-full max-w-7xl flex justify-start items-center z-10">
        <span className="font-display text-xl tracking-widest text-white/30 uppercase font-bold">
          {portfolioData.name.split(' ')[0].toUpperCase()} <span className="text-green-500/50">//</span> {portfolioData.title.toUpperCase()}
        </span>
      </div>

      {/* Center greeting panel */}
      <div className="flex flex-col items-center justify-center flex-grow z-10 w-full px-6 pointer-events-auto">
        <AnimatePresence>
          {greetingVisible && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="text-center space-y-4"
            >
              <DecryptedText
                text="Hello Developers"
                animateOn="mount"
                revealDirection="center"
                speed={30}
                maxIterations={3}
                className="font-display text-5xl md:text-7xl lg:text-8xl text-white tracking-widest leading-none font-bold uppercase drop-shadow-[0_0_20px_rgba(43,204,22,0.6)]"
                encryptedClassName="font-display text-5xl md:text-7xl lg:text-8xl text-green-500 tracking-widest leading-none font-bold uppercase opacity-80"
                parentClassName="block"
              />
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                transition={{ delay: 0.9, duration: 0.6 }}
                className="font-mono text-xs md:text-sm text-green-400 mt-2 tracking-[0.25em] uppercase"
              >
                Welcome to my interactive 3D portfolio
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom status indicator and scroll prompt */}
      <div className="w-full flex flex-col items-center space-y-5 z-10">
        {/* Pulsing Status Dot */}
        <div className="flex items-center space-x-2.5 px-4 py-1.5 rounded-full border border-green-500/20 bg-green-950/10 backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span className="font-mono text-[9px] md:text-[10px] text-green-300/80 tracking-widest uppercase">
            Available for opportunities
          </span>
        </div>

        {/* Scroll prompt */}
        <div
          onClick={handleScrollClick}
          onMouseEnter={() => sounds.playHover()}
          className="flex flex-col items-center space-y-2 cursor-pointer pointer-events-auto transition-transform hover:scale-105"
        >
          <span className="font-mono text-[9px] text-green-400/70 tracking-widest uppercase">
            Scroll to explore
          </span>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="text-green-500 font-bold text-sm"
          >
            ▼
          </motion.span>
        </div>
      </div>
    </section>
  );
}
export default HeroSection;
