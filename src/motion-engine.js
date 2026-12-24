import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import 'lenis/dist/lenis.css';
import './motion-engine.css';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const body = document.body;

CustomEase.create('zelintir.out', 'M0,0 C0.17,0.84 0.44,1 1,1');
CustomEase.create('zelintir.inOut', 'M0,0 C0.2,0 0,1 1,1');
gsap.defaults({ ease: 'zelintir.out', duration: 0.8 });

/* One scroll clock keeps native page position, GSAP and WebGL in sync. */
let lenis = null;
let tickerHandler = null;

if (!reducedMotion && finePointer) {
  lenis = new Lenis({
    lerp: 0.095,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
    anchors: { offset: -84 },
    autoRaf: false
  });

  lenis.on('scroll', ScrollTrigger.update);
  tickerHandler = (time) => lenis?.raf(time * 1000);
  gsap.ticker.add(tickerHandler);
  gsap.ticker.lagSmoothing(0);

  const updateScrollLock = () => {
    const locked = body.classList.contains('studio-overlay-open') || body.classList.contains('menu-open');
    if (locked) lenis.stop();
    else lenis.start();
  };

  new MutationObserver(updateScrollLock).observe(body, { attributes: true, attributeFilter: ['class'] });
  updateScrollLock();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) lenis.stop();
    else updateScrollLock();
  });
}

/* Four-stage progressive blur gives the top chrome a quiet depth layer. */
function mountProgressiveTopBlur() {
  const blur = document.createElement('div');
  blur.className = 'top-progressive-blur';
  blur.setAttribute('aria-hidden', 'true');
  blur.innerHTML = '<i></i><i></i><i></i><i></i>';
  body.prepend(blur);
}
mountProgressiveTopBlur();

/* Motion-safe route veil. Same-page anchors and external links remain native. */
function mountPageTransitions() {
  if (reducedMotion) return;

  const veil = document.createElement('div');
  veil.className = 'motion-route-veil';
  veil.setAttribute('aria-hidden', 'true');
  body.append(veil);

  const storageKey = 'zelintir-route-motion-v2';
  const readPending = () => {
    try { return sessionStorage.getItem(storageKey) === '1'; } catch { return false; }
  };
  const setPending = (value) => {
    try { sessionStorage.setItem(storageKey, value ? '1' : '0'); } catch { /* Continue without session storage. */ }
  };

  if (readPending()) {
    setPending(false);
    gsap.fromTo(veil, { clipPath: 'inset(0 0 0 0)' }, {
      clipPath: 'inset(0 0 100% 0)',
      duration: 0.72,
      ease: 'zelintir.inOut',
      onComplete: () => veil.remove()
    });
  }

  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target && link.target !== '_self') return;
    if (link.hasAttribute('download')) return;

    let destination;
    try { destination = new URL(link.href, window.location.href); } catch { return; }
    if (destination.origin !== window.location.origin) return;
    if (destination.pathname === window.location.pathname && !destination.search) return;
    if (destination.hash && destination.pathname === window.location.pathname) return;

    event.preventDefault();
    setPending(true);
    gsap.to(veil, {
      clipPath: 'inset(0 0 0 0)',
      duration: 0.48,
      ease: 'zelintir.inOut',
      onComplete: () => window.location.assign(destination.href)
    });
  });
}
mountPageTransitions();

/* A first-visit mark-drawing preloader; it is intentionally short and skippable. */
function mountPreloader() {
  const storageKey = 'zelintir-preloader-played-v2';
  let alreadyPlayed = false;
  try { alreadyPlayed = sessionStorage.getItem(storageKey) === '1'; } catch { /* Ignore blocked storage. */ }

  if (reducedMotion || alreadyPlayed) return;

  try { sessionStorage.setItem(storageKey, '1'); } catch { /* Loader still works without storage. */ }

  const loader = document.createElement('div');
  loader.className = 'studio-preloader studio-preloader--gsap';
  loader.setAttribute('role', 'status');
  loader.setAttribute('aria-label', 'Zelintir studio introduction');
  loader.innerHTML = `
    <div class="studio-preloader__mark" aria-hidden="true">
      <svg viewBox="0 0 100 100" focusable="false">
        <path class="preloader-path" d="M24 25H76L24 75H76" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/>
        <path class="preloader-orbit" d="M50 7C74 7 93 26 93 50S74 93 50 93 7 74 7 50 26 7 50 7Z" fill="none" stroke="currentColor" stroke-width=".7"/>
      </svg>
      <span>Z</span>
    </div>
    <div class="studio-preloader__bottom">
      <span class="studio-preloader__wordmark">ZELINTIR®</span>
      <span class="studio-preloader__counter" aria-hidden="true">00</span>
      <span class="studio-preloader__caption">A DIGITAL STUDIO / FEZ, MOROCCO</span>
    </div>
    <button class="studio-preloader__skip" type="button">SKIP INTRO <span aria-hidden="true">↗</span></button>
    <div class="studio-preloader__track" aria-hidden="true"><i></i></div>`;
  body.prepend(loader);

  const counter = loader.querySelector('.studio-preloader__counter');
  const track = loader.querySelector('.studio-preloader__track i');
  const stroke = loader.querySelector('.preloader-path');
  const orbit = loader.querySelector('.preloader-orbit');
  const skip = loader.querySelector('.studio-preloader__skip');

  const pathLength = stroke.getTotalLength();
  gsap.set(stroke, { strokeDasharray: pathLength, strokeDashoffset: pathLength });
  gsap.set(orbit, { strokeDasharray: orbit.getTotalLength(), strokeDashoffset: orbit.getTotalLength() });

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    timeline.kill();
    gsap.to(loader, {
      clipPath: 'inset(0 0 100% 0)',
      duration: 0.52,
      ease: 'zelintir.inOut',
      onComplete: () => loader.remove()
    });
  };

  gsap.set(loader.querySelector('.studio-preloader__caption'), { autoAlpha: 0, y: 12 });
  const timeline = gsap.timeline({ onComplete: dismiss });
  timeline
    .to(stroke, { strokeDashoffset: 0, duration: 0.85, ease: 'power2.inOut' }, 0)
    .to(orbit, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 0.08)
    .fromTo(loader.querySelector('.studio-preloader__mark'), { scale: 0.82, rotate: -9 }, { scale: 1, rotate: 0, duration: 1.05, ease: 'back.out(1.45)' }, 0.08)
    .to({ value: 0 }, {
      value: 100,
      duration: 1.18,
      ease: 'power2.out',
      onUpdate() {
        const value = Math.round(this.targets()[0].value);
        counter.textContent = String(value).padStart(2, '0');
        gsap.set(track, { scaleX: value / 100 });
      }
    }, 0.06)
    .to(loader.querySelector('.studio-preloader__caption'), { autoAlpha: 1, y: 0, duration: 0.35 }, 0.24);

  skip.addEventListener('click', dismiss, { once: true });
  const onKey = (event) => {
    if (event.key !== 'Escape' || dismissed) return;
    dismiss();
    window.removeEventListener('keydown', onKey);
  };
  window.addEventListener('keydown', onKey);
}
mountPreloader();

/* SplitText uses real rendered lines, restores semantic copy, and re-splits on resize. */
function mountSplitReveals() {
  if (reducedMotion) return;

  const targets = gsap.utils.toArray([
    '.hero h1',
    '.section-heading h2',
    '.approach h2',
    '.capabilities h2',
    '.contact h2',
    '.case-hero h1',
    '.case-next h2'
  ].join(','));

  targets.forEach((heading) => {
    const isHero = heading.matches('.hero h1');
    const split = SplitText.create(heading, {
      type: 'lines, words',
      linesClass: 'motion-line',
      mask: 'lines',
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 112,
          autoAlpha: 0,
          duration: isHero ? 1.35 : 1.08,
          ease: 'power4.out',
          stagger: isHero ? 0.095 : 0.075,
          delay: isHero ? 0.16 : 0,
          scrollTrigger: {
            trigger: heading,
            start: isHero ? 'top 88%' : 'top 90%',
            once: true,
            fastScrollEnd: true
          }
        });
      }
    });
    heading.dataset.splitReady = 'true';
    heading._zelintirSplit = split;
  });
}
mountSplitReveals();

/* Small editorial elements: restrained fade, line growth and image parallax. */
function mountScrollDetails() {
  if (reducedMotion) return;

  const fadeTargets = gsap.utils.toArray([
    '.hero-kicker',
    '.section-top',
    '.portfolio-note',
    '.process-strip',
    '.case-meta > div',
    '.decision-list article',
    '.outcome-statement',
    '.outcome-disclaimer',
    '.contact-bottom'
  ].join(','));

  fadeTargets.forEach((element, index) => {
    gsap.from(element, {
      autoAlpha: 0,
      y: 25,
      duration: 1.05,
      delay: Math.min(index % 4, 3) * 0.045,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: element,
        start: 'top 91%',
        once: true
      }
    });
  });

  gsap.utils.toArray('.hero-composition .composition-grid, .still-scene-sun, .still-scene-hill, .form-scene').forEach((element) => {
    gsap.to(element, {
      yPercent: element.matches('.composition-grid') ? -4 : -7,
      ease: 'none',
      scrollTrigger: {
        trigger: element.closest('.hero-composition, .still-scene, .form-scene') || element,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.7
      }
    });
  });

  gsap.utils.toArray('.project-art').forEach((art) => {
    const visual = art.querySelector('.stay-building, .product-object, img');
    if (!visual) return;
    gsap.to(visual, {
      scale: 1.045,
      yPercent: -3,
      ease: 'none',
      scrollTrigger: {
        trigger: art,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8
      }
    });
  });
}
mountScrollDetails();

/* Featured work deck: a pinned, image-led sequence with a real progress HUD. */
function mountPinnedWork() {
  const grid = document.querySelector('.project-grid');
  if (!grid || grid.dataset.pinnedByGsap === 'true') return;

  const cards = [...grid.querySelectorAll(':scope > .project')];
  if (cards.length < 2) return;

  const media = gsap.matchMedia();
  media.add('(min-width: 1100px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)', () => {
    const parent = grid.parentNode;
    const shell = document.createElement('div');
    shell.className = 'project-stack';
    shell.setAttribute('aria-label', 'Selected concept studies');

    const stage = document.createElement('div');
    stage.className = 'project-stack__stage';
    stage.setAttribute('role', 'region');
    stage.setAttribute('aria-label', 'Scroll through selected work');

    const hud = document.createElement('div');
    hud.className = 'project-stack__hud';
    hud.innerHTML = '<span>SELECTED WORK</span><strong>01 / 02</strong><i><b></b></i>';
    stage.append(hud, ...cards);
    shell.append(stage);
    parent.insertBefore(shell, grid);
    grid.remove();
    grid.dataset.pinnedByGsap = 'true';

    cards.forEach((card, index) => {
      card.classList.add('project-stack__card');
      card.style.zIndex = String(index + 1);
      card.inert = index > 0;
      card.setAttribute('aria-hidden', String(index > 0));
      gsap.set(card, { clipPath: index ? 'inset(100% 0 0 0)' : 'inset(0% 0 0 0)' });
    });

    const progressFill = hud.querySelector('b');
    const count = hud.querySelector('strong');
    stage.style.perspective = '1800px';
    stage.style.transformStyle = 'preserve-3d';

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: shell,
        start: 'top top',
        end: () => `+=${window.innerHeight * (cards.length - 1) * 1.2}`,
        pin: stage,
        pinSpacing: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate(self) {
          const index = Math.min(cards.length - 1, Math.round(self.progress * (cards.length - 1)));
          count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
          cards.forEach((card, cardIndex) => {
            const active = cardIndex === index;
            card.inert = !active;
            card.setAttribute('aria-hidden', String(!active));
          });
          gsap.set(progressFill, { scaleX: self.progress });
          const cushionRange = window.innerHeight * 0.25;
          const scrollRange = window.innerHeight * (cards.length - 1) * 1.2;
          const distanceFromEdge = Math.min(self.progress, 1 - self.progress) * scrollRange;
          const q = Math.max(0, Math.min(1, 1 - distanceFromEdge / Math.max(1, cushionRange)));
          const cushion = cushionRange * q * q * q * (4 - q) / 16;
          const direction = self.progress < 0.5 ? 1 : -1;
          const dpr = window.devicePixelRatio || 1;
          stage.style.translate = `0 ${Math.round(cushion * direction * dpr) / dpr}px`;
        }
      }
    });

    cards.slice(1).forEach((card, index) => {
      const position = index;
      const previous = cards[index];
      timeline
        .fromTo(card, { rotationX: -13, z: -180, scale: 0.94, yPercent: 9 }, { rotationX: 0, z: 0, scale: 1, yPercent: 0, duration: 1, ease: 'none' }, position)
        .to(card, { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: 'none' }, position)
        .fromTo(card.querySelector('.project-art'), { scale: 1.12 }, { scale: 1, duration: 1, ease: 'power2.out' }, position)
        .to(previous.querySelector('.project-art'), { yPercent: -9, scale: 1.025, duration: 0.58, ease: 'none' }, position)
        .to(previous.querySelector('.project-info'), { autoAlpha: 0, y: -24, duration: 0.38, ease: 'power1.in' }, position);
    });

    ScrollTrigger.refresh();

    return () => {
      timeline.scrollTrigger?.kill();
      timeline.kill();
      stage.style.removeProperty('translate');
      stage.style.removeProperty('perspective');
      stage.style.removeProperty('transform-style');
      cards.forEach((card) => {
        card.classList.remove('project-stack__card');
        card.inert = false;
        card.removeAttribute('aria-hidden');
        card.style.removeProperty('z-index');
        gsap.set(card, { clearProps: 'all' });
      });
      grid.replaceChildren(...cards);
      shell.replaceWith(grid);
      delete grid.dataset.pinnedByGsap;
    };
  });
}
mountPinnedWork();

/* Character-by-character button rolls, with the original label retained for assistive tech. */
function mountTextRolls() {
  if (reducedMotion) return;

  gsap.utils.toArray('.desktop-nav a, .header-contact, .text-arrow, .case-link, .contact-bottom a, .back-top').forEach((link) => {
    if (link.dataset.rollReady === 'true') return;
    const accessibleLabel = link.getAttribute('aria-label') || link.innerText.trim();
    if (accessibleLabel) link.setAttribute('aria-label', accessibleLabel);

    const textNodes = [...link.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE && node.textContent.length);
    textNodes.forEach((node) => {
      const wrapper = document.createElement('span');
      wrapper.className = 'motion-roll';
      [...node.textContent].forEach((character, index) => {
        const letter = document.createElement('span');
        letter.className = 'motion-char';
        letter.dataset.char = character === ' ' ? String.fromCharCode(160) : character;
        letter.style.setProperty('--char-index', String(Math.min(index, 20)));
        letter.setAttribute('aria-hidden', 'true');
        const base = document.createElement('span');
        base.className = 'motion-char__base';
        base.textContent = character;
        letter.append(base);
        wrapper.append(letter);
      });
      node.replaceWith(wrapper);
    });
    link.dataset.rollReady = 'true';
  });
}
mountTextRolls();

/* Pointer-centred radial expansion on project artwork, kept entirely decorative. */
function mountRadialArtwork() {
  if (reducedMotion || !finePointer) return;
  gsap.utils.toArray('.project-art').forEach((art) => {
    art.addEventListener('pointermove', (event) => {
      const rect = art.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const y = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 100;
      art.style.setProperty('--pointer-x', `${x}%`);
      art.style.setProperty('--pointer-y', `${y}%`);
    }, { passive: true });
    art.addEventListener('pointerenter', () => art.classList.add('has-radial-hover'));
    art.addEventListener('pointerleave', () => art.classList.remove('has-radial-hover'));
  });
}
mountRadialArtwork();

/* Odometer treatment is limited to portfolio indices, never invented business metrics. */
function mountIndexOdometers() {
  if (reducedMotion) return;

  gsap.utils.toArray('.project-number').forEach((element) => {
    if (element.dataset.odometerReady === 'true') return;
    const value = element.textContent.trim();
    if (!/^\d{2}$/.test(value)) return;

    const accessible = document.createElement('span');
    accessible.className = 'motion-sr-only';
    accessible.textContent = value;

    const display = document.createElement('span');
    display.className = 'motion-odometer';
    display.setAttribute('aria-hidden', 'true');

    [...value].forEach((digit) => {
      const column = document.createElement('span');
      column.className = 'motion-odometer__column';
      const strip = document.createElement('span');
      strip.className = 'motion-odometer__strip';
      for (let index = 0; index <= 9; index += 1) {
        const cell = document.createElement('span');
        cell.textContent = String(index);
        strip.append(cell);
      }
      column.append(strip);
      display.append(column);

      const lineHeight = Number.parseFloat(getComputedStyle(element).fontSize) || 10;
      gsap.fromTo(strip, { y: -lineHeight * 9 }, {
        y: -lineHeight * Number(digit),
        duration: 1.35,
        ease: 'expo.out',
        delay: display.children.length * 0.1,
        scrollTrigger: { trigger: element, start: 'top 92%', once: true }
      });
    });

    element.replaceChildren(accessible, display);
    element.dataset.odometerReady = 'true';
  });
}
mountIndexOdometers();

/* Scroll-triggered stat counters are enabled only for real, explicitly supplied values. */
function mountVerifiedCounters() {
  if (reducedMotion) return;
  gsap.utils.toArray('[data-counter]').forEach((element) => {
    const target = Number(element.dataset.counter);
    const suffix = element.dataset.suffix || '';
    if (!Number.isFinite(target) || target < 0) return;
    const state = { value: 0 };
    gsap.to(state, {
      value: target,
      duration: 1.7,
      ease: 'expo.out',
      scrollTrigger: { trigger: element, start: 'top 86%', once: true },
      onUpdate: () => { element.textContent = `${Math.round(state.value).toLocaleString()}${suffix}`; }
    });
  });
}
mountVerifiedCounters();

/* Public hook for menus and future media drawers to pause smooth scroll safely. */
window.ZelintirMotion = Object.freeze({
  lenis,
  refresh: () => ScrollTrigger.refresh(),
  scrollTo: (target) => lenis ? lenis.scrollTo(target) : document.querySelector(target)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
});
