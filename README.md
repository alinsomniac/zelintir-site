# Zelintir

An independent digital studio shaping clear, distinctive websites for ambitious businesses.

## Stack

- Vite
- Vanilla JavaScript
- CSS
- Static deployment, compatible with Cloudflare Pages

## Local development

```bash
npm install
npm run dev
```

## Quality checks and production build

```bash
npm run check
npm test
npm run build
npm run preview
```

The production output is generated in `dist/`. The multi-page build includes the homepage and both concept-study pages. Run `npm run browser:check` against a running production preview to execute the Chromium suite locally; CI starts that preview automatically.

A GitHub Actions workflow runs static checks, the multi-page production build and real Chromium browser checks on pushes to `main` and `zelintir-v2`, and on pull requests targeting those branches. Browser QA covers four routes at five viewport widths, keyboard navigation, mobile-menu focus handling, reduced motion, console errors and layout shift. The static checker also verifies representative WCAG AA text-contrast pairs; this is a regression guard, not a substitute for a full accessibility audit.

## Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Framework preset: Vite
- The `public/_headers` file adds baseline security headers and long-lived caching for hashed build assets.
- The `public/404.html` page is the custom not-found page.

Do not change the Pages production branch until the site has been reviewed and the deployment configuration is confirmed.

## Zelintir 2.0 creative bible

The foundational creative and operating direction lives in [`docs/ZELINTIR_2.0_CREATIVE_BIBLE.md`](docs/ZELINTIR_2.0_CREATIVE_BIBLE.md). It synthesizes the strategic and presentation lessons studied from Kononenko, PDA, and Capezzone into Zelintir's own positioning, art direction, website structure, case-study standard, process, commercial discipline, and technical quality bar.

## Portfolio integrity

- A Slower Arrival and Objects, Considered are self-initiated concept studies built around hypothetical briefs, not client brands.
- The concepts are not commissioned clients, live booking or commerce products, or proof of business outcomes.
- Never present fictional names, example prices, interface mockups or imagined project briefs as actual client work.
- Replace concept studies only with commissioned work that can be shown with permission and described accurately.

## Pre-launch checklist

Before pointing prospects to the live website:

1. Verify that `zelintir@gmail.com` exists, receives mail and is actively monitored. Replace it if another contact destination is actually available.
2. Confirm the domain, DNS, HTTPS and Cloudflare Pages production branch.
3. Run `npm run check` and `npm run build`; confirm the GitHub Actions quality workflow passes.
4. Test the built site on real desktop and mobile browsers, including 320px-wide screens.
5. Test every navigation path, keyboard focus, reduced-motion behaviour, all concept pages, the 404 page and a real enquiry from a second device.
6. Check the deployed response headers and confirm the Content Security Policy does not block required assets.
7. Add a canonical domain, sitemap and social preview image only after the final domain and brand assets are confirmed.
8. Do not add testimonials, client names, metrics, awards or claims that cannot be substantiated.

## Implementation principles

- Clear positioning and useful content before decoration.
- Responsive, accessible, fast by default.
- No unnecessary dependencies or third-party font/image requests.
- System font stacks and CSS-built concept artwork keep the first release lightweight.
- No analytics or tracking is currently included.
- The contact CTA is an email link; there is no backend form or lead-management integration yet.
