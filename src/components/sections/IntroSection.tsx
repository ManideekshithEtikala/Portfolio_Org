import React, { useState } from 'react';
import { motion } from 'framer-motion';
import portfolioData from '../../config/portfolioData';
import SkillBadge from '../ui/SkillBadge';
import sounds from '../../lib/sounds';

const PROMPT = 'visitor@manideekshith.ai:~$';

export function IntroSection() {
  const { name, title, tagline, bio, introHeadline, focusAreas, skills } = portfolioData;

  // Terminal state
  const [terminalLines, setTerminalLines] = useState<string[]>([
    `${PROMPT} systemctl status manideekshith.os`,
    '● manideekshith.os — agentic systems · full-stack · RAG',
    '   Loaded: active (running) since 2024',
    '   Status: "Multi-agent RAG pipeline booting up..."',
    `${PROMPT} _`,
  ]);
  const [activeCmd, setActiveCmd] = useState<string | null>(null);

  const runCommand = (cmd: string, responseLines: string[]) => {
    if (activeCmd) return; // Wait for current command to finish
    sounds.playClick();
    setActiveCmd(cmd);

    // 1. Print the prompt line immediately
    setTerminalLines((prev) => [
      ...prev.filter((line) => line !== `${PROMPT} _`),
      `${PROMPT} run ${cmd}`,
      'Connecting to core neural network...',
    ]);

    // 2. Print output lines one by one to simulate live terminal stdout
    responseLines.forEach((text, index) => {
      setTimeout(() => {
        setTerminalLines((prev) => {
          const base = prev.filter((line) => line !== `${PROMPT} _`);
          // Replace the connecting placeholder on the first output line
          if (index === 0) {
            return [...base.slice(0, -1), text];
          }
          return [...base, text];
        });

        // Re-add prompt marker at the very end
        if (index === responseLines.length - 1) {
          setTimeout(() => {
            setTerminalLines((prev) => [...prev, `${PROMPT} _`]);
            setActiveCmd(null);
          }, 200);
        }
      }, (index + 1) * 350);
    });
  };

  const handleWhoami = () => {
    runCommand('whoami --deep', [
      '● [WHO]  Manideekshith Etikala — AI Engineer.',
      '● [NOW]  Building: multi-agent RAG pipeline over Darwinbox HR data.',
      '● [HOW]  Agents interview employees → structured JDs → performance reviews.',
      '● [GOAL] Help admins & employees understand their work and improve it.',
      '● [STATUS] Graduating June 2026 · open to AI / full-stack roles.',
    ]);
  };

  const handleStack = () => {
    runCommand('cat stack.yaml', [
      '● [AGENTS] LangGraph, LangChain, stateful orchestration',
      '● [API]    FastAPI, Python, PostgreSQL, Pinecone',
      '● [WEB]    Next.js, React, MERN, Tailwind',
      '● [OPS]    Docker, Vercel, Render, AWS',
      '● [3D]     Three.js, R3F, GLSL shaders, GSAP',
    ]);
  };

  const handlePingRag = () => {
    runCommand('ping rag-pipeline', [
      '● [PING] Darwinbox KRA/KPI vector index...',
      '● [OK]   Pinecone index reachable (12ms).',
      '● [OK]   3 agents active: interviewer · jd-writer · analyst',
      '● [FLOW] interview → JD → darwinbox_api → performance review',
      '● [NEXT] Admin & employee self-insight dashboards.',
    ]);
  };

  const commands = [
    { label: '> run whoami --deep', fn: handleWhoami, cmd: 'whoami' },
    { label: '> run cat stack.yaml', fn: handleStack, cmd: 'stack' },
    { label: '> run ping rag-pipeline', fn: handlePingRag, cmd: 'ping' },
  ];

  return (
    <section
      id="intro"
      className="relative w-full min-h-screen flex flex-col items-center justify-center py-28 px-6 md:px-20 select-none gap-12"
    >
      {/* HEADER: who I am, in plain words */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="w-full max-w-6xl text-left relative z-10 pointer-events-auto"
      >
        <div className="text-green-400 font-bold text-xs font-mono select-none">$ whoami</div>
        <h2 className="font-display text-4xl md:text-6xl text-white font-extrabold uppercase tracking-wide leading-none mt-1.5">
          {name}
        </h2>
        <p className="font-mono text-xs md:text-sm text-green-300 font-medium mt-3 tracking-wide uppercase">
          {title}
        </p>
        <p className="font-body text-sm md:text-base text-white mt-4 max-w-3xl leading-relaxed">
          {introHeadline}
        </p>
        <p className="font-mono text-xs md:text-sm text-gray-400 leading-relaxed mt-3 max-w-3xl border-l-2 border-green-500/30 pl-3 py-1">
          {bio}
        </p>
      </motion.div>

      {/* FOCUS AREA CARDS: what I actually build */}
      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-5 relative z-10">
        {focusAreas.map((area, idx) => (
          <motion.div
            key={area.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.6, delay: idx * 0.08, ease: 'easeOut' }}
            onMouseEnter={() => sounds.playHover()}
            className="p-6 text-left relative z-10 pointer-events-auto cyber-card"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="px-2 py-0.5 rounded bg-green-950/40 border border-green-500/30 text-[9px] font-mono text-green-300 tracking-widest">
                {area.label}
              </span>
              <span className="font-mono text-[9px] text-gray-600 select-none">module_0{idx + 1}</span>
            </div>
            <h3 className="font-display text-2xl text-green-400 font-bold tracking-wide uppercase">
              {area.title}
            </h3>
            <p className="font-body text-xs md:text-sm text-gray-300 leading-relaxed mt-2">
              {area.description}
            </p>
            <ul className="mt-3 space-y-1.5">
              {area.points.map((point, pIdx) => (
                <li key={pIdx} className="font-mono text-[10px] md:text-[11px] text-white leading-normal flex items-start">
                  <span className="text-green-400 font-bold mr-2 select-none">+</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      {/* INTERACTIVE TERMINAL */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
        className="w-full max-w-4xl flex flex-col space-y-4 relative z-10 text-left pointer-events-auto"
        onMouseEnter={() => sounds.playHover()}
      >
        <div className="w-full cyber-card-static font-mono text-[10px] md:text-xs">
          <div className="p-5 h-[210px] md:h-[240px] overflow-y-auto space-y-2 leading-relaxed text-gray-300 bg-[#000000]/95">
            {terminalLines.map((line, idx) => (
              <div
                key={idx}
                className={
                  line.startsWith('visitor@')
                    ? 'text-green-400 font-bold'
                    : line.startsWith('● [OK]')
                    ? 'text-green-400'
                    : line.startsWith('● [')
                    ? 'text-green-300 font-semibold'
                    : 'text-gray-300'
                }
              >
                {line}
              </div>
            ))}
          </div>
        </div>

        {/* Command chips row */}
        <div className="flex flex-wrap gap-2 pt-1 pointer-events-auto">
          {commands.map(({ label, fn, cmd }) => (
            <button
              key={cmd}
              onClick={fn}
              disabled={activeCmd !== null}
              onMouseEnter={() => sounds.playHover()}
              className={`px-3 py-1.5 rounded border font-mono text-[9px] uppercase tracking-wider transition-all duration-300 ${
                activeCmd
                  ? 'opacity-40 cursor-not-allowed border-gray-800 text-gray-600 bg-transparent'
                  : 'border-green-500/20 bg-green-950/10 text-green-400 hover:border-green-400 hover:bg-green-950/30'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* SKILLS */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-6xl relative z-10 pointer-events-auto"
      >
        <div className="text-green-400 font-bold text-xs font-mono select-none mb-2.5">$ cat skills.json</div>
        <div className="flex flex-wrap gap-2.5">
          {skills.map((skill, index) => (
            <SkillBadge key={skill} skill={skill} delay={0.1 + index * 0.05} />
          ))}
        </div>
        <p className="font-mono text-[10px] text-gray-500 mt-4 select-none">
          {tagline}
        </p>
      </motion.div>
    </section>
  );
}

export default IntroSection;
