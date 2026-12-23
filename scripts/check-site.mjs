import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const htmlFiles = [
  { path: 'index.html', app: true },
  { path: 'work/still-house.html', app: true },
  { path: 'work/form-field.html', app: true },
  { path: 'public/404.html', app: false }
];
const errors = [];
const warnings = [];

async function exists(relativePath) {
  try {
    await access(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

function collectIds(html) {
  return [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
}

function checkTagNesting(html, fileName) {
  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  const stack = [];
  const tokenPattern = /<!--[\s\S]*?-->|<![^>]*>|<\/?([a-z][a-z0-9-]*)\b[^>]*>/gi;

  for (const match of html.matchAll(tokenPattern)) {
    const token = match[0];
    const tag = match[1]?.toLowerCase();
    if (!tag || token.startsWith('<!--') || token.startsWith('<!')) continue;

    if (token.startsWith('</')) {
      const expected = stack.pop();
      if (expected !== tag) {
        errors.push(`${fileName}: closing </${tag}> does not match ${expected ? `<${expected}>` : 'any open tag'}`);
      }
    } else if (!voidTags.has(tag) && !token.endsWith('/>')) {
      stack.push(tag);
    }
  }

  if (stack.length) errors.push(`${fileName}: unclosed tags: ${stack.reverse().join(', ')}`);
}

for (const entry of htmlFiles) {
  const html = await readFile(path.join(root, entry.path), 'utf8');
  const name = entry.path;
  const title = html.match(/<title>(.*?)<\/title>/is)?.[1]?.trim();
  const description = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i)?.[1]?.trim();
  const h1Count = (html.match(/<h1\b/gi) ?? []).length;
  const ids = collectIds(html);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);

  if (!title) errors.push(`${name}: missing document title`);
  if (!description) errors.push(`${name}: missing meta description`);
  if (h1Count !== 1) errors.push(`${name}: expected exactly one h1, found ${h1Count}`);
  if (duplicateIds.length) errors.push(`${name}: duplicate IDs: ${[...new Set(duplicateIds)].join(', ')}`);
  checkTagNesting(html, name);

  for (const match of html.matchAll(/\bhref=["']([^"']*)["']/gi)) {
    const href = match[1].trim();

    if (!href || href === '#') {
      errors.push(`${name}: empty or placeholder link found`);
      continue;
    }

    if (href.startsWith('#')) {
      if (!ids.includes(href.slice(1))) errors.push(`${name}: broken local anchor ${href}`);
      continue;
    }

    if (href.startsWith('/#')) {
      
function relativeLuminance(hex) {
  const channels = hex.replace('#', '').match(/.{2}/g).map((part) => Number.parseInt(part, 16) / 255);
  const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground, background) {
  const values = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

const contrastChecks = [
  { label: 'body text on paper', foreground: '#1b1d19', background: '#e9e8e2', minimum: 4.5 },
  { label: 'secondary text on paper', foreground: '#5f6259', background: '#e9e8e2', minimum: 4.5 },
  { label: 'accent text on paper', foreground: '#4f6525', background: '#e9e8e2', minimum: 4.5 },
  { label: 'accent text on alternate paper', foreground: '#4f6525', background: '#deded5', minimum: 4.5 },
  { label: 'main text on dark panel', foreground: '#ecece3', background: '#20231e', minimum: 4.5 },
  { label: 'secondary text on dark panel', foreground: '#c2c5b8', background: '#20231e', minimum: 4.5 },
  { label: 'small mockup text', foreground: '#62675c', background: '#f0eee7', minimum: 4.5 },
  { label: 'white art caption', foreground: '#ffffff', background: '#697568', minimum: 4.5 },
  { label: 'light-scene caption', foreground: '#30372e', background: '#a8a99d', minimum: 4.5 }
];

for (const item of contrastChecks) {
  const actual = contrastRatio(item.foreground, item.background);
  if (actual < item.minimum) {
    errors.push(`Contrast: ${item.label} is ${actual.toFixed(2)}:1; expected at least ${item.minimum}:1`);
  }
}

const home = await readFile(path.join(root, 'index.html'), 'utf8');
      if (!collectIds(home).includes(href.slice(2))) errors.push(`${name}: broken homepage anchor ${href}`);
      continue;
    }

    if (href.startsWith('/')) {
      const target = href.replace(/^\//, '').split(/[?#]/)[0];
      if (!target) continue;
      const directPath = target;
      const publicPath = path.join('public', target);
      if (!(await exists(directPath)) && !(await exists(publicPath))) {
        errors.push(`${name}: missing local target ${href}`);
      }
    }
  }

  for (const match of html.matchAll(/<img\b([^>]*)>/gi)) {
    if (!/\balt=["'][^"']*["']/i.test(match[1])) errors.push(`${name}: image without alt text`);
  }

  if (entry.app && !html.includes('src="/src/main.js"')) errors.push(`${name}: shared JavaScript entry point missing`);
  if (!html.includes('href="/favicon.svg"')) errors.push(`${name}: favicon link missing`);
}

const css = await readFile(path.join(root, 'src/style.css'), 'utf8');
const mainJs = await readFile(path.join(root, 'src/main.js'), 'utf8');
const headers = await readFile(path.join(root, 'public/_headers'), 'utf8');

if (!css.includes('prefers-reduced-motion')) errors.push('CSS: reduced-motion support missing');
if (!mainJs.includes("event.key === 'Escape'")) errors.push('Navigation: Escape key handling missing');
if (!mainJs.includes("menuButton.focus")) errors.push('Navigation: focus restoration or keyboard handling missing');
if (!headers.includes("Content-Security-Policy:")) errors.push('Cloudflare headers: Content-Security-Policy missing');
if (!headers.includes("X-Content-Type-Options: nosniff")) errors.push('Cloudflare headers: nosniff missing');
if (!await exists('public/favicon.svg')) errors.push('public/favicon.svg: file missing');
if (!await exists('public/robots.txt')) warnings.push('public/robots.txt: file missing');

const home = await readFile(path.join(root, 'index.html'), 'utf8');
if (!home.includes('self-initiated concept studies')) errors.push('Homepage: concept-work disclosure missing');
if (!home.includes('hello@zelintir.com')) warnings.push('Contact email changed; manually verify the live contact destination.');
if (/<(script|style)\b(?![^>]*src=)[^>]*>/i.test(home)) warnings.push('Homepage contains an inline script or style; re-check Content Security Policy before launch.');

if (errors.length) {
  for (const error of errors) console.error(`FAIL  ${error}`);
  console.error(`\nSite checks failed with ${errors.length} issue(s).`);
  process.exitCode = 1;
} else {
  for (const warning of warnings) console.warn(`WARN  ${warning}`);
  console.log(`Site checks passed for ${htmlFiles.length} HTML pages, local links, metadata, keyboard navigation, security headers and ${contrastChecks.length} contrast pairs. ${warnings.length} warning(s).`);
}
