import { Award, GraduationCap, Trophy } from 'lucide-react';
import { achievements, education } from '../../config/portfolioData';

export default function FarewellSection() {
  return (
    <section id="education" className="education-section section-space wrap" aria-labelledby="education-heading">
      <p className="eyebrow" data-reveal><span className="accent">05 /</span> FOUNDATIONS & MILESTONES</p>
      <div className="education-grid"><div className="education-card" data-reveal><GraduationCap size={25} strokeWidth={1.5} /><p className="mono muted">{education.graduation.toUpperCase()}</p><h2 id="education-heading">Always a student.<br /><span className="text-muted">Never just in class.</span></h2><h3>{education.degree}</h3><p>{education.institute}<br /><span className="muted">{education.location}</span></p><div className="education-detail"><span className="mono">FOCUS</span><p>{education.concentrations}</p><span className="mono">COURSEWORK</span><p>{education.coursework}</p></div></div><div className="achievement-list">{achievements.map((item, i) => <article className="achievement" key={item.title} data-reveal><span className="achievement-icon">{i === 0 ? <Trophy size={20} /> : i === 1 ? <span className="mono">{'</>'}</span> : <Award size={21} />}</span><div><h3>{item.title}</h3><p>{item.detail}</p></div><span className="mono muted">0{i + 1}</span></article>)}</div></div>
    </section>
  );
}
