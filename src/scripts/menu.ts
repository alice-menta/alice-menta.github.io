/**
 * Progressive enhancement for the mobile full-screen navigation dialog (< 768px).
 * Without JS, the inline navigation stays visible and the menu toggle remains hidden.
 */
export function initMobileMenu(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const header = document.querySelector<HTMLElement>('[data-site-header]');
  const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  const dialog = document.querySelector<HTMLDialogElement>('[data-menu-dialog]');
  const closeBtn = dialog?.querySelector<HTMLButtonElement>('[data-menu-close]') ?? null;

  if (
    !header || !openBtn || !dialog || !closeBtn ||
    typeof dialog.showModal !== 'function' || typeof dialog.close !== 'function' ||
    typeof window.matchMedia !== 'function'
  ) {
    return;
  }

  const desktopMq = window.matchMedia('(min-width: 48rem)');
  if (typeof desktopMq?.addEventListener !== 'function') return;

  let navigatingAway = false;
  let previousOverflow = '';

  const lockScroll = () => {
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
  };

  const unlockScroll = () => {
    document.documentElement.style.overflow = previousOverflow;
  };

  const setExpanded = (expanded: boolean) => {
    openBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  };

  const openMenu = () => {
    if (dialog.open) return;
    navigatingAway = false;
    dialog.showModal();
    setExpanded(true);
    lockScroll();
    closeBtn.focus();
  };

  const closeMenu = (restoreFocus = true) => {
    if (!dialog.open) return;
    if (!restoreFocus) {
      navigatingAway = true;
    }
    dialog.close();
  };

  openBtn.addEventListener('click', openMenu);

  closeBtn.addEventListener('click', () => closeMenu(true));

  // Sync state for all close paths (Esc key, close button, link click, desktop resize)
  dialog.addEventListener('close', () => {
    setExpanded(false);
    unlockScroll();
    if (!navigatingAway && !desktopMq.matches) {
      openBtn.focus();
    }
    navigatingAway = false;
  });

  // Close when clicking a destination link; skip focus restoration if navigating away
  const links = dialog.querySelectorAll<HTMLAnchorElement>('a[href]');
  for (const link of links) {
    link.addEventListener('click', () => {
      const targetUrl = new URL(link.href, window.location.href);
      const isSameDocument =
        targetUrl.origin === window.location.origin &&
        targetUrl.pathname === window.location.pathname;
      closeMenu(isSameDocument);
    });
  }

  // Close dialog and release scroll lock when viewport crosses into tablet/desktop
  desktopMq.addEventListener('change', (event) => {
    if (event.matches && dialog.open) {
      closeMenu(false);
    }
  });

  openBtn.hidden = false;
  header.dataset.menuEnhanced = 'true';
}

initMobileMenu();
