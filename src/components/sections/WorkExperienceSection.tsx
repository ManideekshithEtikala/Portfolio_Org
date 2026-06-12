import { motion } from 'framer-motion';
import portfolioData from '../../config/portfolioData';
import { sounds } from '../../lib/sounds';
import Shuffle from '../ui/Shuffle';

export function WorkExperienceSection() {
  return (
    <section
      id="experience"
      className="relative w-full min-h-screen flex items-center justify-start py-28 px-6 md:px-20 select-none"
    >
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        onMouseEnter={() => sounds.playHover()}
        className="w-full md:w-[48%] p-8 text-left relative z-10 pointer-events-auto cyber-card font-mono"
      >
        <div className="space-y-6 relative z-10">
          <div>
            <div className="text-green-400 font-bold text-xs select-none">$ history | grep "experience"</div>
            <span className="font-mono text-xs text-green-300 tracking-[0.25em] uppercase block mt-2 mb-1">
              Chronology of Building
            </span>
            <Shuffle
              text="EXPERIENCE"
              shuffleDirection="right"
              duration={0.4}
              stagger={0.02}
              shuffleTimes={2}
              triggerOnce={false}
              className="font-display text-4xl md:text-5xl text-green-400 font-extrabold tracking-wider uppercase"
            />
          </div>

          <div className="relative pl-6 border-l border-green-500/25 space-y-8 py-2">
            {portfolioData.workExperience.map((exp, idx) => (
              <div key={exp.id} className="relative group">
                {/* Timeline node in green */}
                <div className="absolute -left-[31px] top-1.5 w-[10px] h-[10px] rounded-full bg-green-400 border border-black shadow-[0_0_10px_rgba(43,204,22,0.8)] group-hover:scale-125 transition-transform duration-300" />

                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded bg-green-950/40 border border-green-500/30 text-[9px] font-mono text-green-300">
                    {exp.period}
                  </span>
                  <span className="text-[10px] font-mono text-gray-500">
                    {exp.location}
                  </span>
                </div>

                <h3 className="font-display text-2xl text-green-400 font-bold tracking-wide uppercase leading-tight">
                  {exp.company}
                </h3>
                <h4 className="font-mono text-xs text-green-300 font-semibold tracking-wide mt-0.5">
                  [OK] ROLE: {exp.role.toUpperCase()}
                </h4>

                <ul className="mt-3 space-y-1.5 pl-1">
                  {exp.highlights.map((highlight, hIdx) => (
                    <li key={hIdx} className="font-mono text-[11px] text-white leading-normal flex items-start">
                      <span className="text-green-400 font-bold mr-2 select-none">+</span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export default WorkExperienceSection;
