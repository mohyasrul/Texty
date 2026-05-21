"use client"
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const isInViewport = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect();
  return rect.top < window.innerHeight - 40 && rect.bottom > 0;
};

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    let observer: IntersectionObserver | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let rafId: number | null = null;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const setupObserver = () => {
      const elements = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
      if (!elements.length) return;

      if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
        elements.forEach((el) => el.classList.add('visible'));
        return;
      }

      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
      );

      elements.forEach((el) => {
        if (isInViewport(el)) {
          el.classList.add('visible');
        } else {
          observer?.observe(el);
        }
      });
    };

    const scheduleSetup = () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        timeoutId = setTimeout(setupObserver, 50);
      });
    };

    scheduleSetup();

    const handlePageShow = () => scheduleSetup();
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        scheduleSetup();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pageshow', handlePageShow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      observer?.disconnect();
    };
  }, [pathname]);

  return null;
}
