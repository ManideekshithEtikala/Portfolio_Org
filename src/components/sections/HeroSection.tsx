import { Component, lazy, Suspense, useCallback, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowDownRight, ArrowUpRight, Cpu, Github, Linkedin, Pause, Play } from 'lucide-react';
import portfolioData from '../../config/portfolioData';

const ComputeCore = lazy(() => import('../three/ComputeCore'));
type Quality = 'auto' | 'high' | 'low';

function CoreFallback() {
  return <div className="core-fallback" aria-hidden="true"><div className="fallback-orbit" /><div className="fallback-board"><Cpu strokeWidth={1} /><span>NEURAL ENGINE</span><small>ME / 01</small></div><div className="fallback-base" /></div>;
}

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? <CoreFallback /> : this.props.children; }
}

interface HeroProps { paused: boolean; reducedMotion: boolean; quality: Quality; onQualityChange: (quality: Quality) => void; onToggleMotion: () => void }

export default function HeroSection({ paused, reducedMotion, quality, onQualityChange, onToggleMotion }: HeroProps) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => setFailed(true), []);

  return (
    <section id="hero" className="hero-section wrap" aria-labelledby="hero-heading">
      <div className="hero-topline"><span><span className="status-dot" /> OPEN TO FULL-TIME OPPORTUNITIES</span><span className="hero-location">BASED IN INDIA <span className="muted">/</span> BUILDING EVERYWHERE</span></div>
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow"><span className="accent">//</span> AI ENGINEER & FULL-STACK DEVELOPER</p>
          <h1 id="hero-heading">Intelligence.<br /><span>Engineered</span><br />for real life<span className="heading-dot">.</span></h1>
          <p className="hero-intro">Hey, I’m <strong>Manideekshith Etikala.</strong></p>
          <p className="hero-description">I turn language models into products people actually use.<br className="desktop-break" /> From the agent’s first thought to the last pixel on screen.</p>
          <div className="hero-actions">
            <a href="#projects" className="button button-primary">Explore my work <ArrowDownRight size={18} /></a>
            <a href="#contact" className="button button-quiet">Let’s build something <ArrowUpRight size={17} /></a>
          </div>
          <div className="hero-socials"><span className="mono muted">FIND ME ON</span><a href={portfolioData.social.github} target="_blank" rel="noopener noreferrer"><Github size={15} /> GitHub <ArrowUpRight size={12} /></a><a href={portfolioData.social.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={15} /> LinkedIn <ArrowUpRight size={12} /></a></div>
        </div>
        <div className="hero-visual">
          <div className="visual-grid" aria-hidden="true" />
          <div className="hero-orbit orbit-outer" aria-hidden="true" /><div className="hero-orbit orbit-inner" aria-hidden="true" />
          <span className="hero-corner corner-tl" aria-hidden="true" /><span className="hero-corner corner-br" aria-hidden="true" />
          <div className="visual-caption mono"><span className="crosshair">+</span> SYSTEM_01 <span className="muted">/ THE AI ENGINEERING LAB</span></div>
          <div className="core-scene" role="img" aria-label="Interactive 3D AI lab: an exploded compute core with circuit boards, an orbiting neural network, and a floating vector memory module">
            <SceneBoundary onError={handleError}>
              <Suspense fallback={<CoreFallback />}>
                {!failed ? <ComputeCore paused={paused || reducedMotion} quality={quality} onReady={handleReady} onError={handleError} /> : <CoreFallback />}
              </Suspense>
            </SceneBoundary>
          </div>
          <div className="core-label label-top"><span>01 / NEURAL NETWORK</span><small>STATEFUL AGENT SYSTEMS</small><i /></div>
          <div className="core-label label-bottom"><i /><span>02 / VECTOR MEMORY</span><small>CONTEXT THAT PERSISTS</small></div>
          <span className="core-interaction-hint mono">MOVE TO EXPLORE <span>↗</span> SCROLL TO DECONSTRUCT</span>
          <div className="core-bottom"><span className="mono"><span className="status-dot" />{failed ? 'STATIC PREVIEW' : ready ? 'REAL-TIME RENDER' : 'INITIALIZING CORE'}</span><span className="mono muted">WEBGL / R3F</span></div>
          <div className="visual-controls">
            <button className="motion-button" onClick={onToggleMotion} aria-pressed={paused} disabled={reducedMotion} aria-label={reducedMotion ? 'Reduced motion enabled by your device' : paused ? 'Enable animations' : 'Pause animations'}>{paused || reducedMotion ? <Play size={12} /> : <Pause size={12} />} {reducedMotion ? 'Reduced motion' : paused ? 'Motion off' : 'Motion on'}</button>
            <label className="quality-select">Graphics <select aria-label="Graphics quality" value={quality} onChange={(event) => onQualityChange(event.target.value as Quality)}><option value="auto">Auto</option><option value="high">High</option><option value="low">Eco</option></select></label>
          </div>
        </div>
      </div>
      <div className="hero-bottom"><p className="mono"><span className="accent">↳</span> NOT JUST PROTOTYPES. <span className="muted">PRODUCTION.</span></p><a href="#engineering" className="scroll-cue mono"><span className="scroll-mouse" aria-hidden="true"><i /></span>SCROLL INTO THE SYSTEM <ArrowDown size={14} /></a></div>
    </section>
  );
}
