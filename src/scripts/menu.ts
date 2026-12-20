export function initMobileMenu(): void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  const openButton = header?.querySelector<HTMLButtonElement>('[data-menu-open]');
  const dialog = header?.querySelector<HTMLDialogElement>('[data-menu-dialog]');
  const closeButton = dialog?.querySelector<HTMLButtonElement>('[data-menu-close]');
  if (!header || !openButton || !dialog || !closeButton ||
      typeof dialog.showModal !== 'function' || typeof dialog.close !== 'function') return;

  const desktop = window.matchMedia('(min-width: 48rem)');
  if (typeof desktop?.addEventListener !== 'function') return;
  let previousOverflow = '';

  function releaseScroll() {
    document.documentElement.style.overflow = previousOverflow;
    openButton?.setAttribute('aria-expanded', 'false');
  }

  openButton.addEventListener('click', () => {
    if (desktop.matches || dialog.open) return;
    previousOverflow = document.documentElement.style.overflow;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    openButton.setAttribute('aria-expanded', 'true');
    closeButton.focus({ preventScroll: true });
  });

  closeButton.addEventListener('click', () => {
    dialog.close();
    releaseScroll();
    openButton.focus({ preventScroll: true });
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    dialog.close();
    releaseScroll();
    openButton.focus({ preventScroll: true });
  });
  desktop.addEventListener('change', () => {
    if (desktop.matches && dialog.open) {
      const active = document.activeElement;
      const links = Array.from(header.querySelectorAll<HTMLAnchorElement>('.header-content a[href]'));
      const activeHref = active instanceof HTMLAnchorElement ? active.href : undefined;
      const destination = links.find((link) => link.href === activeHref)
        ?? header.querySelector<HTMLAnchorElement>('.header-nav a[href]');
      dialog.close();
      releaseScroll();
      destination?.focus({ preventScroll: true });
    }
  });

  for (const link of dialog.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const destination = new URL(link.href);
      dialog.close();
      releaseScroll();
      if (destination.origin !== location.origin ||
          destination.pathname !== location.pathname || destination.search !== location.search) return;
      // New fragments use native navigation. Reusing the fragment needs no new history entry.
      if (location.hash !== destination.hash) return;
      const target = document.getElementById(destination.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView();
      target.focus({ preventScroll: true });
    });
  }

  openButton.hidden = false;
  header.dataset.menuEnhanced = 'true';
}

initMobileMenu();
