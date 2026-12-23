import './style.css';

const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
const mobileLinks = mobileMenu ? [...mobileMenu.querySelectorAll('a')] : [];

function setMenu(open, { restoreFocus = false } = {}) {
  if (!menuButton || !mobileMenu) return;

  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mobileMenu.setAttribute('aria-hidden', String(!open));
  mobileMenu.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);

  // Keep the page behind the mobile navigation out of the tab order.
  document.querySelector('main')?.toggleAttribute('inert', open);
  document.querySelector('.site-footer')?.toggleAttribute('inert', open);
  document.querySelector('.site-header > .wordmark')?.toggleAttribute('inert', open);

  if (open) {
    // Run after the triggering click's default focus action.
    window.setTimeout(() => {
      if (menuButton.getAttribute('aria-expanded') === 'true') {
        mobileLinks[0]?.focus({ preventScroll: true });
      }
    }, 0);
  } else if (restoreFocus) {
    // A same-page anchor click can otherwise return focus to the now-hidden link.
    window.setTimeout(() => menuButton.focus({ preventScroll: true }), 0);
  }
}

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  setMenu(!isOpen);
});

mobileLinks.forEach((link) => {
  link.addEventListener('click', () => setMenu(false, { restoreFocus: true }));
});

document.addEventListener('keydown', (event) => {
  const isOpen = menuButton?.getAttribute('aria-expanded') === 'true';
  if (!isOpen) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    setMenu(false, { restoreFocus: true });
    return;
  }

  if (event.key !== 'Tab' || mobileLinks.length === 0) return;

  const first = mobileLinks[0];
  const last = mobileLinks[mobileLinks.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    menuButton.focus();
  } else if (!event.shiftKey && document.activeElement === menuButton) {
    event.preventDefault();
    first.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    menuButton.focus();
  } else if (event.shiftKey && document.activeElement === menuButton) {
    event.preventDefault();
    last.focus();
  }
});

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealTargets = document.querySelectorAll(
  '.hero-copy, .hero-foot, .hero-composition, .section-heading, .project, .approach-layout, .principles article, .capabilities-intro, .capability-list article, .contact-main, .case-hero h1, .case-art-section, .case-narrative, .case-preview-section, .case-decisions, .case-outcome, .case-next'
);

if (!reduceMotion && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

  revealTargets.forEach((element) => {
    element.classList.add('reveal');
    observer.observe(element);
  });
}
