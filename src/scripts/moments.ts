/**
 * Single IntersectionObserver for the two editorial motion moments:
 * - Home directory (`data-moment="home-directory"`)
 * - About vision (`data-moment="about-vision"`)
 *
 * Without JS, without IntersectionObserver, or with prefers-reduced-motion: reduce,
 * elements stay in their complete final state defined by CSS.
 */
export function initMoments(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || typeof IntersectionObserver === 'undefined') return;

  const groups = Array.from(document.querySelectorAll<HTMLElement>('[data-moment]'));
  if (groups.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const target = entry.target as HTMLElement;
        target.dataset.momentState = 'active';
        observer.unobserve(target);
      }
    },
    { threshold: 0.25 }
  );

  for (const group of groups) {
    group.dataset.momentState = 'pending';
    observer.observe(group);
  }
}

initMoments();
