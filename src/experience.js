import './experience.css';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const root = document.documentElement;
const body = document.body;

function readStorage(storageName, key) {
  try { return window[storageName].getItem(key); } catch { return null; }
}

function writeStorage(storageName, key, value) {
  try { window[storageName].setItem(key, value); } catch { /* Storage can be unavailable in private contexts. */ }
}

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

/* Theme: dark graphite is the default; the warm paper version remains one click away. */
const themeKey = 'zelintir-theme-v1';
const initialTheme = readStorage('localStorage', themeKey) === 'light' ? 'light' : 'dark';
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
    writeStorage('localStorage', themeKey, root.dataset.theme);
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

/* Small year details stay current without editing page markup. */
document.querySelectorAll('[data-current-year], #year').forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});
