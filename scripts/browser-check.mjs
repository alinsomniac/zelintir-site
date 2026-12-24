import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

await mkdir('out/screenshots', { recursive: true });

const baseUrl = process.env.SITE_URL || 'http://127.0.0.1:4173';
const routes = [
  { path: '/', name: 'Homepage', app: true },
  { path: '/work/hospitality-booking.html', name: 'A Slower Arrival', app: true },
  { path: '/work/homeware-commerce.html', name: 'Objects, Considered', app: true },
  { path: '/404.html', name: 'Not found', app: false }
];
const viewports = [
  { width: 320, height: 780 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 }
];
const failures = [];
const browser = await chromium.launch({ headless: true });

function assert(condition, message) {
  if (!condition) failures.push(message);
}

try {
  for (const route of routes) {
    for (const viewport of viewports) {
      const page = await browser.newPage({ viewport, reducedMotion: 'no-preference' });
      const pageErrors = [];
      page.on('pageerror', (error) => pageErrors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') pageErrors.push(message.text());
      });
      await page.addInitScript(() => {
        window.__zelintirCLS = 0;
        if ('PerformanceObserver' in window && PerformanceObserver.supportedEntryTypes?.includes('layout-shift')) {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) window.__zelintirCLS += entry.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
        }
      });

      const response = await page.goto(baseUrl + route.path, { waitUntil: 'networkidle' });
      assert(response?.ok(), `${route.name} at ${viewport.width}px: HTTP ${response?.status()}`);

      const documentInfo = await page.evaluate(() => ({
        title: document.title,
        h1Count: document.querySelectorAll('h1').length,
        documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth,
        viewportWidth: window.innerWidth,
        mainFocusable: document.querySelector('main')?.getAttribute('tabindex') === '-1',
        linkNamesMissing: [...document.querySelectorAll('a')].filter((link) => {
          const hiddenFromAccessibilityTree = Boolean(link.closest('[aria-hidden="true"], [inert]'))
            || getComputedStyle(link).display === 'none'
            || getComputedStyle(link).visibility === 'hidden';
          if (hiddenFromAccessibilityTree) return false;
          const hasText = (link.innerText || '').trim().length > 0;
          const hasLabel = Boolean(link.getAttribute('aria-label'));
          const hasImageAlt = Boolean(link.querySelector('img[alt]'));
          return !hasText && !hasLabel && !hasImageAlt;
        }).length
      }));

      assert(documentInfo.title.length > 0, `${route.name}: title missing`);
      assert(documentInfo.h1Count === 1, `${route.name}: expected one h1, got ${documentInfo.h1Count}`);
      assert(
        documentInfo.documentWidth <= documentInfo.viewportWidth + 1 && documentInfo.bodyWidth <= documentInfo.viewportWidth + 1,
        `${route.name} at ${viewport.width}px: horizontal overflow (document ${documentInfo.documentWidth}, body ${documentInfo.bodyWidth})`
      );
      assert(documentInfo.linkNamesMissing === 0, `${route.name}: ${documentInfo.linkNamesMissing} links have no accessible name`);
      if (route.app) assert(documentInfo.mainFocusable, `${route.name}: main skip-link target is not focusable`);

      await page.waitForTimeout(350);
      if (route.app && (viewport.width === 390 || viewport.width === 1440)) {
        const scrollPositions = await page.evaluate(() => {
          const step = Math.max(300, Math.floor(window.innerHeight * 0.72));
          const last = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          const positions = [];
          for (let y = 0; y < last; y += step) positions.push(y);
          positions.push(last);
          return [...new Set(positions)];
        });

        for (const y of scrollPositions) {
          await page.evaluate((position) => window.scrollTo({ top: position, behavior: 'instant' }), y);
          await page.waitForTimeout(50);
        }
        await page.waitForTimeout(700);

        const unrevealedCount = await page.locator('.reveal:not(.is-visible)').count();
        assert(unrevealedCount === 0, `${route.name} at ${viewport.width}px: ${unrevealedCount} scroll-reveal elements did not activate after scrolling`);

        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await page.waitForTimeout(120);

        if (viewport.width === 390 || viewport.width === 1440) {
          const screenshotName = route.path === '/'
            ? 'homepage'
            : route.path.includes('hospitality')
              ? 'hospitality'
              : 'homeware';
          await page.screenshot({
            path: `out/screenshots/${screenshotName}-${viewport.width}.png`,
            fullPage: true,
            animations: 'disabled'
          });
        }
      }
      const cls = await page.evaluate(() => window.__zelintirCLS || 0);
      assert(cls < 0.1, `${route.name} at ${viewport.width}px: CLS ${cls.toFixed(3)} exceeds 0.1`);

      if (route.app && viewport.width === 390) {
        const menuButton = page.locator('.menu-toggle');
        const mobileMenu = page.locator('.mobile-menu');
        const links = mobileMenu.locator('a');

        assert(await menuButton.isVisible(), `${route.name}: mobile menu toggle is not visible at 390px`);
        await menuButton.click();
        assert(await menuButton.getAttribute('aria-expanded') === 'true', `${route.name}: mobile menu did not open`);
        assert(await mobileMenu.getAttribute('aria-hidden') === 'false', `${route.name}: open menu is still aria-hidden`);
        assert(await page.locator('main').evaluate((node) => node.inert), `${route.name}: background main remains interactive while menu is open`);
        assert(await links.count() === 4, `${route.name}: expected four mobile navigation links`);
        const unnamedOpenMenuLinks = await links.evaluateAll((nodes) => nodes.filter((link) => {
          const hasText = (link.innerText || '').trim().length > 0;
          const hasLabel = Boolean(link.getAttribute('aria-label'));
          const hasImageAlt = Boolean(link.querySelector('img[alt]'));
          return !hasText && !hasLabel && !hasImageAlt;
        }).length);
        assert(unnamedOpenMenuLinks === 0, `${route.name}: ${unnamedOpenMenuLinks} open menu links have no accessible name`);
        await page.waitForFunction(() => {
          const nav = document.querySelector('.mobile-menu');
          return nav?.querySelector('a') === document.activeElement;
        }, null, { timeout: 3000 }).catch(() => null);
        assert(await links.first().evaluate((node) => node === document.activeElement), `${route.name}: focus did not move into mobile navigation`);

        await page.keyboard.press('Shift+Tab');
        assert(await menuButton.evaluate((node) => node === document.activeElement), `${route.name}: Shift+Tab did not wrap to menu toggle`);
        await page.keyboard.press('Tab');
        assert(await links.first().evaluate((node) => node === document.activeElement), `${route.name}: Tab did not wrap into mobile navigation`);
        for (let index = 1; index < await links.count(); index += 1) await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        assert(await menuButton.evaluate((node) => node === document.activeElement), `${route.name}: last menu link did not wrap focus to toggle`);

        await page.keyboard.press('Escape');
        assert(await menuButton.getAttribute('aria-expanded') === 'false', `${route.name}: Escape did not close mobile navigation`);
        assert(await menuButton.evaluate((node) => node === document.activeElement), `${route.name}: Escape did not restore focus`);
        assert(!(await page.locator('main').evaluate((node) => node.inert)), `${route.name}: main remained inert after closing navigation`);

        await menuButton.click();
        await links.first().click();
        await page.waitForTimeout(350);
        assert(await menuButton.getAttribute('aria-expanded') === 'false', `${route.name}: selecting a nav link did not close the menu`);
        if (route.path === '/') {
          assert(await menuButton.evaluate((node) => node === document.activeElement), `${route.name}: same-page navigation left focus in hidden menu`);
        } else {
          await page.waitForURL((url) => url.hash === '#work', { timeout: 2500 }).catch(() => null);
          assert(new URL(page.url()).hash === '#work', `${route.name}: Work link did not return to the homepage section after its page transition`);
        }
      }

      if (pageErrors.length) {
        for (const error of pageErrors) failures.push(`${route.name} at ${viewport.width}px: browser error: ${error}`);
      }

      console.log(`PASS ${route.name} — ${viewport.width}×${viewport.height}`);
      await page.close();
    }
  }
  const reducedMotionPage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce'
  });
  const reducedMotionResponse = await reducedMotionPage.goto(baseUrl + '/', { waitUntil: 'networkidle' });
  assert(reducedMotionResponse?.ok(), 'Reduced-motion homepage: failed to load');
  const reducedMotionInfo = await reducedMotionPage.evaluate(() => ({
    preferenceHonoured: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    heroHasReveal: document.querySelector('.hero-copy')?.classList.contains('reveal') ?? false,
    menuTransition: getComputedStyle(document.querySelector('.mobile-menu')).transitionDuration
  }));
  assert(reducedMotionInfo.preferenceHonoured, 'Reduced-motion context was not applied');
  assert(!reducedMotionInfo.heroHasReveal, 'Reduced-motion mode still enables reveal animation');
  assert(
    reducedMotionInfo.menuTransition.split(',').every((value) => Number.parseFloat(value) <= 0.001),
    `Reduced-motion menu transition was not suppressed: ${reducedMotionInfo.menuTransition}`
  );
  console.log('PASS Reduced-motion preference — animation disabled');
  await reducedMotionPage.close();
} finally {
  await browser.close();
}

if (failures.length) {
  console.error('\nBrowser checks failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`\nBrowser checks passed: ${routes.length} routes × ${viewports.length} viewports, menu keyboard flow, accessible names, console errors and CLS.`);
}
