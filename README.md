# Zelintir

An independent digital studio building distinctive websites for ambitious businesses.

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

## Production build

```bash
npm run build
npm run preview
```

The production output is generated in `dist/`.

## Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Framework preset: Vite

## Zelintir 2.0 creative bible

The foundational creative and operating direction lives in [`docs/ZELINTIR_2.0_CREATIVE_BIBLE.md`](docs/ZELINTIR_2.0_CREATIVE_BIBLE.md). It synthesizes the strategic and presentation lessons studied from Kononenko, PDA, and Capezzone into Zelintir's own positioning, art direction, website structure, case-study standard, process, commercial discipline, and technical quality bar. Treat it as the default decision framework for future design and build work.

## Project principles

- Clear positioning and useful content before decoration.
- Responsive, accessible, fast by default.
- No unnecessary dependencies or third-party font requests.
- Replace concept projects with real client work before presenting them as commissioned case studies.

## Pre-launch checks

The current Zelintir 2.0 homepage is a direction and portfolio foundation, not a verified production launch. Before pointing prospects to it:

- Verify that `hello@zelintir.com` exists, receives mail, and is monitored; replace it if another contact channel is ready first.
- Keep the two portfolio pieces clearly labelled as independent concept studies until they are real commissioned work.
- Run `npm install` and `npm run build`, then test the built site on desktop and mobile.
- Test every navigation and contact path, keyboard focus, reduced-motion behaviour, and a real enquiry from a second device.
- Confirm the Cloudflare Pages project is configured to deploy the intended branch and output directory (`dist`). A GitHub commit alone does not prove a deployment succeeded.
- Do not add testimonials, client names, metrics, awards, or claims that cannot be substantiated.

The implementation uses system font stacks and CSS-built concept artwork to avoid external font/image requests and keep the first release lightweight.
