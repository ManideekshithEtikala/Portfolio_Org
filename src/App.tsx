import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Braces, Cpu, Database, GitBranch } from 'lucide-react';
import Navigation from './components/ui/Navigation';
import Atmosphere from './components/ui/Atmosphere';
import EngineeringSection from './components/sections/EngineeringSection';
import HeroSection from './components/sections/HeroSection';
import IntroSection from './components/sections/IntroSection';
import WorkExperienceSection from './components/sections/WorkExperienceSection';
import ProjectsSection from './components/sections/ProjectsSection';
import FarewellSection from './components/sections/FarewellSection';
import ContactSection from './components/sections/ContactSection';
import { usePortfolioMotion } from './hooks/usePortfolioMotion';
export { scrollToSection } from './hooks/usePortfolioMotion';

export default function App() {
  const [paused, setPaused] = useState(false);
  const [quality, setQuality] = useState<'auto' | 'high' | 'low'>('auto');
  const { reducedMotion, progressRef } = usePortfolioMotion(paused);
  return (
    <div className={`portfolio ${paused || reducedMotion ? 'motion-paused' : ''}`}>
      <Atmosphere />
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="reading-progress" ref={progressRef} aria-hidden="true" />
      <Navigation />
      <main id="main-content" tabIndex={-1}>
        <HeroSection paused={paused} reducedMotion={reducedMotion} quality={quality} onQualityChange={setQuality} onToggleMotion={() => setPaused((value) => !value)} />
        <section id="impact" className="impact-section wrap" aria-label="Production results at Pulse Pharmaceuticals">
          <div className="impact-context"><span className="eyebrow">REAL-WORLD IMPACT</span><p>Not vanity metrics.<br /><span>Production results at Pulse.</span></p><ArrowDownRight size={22} className="muted" /></div>
          <div className="impact-stat"><div>81<span>%</span><ArrowDownRight /></div><p>Lower AI response latency</p><small>8.5s → 1.6s</small></div>
          <div className="impact-stat"><div><span>~</span>98<span>%</span><ArrowDownRight /></div><p>Less inference cost</p><small>Smarter routing. Fewer tokens.</small></div>
          <div className="impact-stat"><div>67<span>%</span><ArrowUpRight /></div><p>More system throughput</p><small>Parallel API architecture.</small></div>
        </section>
        <div className="stack-strip wrap" aria-label="Core technologies"><span className="mono muted">THE BUILDING BLOCKS</span><div><span><GitBranch />LangGraph</span><span><Cpu />LangChain</span><span><Braces />Next.js</span><span className="fastapi-icon">ϟ <b>FastAPI</b></span><span><Database />PostgreSQL</span><span className="pinecone-icon">⁙ <b>Pinecone</b></span></div></div>
        <EngineeringSection paused={paused} reducedMotion={reducedMotion} quality={quality} onToggleMotion={() => setPaused((value) => !value)} />
        <ProjectsSection />
        <IntroSection />
        <WorkExperienceSection />
        <FarewellSection />
        <ContactSection />
      </main>
    </div>
  );
}
