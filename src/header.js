/** Mobile side menu, and the header's behaviour over the ledger. */
export function initHeader({ lenis }) {
  const header = document.querySelector('.header');
  const toggle = header.querySelector('.header__toggle');
  const menu = document.querySelector('.menu');
  const ledger = document.querySelector('.ledger');

  const setOpen = (open) => {
    header.classList.toggle('is-open', open);
    menu.classList.toggle('is-open', open);
    menu.inert = !open; // closed menu: out of the tab order and hidden from screen readers
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.classList.toggle('menu-open', open);
    if (open) lenis?.stop();
    else lenis?.start();
  };

  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
  // A tap on the darkened page beside the panel closes it.
  menu.querySelector('.menu__backdrop')?.addEventListener('click', () => setOpen(false));
  // Capture phase: Lenis must be running again before it handles the anchor click.
  menu.addEventListener('click', (event) => event.target.closest('a') && setOpen(false), true);
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.classList.contains('is-open')) return;
    setOpen(false);
    toggle.focus();
  });
  window.matchMedia('(min-width: 768px)').addEventListener('change', () => setOpen(false));

  // Over the ledger the header leaves on the way down and returns, with a bar, on the way up.
  let last = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const over = ledger.getBoundingClientRect().top <= 0;
      if (y !== last) header.classList.toggle('is-hidden', over && y > last);
      header.classList.toggle('is-solid', over);
      last = y;
    },
    { passive: true },
  );
}
