import { useState } from 'react';
import { ArrowDown, ArrowUpRight, Bot, Check, Cpu, Database, FileText, GitBranch, Globe2, Layers, MessageSquare, Newspaper, Sparkles, Users, Zap } from 'lucide-react';
import portfolioData, { type Project } from '../../config/portfolioData';

const filters = [{ id: 'all', label: 'All work' }, { id: 'ai', label: 'AI & agents' }, { id: 'fullstack', label: 'Full-stack' }] as const;

function Architecture({ type }: { type: string }) {
  if (type === 'hr-intel') return (
    <div className="architecture architecture-hr" aria-label="System architecture: employee interview to AI orchestration, retrieval, and structured job description">
      <div className="diagram-heading"><span><span className="status-dot" /> MULTI-AGENT WORKFLOW</span><GitBranch size={13} /></div>
      <div className="hr-flow"><div className="diagram-node"><MessageSquare /><span>Employee</span><small>ADAPTIVE INTERVIEW</small></div><span className="connector" /><div className="diagram-node node-core"><Cpu /><span>Orchestrator</span><small>LANGCHAIN / FASTAPI</small></div><span className="connector" /><div className="diagram-node"><FileText /><span>Structured JD</span><small>READY TO SHIP</small></div></div>
      <div className="retrieval-line" /><div className="retrieval-node"><Database size={15} /><span>PostgreSQL <b>+</b> Pinecone</span><small>CONTEXT & SEMANTIC RETRIEVAL</small></div>
      <div className="diagram-foot"><span>INPUT → REASON → RETRIEVE → GENERATE</span><span className="accent">01 / 04</span></div>
    </div>
  );
  if (type === 'nexus') return (
    <div className="architecture architecture-nexus" aria-label="Nexus architecture: self-evaluating agent with context memory, tools, and long-term RAG storage">
      <div className="diagram-heading"><span>AUTONOMOUS AGENT LOOP</span><Bot size={14} /></div>
      <div className="agent-orbit"><div className="orbit-ring" /><div className="agent-center"><Bot size={32} /><span>NEXUS</span></div><span className="orbit-node orbit-top"><Layers size={14} /> Context</span><span className="orbit-node orbit-right"><Check size={14} /> Evaluate</span><span className="orbit-node orbit-bottom"><Database size={14} /> Memory</span><span className="orbit-node orbit-left"><Zap size={14} /> Tools</span></div>
      <div className="diagram-foot"><span>THINK. ACT. REFLECT. REPEAT.</span><span className="accent">02 / 04</span></div>
    </div>
  );
  if (type === 'raise') return (
    <div className="architecture architecture-raise" aria-label="Raise Requital: founders connect to investors with automated follow-ups">
      <div className="diagram-heading"><span>BETTER CONNECTIONS. LESS FRICTION.</span><Globe2 size={14} /></div>
      <div className="raise-flow"><div className="raise-person"><Sparkles size={27} /><span>Founders</span><small>THE NEXT BIG IDEA</small></div><div className="raise-bridge"><span /><b>r<span>↗</span></b><span /></div><div className="raise-person"><Users size={27} /><span>Investors</span><small>THE RIGHT BACKING</small></div></div>
      <div className="workflow-pills"><span>Google Auth</span><span>Calendly</span><span>Zapier</span></div>
      <div className="diagram-foot"><span>IDEA → INTEREST → CONVERSATION</span><span className="accent">03 / 04</span></div>
    </div>
  );
  return <div className="news-icon"><Newspaper size={34} strokeWidth={1} /></div>;
}

function WorkCard({ project, index }: { project: Project; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const feature = project.imagePlaceholder === 'hr-intel';
  const compact = project.imagePlaceholder === 'news';
  return (
    <article className={`work-card ${feature ? 'work-featured' : ''} ${compact ? 'work-compact' : ''}`} data-reveal data-tilt>
      <div className="project-art"><Architecture type={project.imagePlaceholder} /></div>
      <div className="work-info">
        <div className="work-kicker mono"><span>{String(index + 1).padStart(2, '0')} <span className="muted">/</span> {project.category === 'ai' ? 'AI & AGENT ENGINEERING' : 'FULL-STACK DEVELOPMENT'}</span>{feature && <span className="mini-badge">IN PRODUCTION</span>}</div>
        <h3>{project.title}</h3><p className="project-outcome">{project.outcome}</p>
        <p className="project-description">{feature ? 'A multi-agent platform that interviews employees, understands their work, and writes structured job descriptions. Built and shipped at Pulse Pharmaceuticals.' : project.imagePlaceholder === 'nexus' ? 'An autonomous assistant with a self-evaluation loop, persistent RAG memory, and the tools to get things done.' : project.imagePlaceholder === 'raise' ? 'A founder–investor platform with automated follow-ups. Led the team from idea to full-stack product.' : project.description}</p>
        {feature && <div className="project-results"><span><strong>81%<ArrowDown size={13} /></strong> LATENCY</span><span><strong>~98%<ArrowDown size={13} /></strong> COST</span><span><strong>67%<ArrowUpRight size={13} /></strong> THROUGHPUT</span></div>}
        <div className="tags">{project.tech.slice(0, feature ? 5 : 4).map((tech) => <span key={tech}>{tech}</span>)}</div>
        <div className="project-actions">{project.demoStatus === 'offline' ? <span className="demo-offline">Demo currently unavailable</span> : <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-link">Visit project <ArrowUpRight size={15} /><span className="sr-only">: {project.title} (opens in a new tab)</span></a>}<button className="detail-button" aria-expanded={expanded} aria-controls={`${project.id}-details`} onClick={() => setExpanded(!expanded)}>{expanded ? 'Close details' : 'Under the hood'} <span>{expanded ? '−' : '+'}</span></button></div>
      </div>
      <div className="project-details" id={`${project.id}-details`} hidden={!expanded}><p className="eyebrow">IMPLEMENTATION NOTES</p><ul>{project.details?.map((detail) => <li key={detail}>{detail}</li>)}</ul>{project.demoStatus === 'offline' && <p className="offline-note">The supplied demo deployment currently returns 404. <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-link">Original deployment <ArrowUpRight size={13} /></a></p>}</div>
    </article>
  );
}

export default function ProjectsSection() {
  const [filter, setFilter] = useState<'all' | 'ai' | 'fullstack'>('all');
  const ordered = [...portfolioData.projects].sort((a, b) => Number(b.imagePlaceholder === 'hr-intel') - Number(a.imagePlaceholder === 'hr-intel'));
  const visible = ordered.filter((project) => filter === 'all' || project.category === filter);
  return (
    <section id="projects" className="section-space wrap" aria-labelledby="work-heading">
      <div className="section-heading" data-reveal><div><p className="eyebrow"><span className="accent">01 /</span> SELECTED WORK</p><h2 id="work-heading">Built with intent.<br /><span className="text-muted">Shipped for impact.</span></h2></div><p>Real problems. End-to-end ownership.<br />A few things I’ve put into the world.</p></div>
      <div className="work-toolbar"><div className="filter-group" role="group" aria-label="Filter projects">{filters.map(({ id, label }) => <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)} className={filter === id ? 'selected' : ''}>{label}<span>{id === 'all' ? '04' : '02'}</span></button>)}</div><span className="mono muted project-count" aria-live="polite">{String(visible.length).padStart(2, '0')} PROJECTS</span></div>
      <div className="work-grid">{visible.map((project) => <WorkCard key={project.id} project={project} index={ordered.indexOf(project)} />)}</div>
      <p className="work-note mono"><GitBranch size={13} /> ALWAYS BUILDING. <a href={portfolioData.social.github} target="_blank" rel="noopener noreferrer">MORE ON GITHUB <ArrowUpRight size={13} /></a></p>
    </section>
  );
}
