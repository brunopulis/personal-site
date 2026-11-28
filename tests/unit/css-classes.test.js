import {describe, expect, it} from 'vitest';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const fixture = join(root, 'tests/fixtures/legacy-classes.json');

// Microformats are semantics, not styling: they do not belong in the SCSS.
const MICROFORMATS = new Set([
  'h-card',
  'h-cite',
  'h-entry',
  'h-feed',
  'h-org',
  'p-author',
  'p-category',
  'p-content',
  'p-name',
  'p-note',
  'p-org',
  'p-locality',
  'p-summary',
  'p-location',
  'p-read-of',
  'e-content',
  'u-bookmark-of',
  'u-email',
  'u-identifier',
  'u-in-reply-to',
  'u-like-of',
  'u-photo',
  'u-repost-of',
  'u-syndication',
  'u-tel',
  'u-uid',
  'u-url',
  'dt-published',
  'dt-updated'
]);

function walk(dir) {
  const entries = [];

  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) entries.push(...walk(path));
    else entries.push(path);
  }

  return entries;
}

function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
}

function declaredClasses() {
  const classes = new Set();
  const files = walk(join(root, 'src/assets/css')).filter(file => file.endsWith('.scss'));

  for (const file of files) {
    const source = stripComments(readFileSync(file, 'utf8'));
    for (const match of source.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) classes.add(match[1]);
  }

  return classes;
}

function usedClasses() {
  const classes = new Map();
  const files = walk(join(root, 'src')).filter(file => /\.(njk|webc)$/.test(file));

  for (const file of files) {
    const lines = readFileSync(file, 'utf8').split('\n');

    lines.forEach((line, index) => {
      for (const match of line.matchAll(/\bclass\s*=\s*["']([^"']*)["']/g)) {
        const cleaned = match[1].replace(/\{\{[\s\S]*?\}\}/g, ' ').replace(/\{%.*?%\}/g, ' ');
        const location = `${relative(root, file)}:${index + 1}`;

        for (const token of cleaned.split(/[\s|]+/)) {
          if (!/^[A-Za-z][\w-]*$/.test(token)) continue;
          if (!classes.has(token)) classes.set(token, new Set());
          classes.get(token).add(location);
        }
      }
    });
  }

  return classes;
}

describe('CSS class guardrail', () => {
  const defined = declaredClasses();
  const used = usedClasses();
  const legacy = new Set(JSON.parse(readFileSync(fixture, 'utf8')));

  it('define no SCSS toda classe usada em template', () => {
    const missing = [...used.keys()]
      .filter(name => !defined.has(name) && !MICROFORMATS.has(name) && !legacy.has(name))
      .sort();

    const detail = missing.map(name => `  ${name} — ${[...used.get(name)].join(', ')}`).join('\n');

    expect(missing, `Classes usadas sem definição no SCSS:\n${detail}`).toEqual([]);
  });

  it('mantém a allowlist de legado sem entradas obsoletas', () => {
    const stale = [...legacy].filter(name => defined.has(name) || !used.has(name)).sort();

    expect(
      stale,
      `Remova de tests/fixtures/legacy-classes.json (já definidas ou sem uso):\n  ${stale.join('\n  ')}`
    ).toEqual([]);
  });
});
