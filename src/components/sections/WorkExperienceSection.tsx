import { ArrowDownRight, ArrowUpRight, Briefcase } from 'lucide-react';
import portfolioData from '../../config/portfolioData';

export default function WorkExperienceSection() {
  return (
    <section id="experience" className="experience-section section-space" aria-labelledby="experience-heading"><div className="wrap">
      <div className="section-heading" data-reveal><div><p className="eyebrow"><span className="accent">04 /</span> EXPERIENCE</p><h2 id="experience-heading">Learning fast.<br /><span className="text-muted">Building for real.</span></h2></div><p>Early in the journey. Already shipping.<br />Here’s where I’ve been putting in the work.</p></div>
      <div className="experience-list">{portfolioData.workExperience.map((experience, index) => <article className="experience-item" key={experience.id} data-reveal><div className="experience-meta"><span className="experience-logo">{index === 0 ? <span className="pulse-logo">p<span>+</span></span> : <Briefcase size={24} strokeWidth={1.5} />}</span><p className="mono">{experience.period}</p>{index === 0 && <span className="mini-badge"><span className="status-dot" /> CURRENT ROLE</span>}<span className="experience-location">{experience.location}</span></div><div className="experience-content"><div className="experience-title"><div><h3>{experience.company}</h3><p>{experience.role}</p></div>{index === 0 ? <ArrowUpRight size={25} className="accent" /> : <ArrowDownRight size={25} className="muted" />}</div><p className="experience-summary">{index === 0 ? 'HR teams were spending hours writing job descriptions by hand. I built the AI platform that changed that—from adaptive employee interviews to ready-to-use, structured JDs.' : experience.description}</p><ul>{experience.highlights.slice(index === 0 ? 1 : 0).map((highlight) => <li key={highlight}>{highlight}</li>)}</ul><div className="tags">{experience.tech.map((tech) => <span key={tech}>{tech}</span>)}</div></div></article>)}</div>
    </div></section>
  );
}
