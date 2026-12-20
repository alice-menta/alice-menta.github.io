export const MOMENT_VISIBILITY_THRESHOLD = 0.25;

export function initMoments(): void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function' ||
      typeof IntersectionObserver !== 'function') return;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  const groups = document.querySelectorAll<HTMLElement>('[data-moment]');
  if (groups.length) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < MOMENT_VISIBILITY_THRESHOLD) continue;
        (entry.target as HTMLElement).dataset.momentState = 'active';
        observer.unobserve(entry.target);
      }
    }, { threshold: MOMENT_VISIBILITY_THRESHOLD });
    for (const group of groups) {
      group.dataset.momentState = 'pending';
      observer.observe(group);
    }
  }

  if (!location.hash) document.documentElement.dataset.entrance = 'enabled';
  document.documentElement.dataset.motion = 'enhanced';
}

initMoments();
