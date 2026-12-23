import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const htmlFiles = [
  'index.html',
  'work/still-house.html',
  'work/form-field.html'
];
const errors = [];
const warnings = [];
const home = await readFile(path.join(root, 'index.html'), 'utf8');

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

for (const relativePath of htmlFiles) {
  const html = await readFile(path.join(root, relativePath), 'utf8');
  const name = relativePath;

  const title = html.match(/<title>(.*?)<\/title>/is)?.[1]?.trim();
  const description = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i)?.[1]?.trim();
  const h1Count = (html.match(/<h1\b/gi) ?? []).length;
  const ids = collectIds(html);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);

  if (!title) errors.push(`${name}: missing document title`);
  if (!description) errors.push(`${name}: missing meta description`);
  if (h1Count !== 1) errors.push(`${name}: expected exactly one h1, found ${h1Count}`);
  if (duplicateIds.length) errors.push(`${name}: duplicate IDs: ${[...new Set(duplicateIds)].join(', ')}`);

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
      const target = href.slice(2);
      if (!collectIds(home).includes(target)) errors.push(`${name}: broken homepage anchor ${href}`);
      continue;
    }

    if (href.startsWith('/')) {
      const target = href.replace(/^\//, '').split(/[?#]/)[0];
      if (target && !(await exists(target))) errors.push(`${name}: missing local target ${href}`);
    }
  }

  for (const match of html.matchAll(/<img\b([^>]*)>/gi)) {
    if (!/\balt=["'][^"']*["']/i.test(match[1])) errors.push(`${name}: image without alt text`);
  }

  if (!html.includes('src="/src/main.js"')) errors.push(`${name}: shared JavaScript entry point missing`);
  if (!html.includes('href="/favicon.svg"')) warnings.push(`${name}: favicon link missing`);
}

if (!(await exists('public/favicon.svg'))) errors.push('public/favicon.svg: file missing');
if (!(await exists('src/main.js'))) errors.push('src/main.js: file missing');
if (!(await exists('src/style.css'))) errors.push('src/style.css: file missing');

if (!home.includes('self-initiated concept studies')) warnings.push('Homepage portfolio concept disclosure wording changed; manually re-check disclosure.');
if (!home.includes('hello@zelintir.com')) warnings.push('Contact email changed; verify the displayed destination is monitored.');
if (!home.includes('prefers-reduced-motion')) {
  const css = await readFile(path.join(root, 'src/style.css'), 'utf8');
  if (!css.includes('prefers-reduced-motion')) errors.push('Reduced-motion support missing from CSS.');
}

for (const warning of warnings) console.warn(`WARN  ${warning}`);
for (const error of errors) console.error(`FAIL  ${error}`);

if (errors.length) {
  console.error(`\nSite checks failed with ${errors.length} issue(s).`);
  process.exitCode = 1;
} else {
  console.log(`Site checks passed for ${htmlFiles.length} pages. ${warnings.length} warning(s).`);
}
