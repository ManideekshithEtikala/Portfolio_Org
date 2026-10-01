import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Download, Github, Linkedin, Mail, Phone } from 'lucide-react';
import portfolioData from '../../config/portfolioData';
import { downloadResume } from '../../lib/resume';

export default function ContactSection() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const resetTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(resetTimer.current), []);
  async function copyEmail() {
    clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(portfolioData.email);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
    resetTimer.current = setTimeout(() => setCopyState('idle'), 4000);
  }

  return (
    <>
      <section id="contact" className="contact-section" aria-labelledby="contact-heading"><div className="contact-grid-background" aria-hidden="true" /><div className="wrap contact-inner" data-reveal><p className="eyebrow"><span className="status-dot" /> OPEN TO WHAT’S NEXT</p><h2 id="contact-heading">Have a real problem?<br /><span>Let’s build the answer.</span><ArrowUpRight className="contact-arrow" strokeWidth={1} /></h2><p className="contact-description">I’m looking for ambitious teams and meaningful problems.<br />AI engineering, full-stack development, or something in between.</p><div className="contact-email-row"><a className="contact-email" href={`mailto:${portfolioData.email}`}>{portfolioData.email}<ArrowUpRight size={25} /></a><button className="icon-button copy-button" onClick={copyEmail} aria-label="Copy email address">{copyState === 'copied' ? <Check size={17} /> : <Copy size={17} />}</button></div><p className="copy-status mono" role="status">{copyState === 'copied' ? 'Email copied. Let’s make something happen.' : copyState === 'failed' ? 'Could not copy. Please select the email above, or click it to open your mail app.' : '\u00a0'}</p><div className="contact-bottom"><div className="contact-links"><a href={portfolioData.social.github} target="_blank" rel="noopener noreferrer"><Github size={16} /> GitHub <ArrowUpRight size={13} /></a><a href={portfolioData.social.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={16} /> LinkedIn <ArrowUpRight size={13} /></a><a href="tel:+918790810051"><Phone size={15} /> {portfolioData.phone}</a><a href={`mailto:${portfolioData.email}`} className="mobile-email-link"><Mail size={15} /> Email me</a></div><button className="resume-button" onClick={downloadResume}><Download size={15} /> Download résumé <span className="mono">.TXT</span></button></div></div></section>
      <footer className="site-footer wrap"><a href="#hero" className="footer-signature" aria-label="Back to home">me<span>_</span></a><p>© {new Date().getFullYear()} Manideekshith Etikala</p><span className="footer-built mono">BUILT WITH INTENT. EVERY PIXEL.</span><a href="#hero" className="back-top mono">BACK TO TOP <ArrowUp size={14} /></a></footer>
    </>
  );
}
