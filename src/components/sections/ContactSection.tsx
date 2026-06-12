import { motion } from 'framer-motion';
import portfolioData from '../../config/portfolioData';
import ContactLinks from '../ui/ContactLinks';
import Shuffle from '../ui/Shuffle';

export function ContactSection() {
  const { name } = portfolioData;

  // Generate 30 absolute positioned particles for bottom dissolve
  const dissolveParticles = Array.from({ length: 30 }).map((_, i) => {
    const size = Math.random() * 3 + 1;
    const left = Math.random() * 100;
    const delay = Math.random() * 2;
    const duration = Math.random() * 1.5 + 1.5;
    return (
      <div
        key={`p-${i}`}
        className="absolute bottom-0 bg-green-500/40 rounded-full animate-float-up pointer-events-none"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          left: `${left}%`,
          animationDelay: `${delay}s`,
          animationDuration: `${duration}s`,
        }}
      />
    );
  });

  return (
    <section
      id="contact"
      className="relative w-full min-h-screen flex flex-col justify-between items-center py-20 px-6 select-none"
    >
      {/* Top spacer */}
      <div />

      {/* Comms Panel: Bot + Speech bubble */}
      <div className="w-full max-w-xl flex flex-col items-center space-y-8 px-6 mt-16 relative z-10">
        {/* 1. Speech bubble from AI Bot */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 30 }}
          whileInView={{ scale: 1, opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.5, type: 'spring', stiffness: 100, damping: 15 }}
          className="relative w-full p-6 text-left pointer-events-auto cyber-card font-mono"
        >
          <p className="font-mono text-[10px] text-green-400 font-bold mb-3 select-none">
            $ ssh manideekshith@aidev.io -p 2222
          </p>
          <div className="font-mono text-[9px] text-gray-500 mb-3.5 space-y-0.5 leading-tight select-none border-b border-green-500/15 pb-2">
            <div>Welcome to Mani.OS secure remote gateway!</div>
            <div>Connection: ESTABLISHED // Protocol: SECURE_SHELL</div>
          </div>

          <p className="font-mono text-xs text-green-300 font-bold uppercase tracking-wider mb-2 flex items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping mr-2" />
            Core agent response //
          </p>
          
          {/* Message */}
          <p className="font-mono text-[11px] text-gray-300 leading-relaxed mb-5 border-l-2 border-green-500/30 pl-3 py-1">
            Hello there! I'm {name}'s digital agent. The neural pathways are active. Select a protocol below to establish direct contact:
          </p>

          {/* Contact Links */}
          <ContactLinks layout="horizontal" />

          {/* Triangle pointer pointing down towards bot */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-black border-r border-b border-green-500/20 rotate-45" />
        </motion.div>

        {/* 2. Floating AI Bot (SVG + CSS custom design) */}
        <motion.div
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ type: 'spring', stiffness: 100, damping: 12, delay: 0.15 }}
          className="relative w-[100px] h-[120px]"
          style={{
            animation: 'float-badge 3.5s ease-in-out infinite',
          }}
        >
          {/* Antenna */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <div className="w-2.5 h-2.5 rounded-full bg-green-400 shadow-[0_0_10px_rgba(43,204,22,0.8)] animate-pulse" />
            <div className="w-[2px] h-4 bg-green-500/60" />
          </div>

          {/* Head */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-16 h-14 rounded-2xl bg-gradient-to-br from-green-950/80 to-black border-2 border-green-500/40 shadow-[0_0_15px_rgba(43,204,22,0.3)] flex items-center justify-center space-x-2.5">
            {/* Glowing Eyes */}
            <div className="w-3.5 h-3.5 rounded-full bg-green-400 shadow-[0_0_8px_rgba(43,204,22,0.9)] animate-pulse" />
            <div className="w-3.5 h-3.5 rounded-full bg-green-400 shadow-[0_0_8px_rgba(43,204,22,0.9)] animate-pulse" />
          </div>

          {/* Neck */}
          <div className="absolute top-[70px] left-1/2 -translate-x-1/2 w-3 h-2 bg-green-600/40" />

          {/* Body */}
          <div className="absolute top-[76px] left-1/2 -translate-x-1/2 w-12 h-10 rounded-lg bg-gradient-to-b from-green-900/60 to-black border border-green-500/20 flex items-center justify-center">
            {/* Heartbeat light */}
            <div className="w-5 h-[2px] bg-green-400 animate-pulse" />
          </div>

          {/* Left Arm */}
          <div className="absolute top-[82px] left-1 w-3.5 h-7 rounded bg-green-950/80 border border-green-500/20 origin-top rotate-12" />

          {/* Right Arm */}
          <div className="absolute top-[82px] right-1 w-3.5 h-7 rounded bg-green-950/80 border border-green-500/20 origin-top -rotate-12" />
        </motion.div>
      </div>

      {/* Bottom Container: Message, Dissolve Particles, and Footer */}
      <div className="w-full bg-black/60 backdrop-blur-md border-t border-green-500/20 relative flex flex-col items-center py-6 px-6 pointer-events-auto mt-20">
        {/* Final message */}
        <div className="flex items-center gap-2 mb-4 justify-center flex-wrap select-none">
          <Shuffle
            text="Thanks for visiting. Now go build the future."
            shuffleDirection="down"
            duration={0.6}
            stagger={0.02}
            shuffleTimes={2}
            triggerOnce={false}
            className="font-display text-2xl md:text-3xl text-green-400 tracking-widest font-extrabold uppercase"
          />
          <span className="text-2xl md:text-3xl animate-pulse">✨</span>
        </div>

        {/* Footer text */}
        <div className="text-center font-mono text-[10px] text-gray-600 space-y-1">
          <p>
            Built with React 18, Three.js (R3F) &amp; GSAP &bull; Customized with RuFlow
          </p>
          <p className="text-[9px] text-gray-700">
            &copy; {new Date().getFullYear()} {name} &bull; All systems operational.
          </p>
        </div>

        {/* Dissolve Particles */}
        <div className="absolute bottom-0 left-0 w-full h-24 overflow-hidden pointer-events-none z-0">
          {dissolveParticles}
        </div>
      </div>
    </section>
  );
}

export default ContactSection;
