import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const links = [
  { id: 'engineering', label: 'System' },
  { id: 'projects', label: 'Work' },
  { id: 'intro', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Stack' },
];

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const menuButton = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = links.map(({ id }) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
        else setActive((current) => current === entry.target.id ? '' : current);
      });
    }, { rootMargin: '-15% 0px -65% 0px' });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); menuButton.current?.focus(); }
    };
    const onOutside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onResize = () => { if (window.innerWidth > 760) setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onOutside);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onOutside);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="nav-shell wrap">
        <a className="brand" href="#hero" aria-label="Manideekshith Etikala, home" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">m<span>e</span><b>_</b></span>
          <span className="brand-name">MANIDEEKSHITH<span>AI ENGINEER / DEVELOPER</span></span>
        </a>
        <nav id="primary-navigation" className={`nav-links ${open ? 'is-open' : ''}`} aria-label="Main navigation">
          {links.map(({ id, label }, i) => (
            <a key={id} href={`#${id}`} className={active === id ? 'active' : ''} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>
              <span className="nav-index">0{i + 1}</span>{label}
            </a>
          ))}
          <a className="nav-contact" href="#contact" onClick={() => setOpen(false)}>Let’s talk <ArrowUpRight size={15} /></a>
        </nav>
        <button ref={menuButton} className="menu-toggle icon-button" aria-controls="primary-navigation" aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </header>
  );
}
