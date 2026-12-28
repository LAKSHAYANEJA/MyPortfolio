import { useEffect, useState } from 'react';

export function useScrollSpy(sectionIds: readonly string[]) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    if (sectionIds.length === 0) return;

    let rafId = 0;

    const computeActive = () => {
      const firstEl = document.getElementById(sectionIds[0]);
      if (!firstEl) return;

      const scrollY = window.scrollY;
      const readingLine = scrollY + window.innerHeight * 0.32;

      // Keep nav clear when user is at the top of the Hero section
      if (readingLine < firstEl.offsetTop) {
        setActiveId('');
        return;
      }

      // Highlight the last section when near the bottom of the document
      const docBottom = scrollY + window.innerHeight;
      if (docBottom >= document.documentElement.scrollHeight - 40) {
        setActiveId(sectionIds[sectionIds.length - 1]);
        return;
      }

      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= readingLine) {
          current = id;
        }
      }

      setActiveId(current);
    };

    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(computeActive);
    };

    computeActive();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [sectionIds]);

  return activeId;
}
