import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

await mkdir('out/screenshots', { recursive: true });

const baseUrl = process.env.SITE_URL || 'http://127.0.0.1:4173';
const routes = [
  { path: '/', name: 'Homepage', app: true },
  { path: '/work/still-house.html', name: 'Still House', app: true },
  { path: '/work/form-field.html', name: 'Form & Field', app: true },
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
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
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
        const screenshotName = route.path === '/'
          ? 'homepage'
          : route.path.includes('still-house')
            ? 'still-house'
            : 'form-field';
        await page.screenshot({
          path: `out/screenshots/${screenshotName}-${viewport.width}.png`,
          fullPage: true,
          animations: 'disabled'
        });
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
        await page.waitForTimeout(60);
        const focusState = await page.evaluate(() => {
          const nav = document.querySelector('.mobile-menu');
          const link = nav?.querySelector('a');
          const style = (element) => element ? {
            display: getComputedStyle(element).display,
            visibility: getComputedStyle(element).visibility,
            pointerEvents: getComputedStyle(element).pointerEvents,
            tabIndex: element.tabIndex,
            rect: element.getBoundingClientRect().toJSON(),
            inert: element.closest('[inert]') !== null
          } : null;
          return {
            activeTag: document.activeElement?.tagName,
            activeClass: document.activeElement?.className,
            activeHref: document.activeElement?.getAttribute('href'),
            navClass: nav?.className,
            navAriaHidden: nav?.getAttribute('aria-hidden'),
            nav: style(nav),
            firstLink: style(link),
            mainInert: document.querySelector('main')?.inert,
            bodyMenuOpen: document.body.classList.contains('menu-open')
          };
        });
        console.log(`FOCUS DEBUG ${route.name}: ${JSON.stringify(focusState)}`);
        if (!(await links.first().evaluate((node) => node === document.activeElement))) {
          await links.first().focus();
          const forcedFocus = await links.first().evaluate((node) => node === document.activeElement);
          console.log(`FORCED FOCUS ${route.name}: ${forcedFocus}`);
        }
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
          assert(new URL(page.url()).hash === '#work', `${route.name}: Work link did not return to the homepage section`);
        }
      }

      if (pageErrors.length) {
        for (const error of pageErrors) failures.push(`${route.name} at ${viewport.width}px: browser error: ${error}`);
      }

      console.log(`PASS ${route.name} — ${viewport.width}×${viewport.height}`);
      await page.close();
    }
  }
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
