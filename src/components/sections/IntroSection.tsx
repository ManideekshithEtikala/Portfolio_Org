import React, { useState } from 'react';
import { motion } from 'framer-motion';
import portfolioData from '../../config/portfolioData';
import SkillBadge from '../ui/SkillBadge';
import sounds from '../../lib/sounds';

export function IntroSection() {
  const { name, title, tagline, bio, skills } = portfolioData;

  // Terminal state
  const [terminalLines, setTerminalLines] = useState<string[]>([
    'visitor@manideekshith.ai:~$ systemctl status manideekshith.os',
    '● manideekshith.os - AI Engineer Portfolio Console Core',
    '   Loaded: active (running) since Mon 2026-06-08',
    '   Status: "Swarm orchestrator connected and listening..."',
    'visitor@manideekshith.ai:~$ _'
  ]);
  const [activeCmd, setActiveCmd] = useState<string | null>(null);

  const runCommand = (cmd: string, responseLines: string[]) => {
    if (activeCmd) return; // Wait for current command to finish
    sounds.playClick();
    setActiveCmd(cmd);

    // 1. Print the prompt line immediately
    setTerminalLines((prev) => [
      ...prev.filter(line => line !== 'visitor@manideekshith.ai:~$ _'),
      `visitor@manideekshith.ai:~$ run ${cmd}`,
      'Connecting to core neural network...'
    ]);

    // 2. Print output lines one by one to simulate live terminal stdout
    responseLines.forEach((text, index) => {
      setTimeout(() => {
        setTerminalLines((prev) => {
          const base = prev.filter(line => line !== 'visitor@manideekshith.ai:~$ _');
          // Replace the connecting placeholder on the first line
          if (index === 0) {
            return [...base.slice(0, -1), text];
          }
          return [...base, text];
        });

        // Add prompt marker at the very end
        if (index === responseLines.length - 1) {
          setTimeout(() => {
            setTerminalLines((prev) => [...prev, 'visitor@manideekshith.ai:~$ _']);
            setActiveCmd(null);
          }, 200);
        }
      }, (index + 1) * 350);
    });
  };

  const handleDiagnose = () => {
    runCommand('diagnose_system', [
      '● [OK] Secure RuFlow SSL handshake completed.',
      '● [OK] WebGL 2.0 active (Draco + Meshopt rendering).',
      '● [OK] Portrait key lights: 100% intensity.',
      '● [INFO] Target focus: LLM finetuning, RAG, Swarm design.',
      '● [STATUS] Diagnostic: 100% operational. All systems green.'
    ]);
  };

  const handleToolbox = () => {
    runCommand('retrieve_toolbox', [
      '● [INFO] Querying active workspace modules...',
      '● [TECH] ML Core: PyTorch, HuggingFace, NumPy',
      '● [TECH] Orchestration: RuFlow, LangChain, Autogen, MCP',
      '● [TECH] Infrastructure: AWS, Docker, Kubernetes, Redis',
      '● [TECH] Web Graphics: React 18, Three.js, R3F, GSAP'
    ]);
  };

  const handlePingSwarm = () => {
    runCommand('ping_ruflow_agents', [
      '● [PING] Pinging RuFlow MCP agent pool...',
      '● [OK] Connection active (ping latency: 12ms).',
      '● [OK] Swarm synchronized: 4 active agents in background.',
      '● [ROLE] Agent-1 (Codebase Researcher) - IDLE',
      '● [ROLE] Agent-2 (Synthesizer Orchestrator) - RUNNING'
    ]);
  };

  return (
    <section
      id="intro"
      className="relative w-full min-h-screen flex flex-col md:flex-row items-center justify-between py-28 px-6 md:px-20 select-none gap-12"
    >
      {/* LEFT COLUMN: Profile Bio & Skills */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="w-full md:w-[46%] p-8 text-left relative z-10 pointer-events-auto cyber-card font-mono"
        onMouseEnter={() => sounds.playHover()}
      >
        <div className="space-y-6 relative z-10">
          <div>
            <div className="text-green-400 font-bold text-xs select-none">$ whoami</div>
            <h2 className="font-display text-4xl md:text-5xl text-white font-extrabold uppercase tracking-wide leading-none mt-1.5">
              {name}
            </h2>
          </div>
          
          <div>
            <div className="text-green-400 font-bold text-xs select-none">$ cat role.md</div>
            <h3 className="text-sm md:text-base text-green-300 font-medium mt-1">
              {title} &mdash; <span className="text-gray-400">{tagline}</span>
            </h3>
          </div>

          <div>
            <div className="text-green-400 font-bold text-xs select-none">$ run fetch_bio.sh</div>
            <p className="text-xs md:text-sm text-gray-300 leading-relaxed mt-1 border-l-2 border-green-500/30 pl-3 py-1">
              {bio}
            </p>
          </div>
          
          <div>
            <div className="text-green-400 font-bold text-xs select-none">$ cat skills.json</div>
            <div className="flex flex-wrap gap-2.5 mt-2.5">
              {skills.map((skill, index) => (
                <SkillBadge key={skill} skill={skill} delay={0.1 + index * 0.05} />
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* RIGHT COLUMN: Interactive Terminal Widget */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
        className="w-full md:w-[48%] flex flex-col space-y-4 relative z-10 text-left pointer-events-auto"
        onMouseEnter={() => sounds.playHover()}
      >
        {/* Futuristic Terminal Window using cyber-card-static */}
        <div className="w-full cyber-card-static font-mono text-[10px] md:text-xs">
          {/* Console Area */}
          <div className="p-5 h-[230px] md:h-[260px] overflow-y-auto space-y-2 leading-relaxed text-gray-300 bg-[#000000]/95">
            {terminalLines.map((line, idx) => (
              <div
                key={idx}
                className={
                  line.startsWith('visitor@')
                    ? 'text-green-400 font-bold'
                    : line.startsWith('● [OK]')
                    ? 'text-green-400'
                    : line.startsWith('● [INFO]')
                    ? 'text-green-300 font-semibold'
                    : line.startsWith('● [TECH]')
                    ? 'text-green-500'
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
          <button
            onClick={handleDiagnose}
            disabled={activeCmd !== null}
            onMouseEnter={() => sounds.playHover()}
            className={`px-3 py-1.5 rounded border font-mono text-[9px] uppercase tracking-wider transition-all duration-300 ${
              activeCmd
                ? 'opacity-40 cursor-not-allowed border-gray-800 text-gray-600 bg-transparent'
                : 'border-green-500/20 bg-green-950/10 text-green-400 hover:border-green-400 hover:bg-green-950/30'
            }`}
          >
            &gt; run diagnose_system
          </button>
          <button
            onClick={handleToolbox}
            disabled={activeCmd !== null}
            onMouseEnter={() => sounds.playHover()}
            className={`px-3 py-1.5 rounded border font-mono text-[9px] uppercase tracking-wider transition-all duration-300 ${
              activeCmd
                ? 'opacity-40 cursor-not-allowed border-gray-800 text-gray-600 bg-transparent'
                : 'border-green-500/20 bg-green-950/10 text-green-400 hover:border-green-400 hover:bg-green-950/30'
            }`}
          >
            &gt; run retrieve_toolbox
          </button>
          <button
            onClick={handlePingSwarm}
            disabled={activeCmd !== null}
            onMouseEnter={() => sounds.playHover()}
            className={`px-3 py-1.5 rounded border font-mono text-[9px] uppercase tracking-wider transition-all duration-300 ${
              activeCmd
                ? 'opacity-40 cursor-not-allowed border-gray-800 text-gray-600 bg-transparent'
                : 'border-green-500/20 bg-green-950/10 text-green-400 hover:border-green-400 hover:bg-green-950/30'
            }`}
          >
            &gt; run ping_ruflow_agents
          </button>
        </div>
      </motion.div>
    </section>
  );
}

export default IntroSection;
