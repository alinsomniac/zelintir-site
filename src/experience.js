import './experience.css';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const root = document.documentElement;
const body = document.body;

function readStorage(storage, key) {
  try { return storage.getItem(key); } catch { return null; }
}

function writeStorage(storage, key, value) {
  try { storage.setItem(key, value); } catch { /* Storage can be unavailable in private contexts. */ }
}

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

/* Theme: dark graphite is the default; the warm paper version remains one click away. */
const themeKey = 'zelintir-theme-v1';
const initialTheme = readStorage(localStorage, themeKey) === 'light' ? 'light' : 'dark';
root.dataset.theme = initialTheme;
const header = document.querySelector('.site-header');

if (header) {
  const themeButton = document.createElement('button');
  themeButton.type = 'button';
  themeButton.className = 'theme-toggle';
  themeButton.innerHTML = '<span class="theme-toggle__symbol" aria-hidden="true">◐</span><span class="theme-toggle__label"></span>';
  header.append(themeButton);

  const updateThemeControl = () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    themeButton.querySelector('.theme-toggle__label').textContent = nextTheme === 'light' ? 'LIGHT' : 'DARK';
    themeButton.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
    themeButton.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      root.dataset.theme === 'dark' ? '#11130f' : '#e9e8e2'
    );
  };

  themeButton.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    writeStorage(localStorage, themeKey, root.dataset.theme);
    updateThemeControl();
  });
  updateThemeControl();

  /* A separate desktop index gives the navigation the room of an editorial overlay. */
  if (header.querySelector('.desktop-nav')) {
    const menuButton = document.createElement('button');
    menuButton.type = 'button';
    menuButton.className = 'experience-menu-trigger';
    menuButton.textContent = 'INDEX +';
    menuButton.setAttribute('aria-haspopup', 'dialog');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open studio navigation');

    const overlay = document.createElement('div');
    overlay.className = 'studio-overlay';
    overlay.id = 'studio-navigation';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Studio navigation');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.inert = true;
    overlay.innerHTML = `
      <div class="studio-overlay__inner">
        <div class="studio-overlay__top">
          <span>ZELINTIR® / INDEX</span>
          <span>FEZ, MOROCCO — WORKING WORLDWIDE</span>
          <button class="studio-overlay__close" type="button" aria-label="Close navigation">CLOSE <span aria-hidden="true">×</span></button>
        </div>
        <div class="studio-overlay__body">
          <nav class="studio-overlay__links" aria-label="Full-screen navigation">
            <a href="/#work" data-preview="work"><span>01</span><strong>Selected work</strong><i aria-hidden="true">↗</i></a>
            <a href="/#approach" data-preview="approach"><span>02</span><strong>Our approach</strong><i aria-hidden="true">↗</i></a>
            <a href="/#capabilities" data-preview="capabilities"><span>03</span><strong>Capabilities</strong><i aria-hidden="true">↗</i></a>
            <a href="/#contact" data-preview="contact"><span>04</span><strong>Start a project</strong><i aria-hidden="true">↗</i></a>
          </nav>
          <aside class="studio-overlay__preview" data-preview="work" aria-live="polite">
            <span class="studio-overlay__preview-index">01 / A BODY OF WORK</span>
            <strong class="studio-overlay__preview-title">Ideas, made tangible.</strong>
            <span class="studio-overlay__preview-copy">Independent studies, considered from first impression to final detail.</span>
            <span class="studio-overlay__preview-mark" aria-hidden="true"></span>
          </aside>
        </div>
        <div class="studio-overlay__bottom"><span>CLARITY / CONVICTION / CRAFT</span><span>INDEPENDENT DIGITAL STUDIO © <span data-current-year></span></span></div>
      </div>`;

    header.append(menuButton);
    body.append(overlay);

    const closeButton = overlay.querySelector('.studio-overlay__close');
    const links = [...overlay.querySelectorAll('.studio-overlay__links a')];
    const preview = overlay.querySelector('.studio-overlay__preview');
    const previewIndex = overlay.querySelector('.studio-overlay__preview-index');
    const previewTitle = overlay.querySelector('.studio-overlay__preview-title');
    const previewCopy = overlay.querySelector('.studio-overlay__preview-copy');
    const previewContent = {
      work: ['01 / A BODY OF WORK', 'Ideas, made tangible.', 'Independent studies, considered from first impression to final detail.'],
      approach: ['02 / HOW WE THINK', 'Clarity before decoration.', 'A clear point of view, a visible process, and decisions connected to real purpose.'],
      capabilities: ['03 / FROM THOUGHT TO FORM', 'One connected process.', 'Strategy, art direction, design and development working as one experience.'],
      contact: ['04 / THE NEXT STEP', 'Start with a conversation.', 'Tell us what you are building and where the digital experience needs to go.']
    };

    let previousFocus = null;
    const setOverlayOpen = (open, restoreFocus = false) => {
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close studio navigation' : 'Open studio navigation');
      overlay.setAttribute('aria-hidden', String(!open));
      overlay.inert = !open;
      overlay.classList.toggle('is-open', open);
      body.classList.toggle('studio-overlay-open', open);
      document.querySelector('main')?.toggleAttribute('inert', open);
      document.querySelector('.site-footer')?.toggleAttribute('inert', open);

      if (open) {
        previousFocus = document.activeElement;
        window.setTimeout(() => links[0]?.focus({ preventScroll: true }), 30);
      } else if (restoreFocus) {
        window.setTimeout(() => (previousFocus || menuButton).focus({ preventScroll: true }), 0);
      }
    };

    menuButton.addEventListener('click', () => setOverlayOpen(true));
    closeButton.addEventListener('click', () => setOverlayOpen(false, true));
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) setOverlayOpen(false, true);
    });
    links.forEach((link) => {
      const updatePreview = () => {
        const [index, title, copy] = previewContent[link.dataset.preview];
        previewIndex.textContent = index;
        previewTitle.textContent = title;
        previewCopy.textContent = copy;
        preview.dataset.preview = link.dataset.preview;
      };
      link.addEventListener('mouseenter', updatePreview);
      link.addEventListener('focus', updatePreview);
      link.addEventListener('click', () => setOverlayOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (!overlay.classList.contains('is-open')) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setOverlayOpen(false, true);
      } else if (event.key === 'Tab') {
        const focusable = [closeButton, ...links];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }
}

/* First-visit loader: short, skippable on repeat visits, and omitted for reduced motion. */
function mountPreloader() {
  const seenKey = 'zelintir-intro-seen-v1';
  if (reduceMotion || readStorage(sessionStorage, seenKey) === '1') {
    body.classList.add('studio-loaded');
    return;
  }

  writeStorage(sessionStorage, seenKey, '1');
  const loader = document.createElement('div');
  loader.className = 'studio-preloader';
  loader.setAttribute('role', 'status');
  loader.setAttribute('aria-label', 'Loading Zelintir');
  loader.innerHTML = `
    <div class="studio-preloader__mark" aria-hidden="true"><span>Z</span><i></i></div>
    <div class="studio-preloader__bottom">
      <span class="studio-preloader__wordmark">ZELINTIR®</span>
      <span class="studio-preloader__counter" aria-hidden="true">00</span>
      <span class="studio-preloader__caption">A DIGITAL STUDIO / FEZ, MOROCCO</span>
    </div>
    <div class="studio-preloader__track" aria-hidden="true"><i></i></div>`;
  body.prepend(loader);

  const counter = loader.querySelector('.studio-preloader__counter');
  const track = loader.querySelector('.studio-preloader__track i');
  const start = performance.now();
  const duration = 880;

  const tick = (now) => {
    const progress = clamp((now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(eased * 100);
    counter.textContent = String(value).padStart(2, '0');
    track.style.transform = `scaleX(${progress})`;
    if (progress < 1) {
      window.requestAnimationFrame(tick);
    } else {
      loader.classList.add('is-complete');
      body.classList.add('studio-loaded');
      window.setTimeout(() => loader.remove(), 650);
    }
  };

  window.requestAnimationFrame(tick);
}
mountPreloader();

/* Page veil: internal page changes get a quick mask transition, not a full SPA framework. */
const routeVeil = document.createElement('div');
routeVeil.className = 'route-veil';
routeVeil.setAttribute('aria-hidden', 'true');
body.append(routeVeil);

const routePendingKey = 'zelintir-route-pending-v1';
if (!reduceMotion && readStorage(sessionStorage, routePendingKey) === '1') {
  writeStorage(sessionStorage, routePendingKey, '0');
  body.classList.add('route-entering');
  window.setTimeout(() => body.classList.remove('route-entering'), 680);
}

if (!reduceMotion) {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target && link.target !== '_self') return;
    if (link.hasAttribute('download')) return;

    let destination;
    try { destination = new URL(link.href, window.location.href); } catch { return; }
    if (destination.origin !== window.location.origin) return;
    if (destination.hash || destination.pathname === window.location.pathname) return;

    event.preventDefault();
    writeStorage(sessionStorage, routePendingKey, '1');
    body.classList.add('route-leaving');
    window.setTimeout(() => window.location.assign(destination.href), 320);
  });
}

/* Split display headings into words for a restrained editorial reveal. */
function splitDisplayHeadings() {
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  const headings = document.querySelectorAll(
    '.hero h1, .section-heading h2, .approach h2, .capabilities h2, .contact h2, .case-hero h1, .case-next h2'
  );
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('words-in');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.22 });

  headings.forEach((heading) => {
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let wordIndex = 0;

    nodes.forEach((node) => {
      if (!node.nodeValue.trim()) return;
      const fragment = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          fragment.append(document.createTextNode(part));
        } else {
          const word = document.createElement('span');
          word.className = 'experience-word';
          word.style.setProperty('--word-index', String(wordIndex++));
          word.textContent = part;
          fragment.append(word);
        }
      });
      node.replaceWith(fragment);
    });

    heading.classList.add('experience-words');
    observer.observe(heading);
  });
}
splitDisplayHeadings();

/* Capability rows dim their siblings and drive a compact visual preview. */
function mountCapabilityPreview() {
  const intro = document.querySelector('.capabilities-intro');
  const list = document.querySelector('.capability-list');
  if (!intro || !list) return;

  const articles = [...list.querySelectorAll('article')];
  if (!articles.length) return;

  const preview = document.createElement('div');
  preview.className = 'capability-preview';
  preview.dataset.active = '01';
  preview.setAttribute('aria-live', 'polite');
  preview.innerHTML = `
    <div class="capability-preview__visual" aria-hidden="true">
      <span class="capability-preview__orbit"></span>
      <span class="capability-preview__frame"></span>
      <span class="capability-preview__axis"></span>
      <span class="capability-preview__index">Z / 01</span>
    </div>
    <div class="capability-preview__caption">
      <span>HOW THE PARTS CONNECT</span>
      <strong></strong>
      <p></p>
    </div>`;
  intro.append(preview);

  const title = preview.querySelector('strong');
  const description = preview.querySelector('p');

  const activate = (article, index) => {
    const heading = article.querySelector('h3');
    const copy = article.querySelector('p');
    preview.dataset.active = String(index + 1).padStart(2, '0');
    preview.querySelector('.capability-preview__index').textContent = `Z / ${String(index + 1).padStart(2, '0')}`;
    title.textContent = heading?.textContent.trim() || 'A considered process';
    description.textContent = copy?.textContent.trim() || '';
    articles.forEach((item) => item.classList.toggle('is-active', item === article));
  };

  articles.forEach((article, index) => {
    article.tabIndex = 0;
    article.addEventListener('mouseenter', () => activate(article, index));
    article.addEventListener('focus', () => activate(article, index));
    article.addEventListener('click', () => activate(article, index));
  });
  activate(articles[0], 0);
}
mountCapabilityPreview();

/* An independent ticker gives the page a continuous horizontal rhythm. */
function mountStudioTicker() {
  const contact = document.querySelector('.contact');
  if (!contact || document.querySelector('.studio-ticker')) return;

  const ticker = document.createElement('div');
  ticker.className = 'studio-ticker';
  ticker.setAttribute('aria-hidden', 'true');
  ticker.innerHTML = `
    <div class="studio-ticker__track">
      <span>STRATEGY</span><i>✳</i><span>CREATIVE DIRECTION</span><i>✳</i><span>DIGITAL DESIGN</span><i>✳</i><span>DEVELOPMENT</span><i>✳</i><span>INTERACTION</span><i>✳</i>
      <span>STRATEGY</span><i>✳</i><span>CREATIVE DIRECTION</span><i>✳</i><span>DIGITAL DESIGN</span><i>✳</i><span>DEVELOPMENT</span><i>✳</i><span>INTERACTION</span><i>✳</i>
    </div>`;
  contact.before(ticker);
}
mountStudioTicker();

/* Custom cursor is limited to image-led surfaces; normal controls keep the system cursor. */
function mountArtworkCursor() {
  if (reduceMotion || !finePointer) return;
  const surfaces = document.querySelectorAll('.hero-composition, .project-art, .still-scene, .form-scene');
  if (!surfaces.length) return;

  const cursor = document.createElement('div');
  cursor.className = 'studio-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span>↗</span>';
  body.append(cursor);

  surfaces.forEach((surface) => {
    surface.addEventListener('pointerenter', () => {
      body.classList.add('art-cursor-active');
      cursor.classList.toggle('is-view', Boolean(surface.closest('a')));
    });
    surface.addEventListener('pointerleave', () => body.classList.remove('art-cursor-active'));
  });

  document.addEventListener('pointermove', (event) => {
    cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
  }, { passive: true });
}
mountArtworkCursor();

/* Sticky, scroll-driven project sequence on large screens; the mobile grid stays untouched. */
function mountPinnedProjects() {
  const grid = document.querySelector('.project-grid');
  if (!grid) return;

  const cards = [...grid.querySelectorAll(':scope > .project')];
  if (cards.length < 2) return;

  const query = window.matchMedia('(min-width: 1100px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)');
  let shell = null;
  let stage = null;
  let hudCount = null;
  let hudProgress = null;
  let frameRequested = false;
  const parent = grid.parentNode;

  const update = () => {
    frameRequested = false;
    if (!shell || !stage) return;

    const rect = shell.getBoundingClientRect();
    const scrollRange = Math.max(1, shell.offsetHeight - stage.offsetHeight);
    const progress = clamp((window.innerHeight * 0.08 - rect.top) / scrollRange);
    const scaled = progress * (cards.length - 1);
    const activeIndex = Math.min(cards.length - 1, Math.floor(scaled + 0.04));

    cards.forEach((card, index) => {
      const reveal = index === 0 ? 1 : clamp(scaled - index + 1);
      card.style.setProperty('--stack-wipe', index === 0 ? '0%' : `${(1 - reveal) * 100}%`);
      const hidden = index > 0 ? reveal < 0.97 : scaled >= 1;
      card.inert = hidden;
      card.setAttribute('aria-hidden', String(hidden));
    });

    if (hudCount) hudCount.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
    if (hudProgress) hudProgress.style.transform = `scaleX(${progress})`;
  };

  const queueUpdate = () => {
    if (frameRequested) return;
    frameRequested = true;
    window.requestAnimationFrame(update);
  };

  const mount = () => {
    if (shell || !query.matches) return;
    shell = document.createElement('div');
    shell.className = 'project-stack';
    shell.setAttribute('aria-label', 'Selected concept studies');
    stage = document.createElement('div');
    stage.className = 'project-stack__stage';
    stage.setAttribute('role', 'region');
    stage.setAttribute('aria-label', 'Scroll through selected work');

    const hud = document.createElement('div');
    hud.className = 'project-stack__hud';
    hud.innerHTML = '<span>SELECTED WORK</span><strong>01 / 02</strong><i><b></b></i>';
    hudCount = hud.querySelector('strong');
    hudProgress = hud.querySelector('b');
    stage.append(hud, ...cards);
    shell.append(stage);
    parent.insertBefore(shell, grid);
    grid.remove();

    shell.style.height = `${Math.max(window.innerHeight * cards.length, 1400)}px`;
    cards.forEach((card, index) => {
      card.classList.add('project-stack__card');
      card.style.setProperty('--stack-wipe', index === 0 ? '0%' : '100%');
      card.inert = index > 0;
      card.setAttribute('aria-hidden', String(index > 0));
    });

    window.addEventListener('scroll', queueUpdate, { passive: true });
    window.addEventListener('resize', resize);
    update();
  };

  const unmount = () => {
    if (!shell) return;
    window.removeEventListener('scroll', queueUpdate);
    window.removeEventListener('resize', resize);
    parent.insertBefore(grid, shell);
    grid.replaceChildren(...cards);
    shell.remove();
    cards.forEach((card) => {
      card.classList.remove('project-stack__card');
      card.inert = false;
      card.removeAttribute('aria-hidden');
      card.style.removeProperty('--stack-wipe');
    });
    shell = null;
    stage = null;
    hudCount = null;
    hudProgress = null;
  };

  function resize() {
    if (!shell) return;
    shell.style.height = `${Math.max(window.innerHeight * cards.length, 1400)}px`;
    update();
  }

  query.addEventListener('change', (event) => event.matches ? mount() : unmount());
  mount();
}
mountPinnedProjects();

/* Small year details stay current without editing page markup. */
document.querySelectorAll('[data-current-year], #year').forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});
