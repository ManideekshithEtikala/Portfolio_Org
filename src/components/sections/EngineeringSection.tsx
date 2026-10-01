import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUpRight, Box, Braces, Cpu, Database, GitBranch, Layers, Pause, Play } from 'lucide-react';
import { scrollToSection } from '../../hooks/usePortfolioMotion';

const EngineeringScene = lazy(() => import('../three/EngineeringScene'));
const chapters = [
  { label: 'Context', icon: Layers, title: 'Start with the right context.', description: 'Turn unstructured information into something a model can use. Clean inputs, thoughtful chunking, and the context that actually matters.', stack: ['Python', 'Document processing', 'Embeddings'], code: '01 / UNDERSTAND', signal: 'RAW INFORMATION → USEFUL CONTEXT' },
  { label: 'Memory', icon: Database, title: 'Give intelligence a memory.', description: 'Combine relational truth with semantic retrieval. Ground each response in relevant knowledge—not just whatever the model remembers.', stack: ['PostgreSQL', 'Pinecone', 'Production RAG'], code: '02 / RETRIEVE', signal: 'QUERY → VECTOR SEARCH → GROUNDED ANSWER' },
  { label: 'Reasoning', icon: GitBranch, title: 'Build agents that take action.', description: 'Connect reasoning, tools, and state. Orchestrate multi-turn agents that choose the next step, evaluate their work, and carry a task forward.', stack: ['LangGraph', 'LangChain', 'Tool calling'], code: '03 / ORCHESTRATE', signal: 'PLAN → CALL TOOLS → EVALUATE → ITERATE' },
  { label: 'Product', icon: Braces, title: 'Make the whole thing useful.', description: 'Serve the intelligence through reliable APIs and a clear interface. Because a working model is only the beginning of a working product.', stack: ['FastAPI', 'Next.js', 'Vercel / Render'], code: '04 / SHIP', signal: 'INTELLIGENCE → API → USER EXPERIENCE' },
];

function BlueprintFallback() {
  return <div className="engineering-fallback" aria-hidden="true"><div className="fallback-platform" /><div className="fallback-module module-memory"><Database /><span>MEMORY</span></div><div className="fallback-module module-agent"><Cpu /><span>AGENT</span></div><div className="fallback-module module-api"><Braces /><span>PRODUCT</span></div></div>;
}
class WorkflowBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? <BlueprintFallback /> : this.props.children; }
}

interface Props { paused: boolean; reducedMotion: boolean; quality: 'auto' | 'high' | 'low'; onToggleMotion: () => void }

export default function EngineeringSection({ paused, reducedMotion, quality, onToggleMotion }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const lastChapter = useRef(0);
  const [chapter, setChapter] = useState(0);
  const [loadScene, setLoadScene] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [shortViewport, setShortViewport] = useState(() => window.innerHeight < 700);
  const staticMode = reducedMotion || shortViewport;
  const current = chapters[chapter];
  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const update = () => setShortViewport(window.innerHeight < 700);
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setLoadScene(true); observer.disconnect(); }
    }, { rootMargin: '350px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (staticMode) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const host = track.current;
      const panel = stage.current;
      if (!host || !panel) return;
      const top = Number.parseFloat(getComputedStyle(panel).top) || 0;
      const p = Math.max(0, Math.min(1, (top - host.getBoundingClientRect().top) / Math.max(1, host.offsetHeight - panel.offsetHeight)));
      progress.current = p;
      panel.style.setProperty('--workflow-progress', String(p));
      const next = Math.min(3, Math.round(p * 3));
      if (next !== lastChapter.current) { lastChapter.current = next; setChapter(next); }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); };
  }, [staticMode]);

  function selectChapter(index: number) {
    if (staticMode) {
      progress.current = index / 3;
      lastChapter.current = index;
      setChapter(index);
      stage.current?.style.setProperty('--workflow-progress', String(index / 3));
      return;
    }
    scrollToSection(`engineering-step-${index}`);
  }

  return (
    <section id="engineering" className={`engineering-section ${staticMode ? 'is-static' : ''}`} aria-labelledby="engineering-heading">
      <div className="wrap engineering-heading" data-reveal><div><p className="eyebrow"><span className="accent">INSIDE THE SYSTEM /</span> AN INTERACTIVE 3D WALKTHROUGH</p><h2 id="engineering-heading">Not just a model.<br /><span className="text-muted">An entire ecosystem.</span></h2></div><p>Scroll to follow the intelligence.<br /><span>From the first input to a product that ships.</span><ArrowDown size={18} /></p></div>
      <div className="engineering-track wrap" ref={track}>
        {!staticMode && <div className="chapter-anchors" aria-hidden="true">{chapters.map((item, i) => <span key={item.label} id={`engineering-step-${i}`} style={{ top: `${i / 3 * 100}%` }} />)}</div>}
        <div className="engineering-stage" ref={stage} data-chapter={chapter}>
          <div className="engineering-stage-top"><span><Box size={13} /> SYSTEM ARCHITECTURE <span className="muted">/ 3D</span></span><span className="mono"><span className="status-dot" />{failed ? 'BLUEPRINT PREVIEW' : ready ? 'INTERACTIVE MODEL' : 'PREPARING SCENE'}</span></div>
          <div className="engineering-layout">
            <div className="engineering-copy"><span className="chapter-code mono">{current.code}</span><div className="chapter-copy" key={chapter}><h3>{current.title}</h3><p>{current.description}</p><div className="tags">{current.stack.map((item) => <span key={item}>{item}</span>)}</div></div><p className="engineering-principle mono">THE WAY I THINK ABOUT AI ENGINEERING.</p><a href="#projects" className="text-link">See it in my work <ArrowUpRight size={15} /></a></div>
            <div className="engineering-visual"><div className="engineering-floor" aria-hidden="true" /><div className="engineering-canvas" role="img" aria-label="Three-dimensional AI architecture with context storage, vector memory, agent orchestration, and an API product terminal"><WorkflowBoundary onError={handleError}><Suspense fallback={<BlueprintFallback />}>{loadScene && !failed ? <EngineeringScene key={staticMode || paused ? `static-${chapter}` : 'scroll'} progress={progress} paused={paused || reducedMotion} quality={quality} onReady={handleReady} onError={handleError} /> : <BlueprintFallback />}</Suspense></WorkflowBoundary></div><div className="scene-coordinate mono">X / CONTEXT<span>Y / INTELLIGENCE</span>Z / IMPACT</div><span className="scene-annotation annotation-memory mono">VECTOR MEMORY<i /></span><span className="scene-annotation annotation-agent mono">AGENT SYSTEM<i /></span></div>
          </div>
          <div className="engineering-signal"><span className="signal-dot" /><span>{current.signal}</span><button onClick={onToggleMotion} disabled={reducedMotion} aria-label={reducedMotion ? 'Workflow respects reduced motion' : paused ? 'Resume workflow animations' : 'Pause workflow animations'}>{paused || reducedMotion ? <Play size={12} /> : <Pause size={12} />}{paused || reducedMotion ? 'STILL' : 'MOTION'}</button></div>
          <div className="chapter-navigation" role="group" aria-label="AI workflow chapters">{chapters.map(({ label, icon: Icon }, index) => <button key={label} onClick={() => selectChapter(index)} aria-pressed={chapter === index} className={chapter === index ? 'active' : ''}><span className="chapter-number mono">0{index + 1}</span><Icon size={15} /><span>{label}</span><ArrowUpRight size={12} /></button>)}</div>
          <div className="workflow-progress" aria-hidden="true"><span /></div>
        </div>
      </div>
      <div className="engineering-outro wrap"><span className="mono">CONTEXT IS THE FOUNDATION. <span className="accent">SHIPPING IS THE POINT.</span></span><a href="#projects" className="mono">EXPLORE THE BUILDS <ArrowDown size={13} /></a></div>
    </section>
  );
}
