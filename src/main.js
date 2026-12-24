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
const revealTargets = [...document.querySelectorAll(
  '.hero-copy, .hero-foot, .hero-composition, .section-heading, .project, .approach-layout, .principles article, .capabilities-intro, .capability-list article, .contact-main, .case-hero h1, .case-art-section, .case-narrative, .case-preview-section, .case-decisions, .case-outcome, .case-next'
)].filter((element) => !element.closest('.project-grid--sequence'));

if (!reduceMotion && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -48px 0px' });

  revealTargets.forEach((element) => {
    const siblings = [...(element.parentElement?.children || [])]
      .filter((sibling) => sibling.matches('.principles article, .capability-list article, .project'));
    const siblingIndex = Math.max(0, siblings.indexOf(element));
    element.style.setProperty('--reveal-delay', `${Math.min(siblingIndex, 4) * 85}ms`);
    element.classList.add('reveal');

    if (element.matches('.hero-composition, .project, .case-art-section, .case-preview-section')) {
      element.classList.add('reveal--scale');
    } else if (element.matches('.approach-layout, .capabilities-intro, .contact-main')) {
      element.classList.add('reveal--left');
    }

    observer.observe(element);
  });
}

// A restrained progress line and layered movement make scrolling feel intentional.
if (!reduceMotion) {
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);

  const composition = document.querySelector('.hero-composition');
  let frameRequested = false;

  const updateScrollMotion = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progressValue = scrollable > 0 ? window.scrollY / scrollable : 0;
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, progressValue))})`;

    if (composition) {
      const rect = composition.getBoundingClientRect();
      const travel = Math.max(1, window.innerHeight + rect.height);
      const sceneProgress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / travel));
      composition.style.setProperty('--grid-shift', `${(sceneProgress - 0.5) * -22}px`);
      composition.style.setProperty('--disc-shift', `${(sceneProgress - 0.5) * 42}px`);
      composition.style.setProperty('--frame-shift', `${(sceneProgress - 0.5) * -34}px`);
    }

    frameRequested = false;
  };

  const requestScrollMotion = () => {
    if (frameRequested) return;
    frameRequested = true;
    window.requestAnimationFrame(updateScrollMotion);
  };

  window.addEventListener('scroll', requestScrollMotion, { passive: true });
  window.addEventListener('resize', requestScrollMotion, { passive: true });
  updateScrollMotion();
}
