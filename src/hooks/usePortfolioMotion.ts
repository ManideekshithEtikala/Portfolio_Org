import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';

let scrollEngine: Lenis | undefined;

export function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  if (scrollEngine) scrollEngine.scrollTo(target);
  else target.scrollIntoView({ behavior: 'auto' });
}

export function usePortfolioMotion(paused: boolean) {
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reducedMotion || paused) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      // Lenis already honors the CSS scroll-padding-top; don't apply it twice.
      anchors: true,
    });
    scrollEngine = lenis;
    const onVisibility = () => document.hidden ? lenis.stop() : lenis.start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      lenis.destroy();
      scrollEngine = undefined;
    };
  }, [reducedMotion, paused]);

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('[data-reveal]');
    if (reducedMotion || paused || !('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    items.forEach((item) => {
      item.classList.add('reveal-ready');
      observer.observe(item);
    });
    return () => observer.disconnect();
  }, [reducedMotion, paused]);

  useEffect(() => {
    let frame = 0;
    const root = document.querySelector<HTMLElement>('.portfolio');
    const hero = document.getElementById('hero');
    const update = () => {
      frame = 0;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pageProgress = total > 0 ? Math.min(window.scrollY / total, 1) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${pageProgress})`;
      if (!paused && !reducedMotion) {
        root?.style.setProperty('--atmosphere-travel', `${(pageProgress * -240).toFixed(1)}px`);
        const heroProgress = Math.min(1, window.scrollY / Math.max(1, hero?.offsetHeight || window.innerHeight));
        hero?.style.setProperty('--hero-drift', `${(heroProgress * 95).toFixed(1)}px`);
        hero?.style.setProperty('--hero-copy-drift', `${(heroProgress * -28).toFixed(1)}px`);
      } else {
        root?.style.setProperty('--atmosphere-travel', '0px');
        hero?.style.setProperty('--hero-drift', '0px');
        hero?.style.setProperty('--hero-copy-drift', '0px');
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [paused, reducedMotion]);

  useEffect(() => {
    if (paused || reducedMotion || !window.matchMedia('(pointer: fine)').matches) return;
    let frame = 0;
    let current: HTMLElement | null = null;
    let lastEvent: PointerEvent | null = null;
    const reset = () => {
      current?.style.setProperty('--tilt-x', '0deg');
      current?.style.setProperty('--tilt-y', '0deg');
      current?.style.removeProperty('--card-glow');
      current = null;
    };
    const update = () => {
      frame = 0;
      if (!lastEvent) return;
      const next = (lastEvent.target as Element).closest<HTMLElement>('[data-tilt]');
      if (next !== current) reset();
      if (!next) return;
      current = next;
      const rect = next.getBoundingClientRect();
      const x = (lastEvent.clientX - rect.left) / rect.width;
      const y = (lastEvent.clientY - rect.top) / rect.height;
      next.style.setProperty('--tilt-x', `${((0.5 - y) * 9).toFixed(2)}deg`);
      next.style.setProperty('--tilt-y', `${((x - 0.5) * 11).toFixed(2)}deg`);
      next.style.setProperty('--card-glow', `radial-gradient(400px circle at ${x * 100}% ${y * 100}%, #b3e8bd10, transparent 70%)`);
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      lastEvent = event;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const leave = (event: PointerEvent) => { if (!event.relatedTarget) { cancelAnimationFrame(frame); frame = 0; reset(); } };
    document.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('pointerout', leave);
    return () => { cancelAnimationFrame(frame); reset(); document.removeEventListener('pointermove', onPointer); document.removeEventListener('pointerout', leave); };
  }, [paused, reducedMotion]);

  return { reducedMotion, progressRef };
}
