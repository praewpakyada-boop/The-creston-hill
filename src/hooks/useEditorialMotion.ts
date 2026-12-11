import { useEffect, type RefObject } from 'react';

/** Native scrolling; content remains visible if the optional motion chunk fails. */
export function useEditorialMotion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    let stopped = false;
    let dispose: (() => void) | undefined;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (stopped || !root.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const context = gsap.context(() => {
          root.current?.querySelectorAll('[data-editorial-reveal]').forEach((element) => {
            gsap.from(element, {
              y: 24, clipPath: 'inset(0 0 16% 0)', duration: 1.15, ease: 'power3.out',
              scrollTrigger: { trigger: element, start: 'top 96%', once: true },
              clearProps: 'transform,clipPath',
            });
          });
        }, root);
        return () => context.revert();
      });
      dispose = () => media.revert();
    }).catch(() => { /* Motion is never a condition of reading. */ });
    return () => { stopped = true; dispose?.(); };
  }, [root]);
}
