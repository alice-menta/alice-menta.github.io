/**
 * Single IntersectionObserver for the two editorial motion moments:
 * - Home directory (`data-moment="home-directory"`)
 * - About vision (`data-moment="about-vision"`)
 *
 * Also gates CSS motion (`html[data-motion="enhanced"]`) behind successful JS
 * initialization, API availability, and `prefers-reduced-motion: no-preference`.
 * Without JS, without required APIs, or with reduced motion, every element stays
 * in its static final state defined by CSS.
 */
export const MOMENT_VISIBILITY_THRESHOLD = 0.25;

export function initMoments(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (
    typeof window.matchMedia !== 'function' ||
    typeof IntersectionObserver === 'undefined'
  ) {
    return;
  }

  const allowsMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  if (!allowsMotion) return;

  document.documentElement.dataset.motion = 'enhanced';

  const groups = Array.from(document.querySelectorAll<HTMLElement>('[data-moment]'));
  if (groups.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < MOMENT_VISIBILITY_THRESHOLD) {
          continue;
        }
        const target = entry.target as HTMLElement;
        target.dataset.momentState = 'active';
        observer.unobserve(target);
      }
    },
    { threshold: MOMENT_VISIBILITY_THRESHOLD }
  );

  for (const group of groups) {
    group.dataset.momentState = 'pending';
    observer.observe(group);
  }
}

initMoments();
